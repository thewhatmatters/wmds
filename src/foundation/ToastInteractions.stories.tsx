import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Switch } from "../components/atoms/Switch/Switch";
import { EditingBar } from "../components/organisms/Toast/Toast.stories";
import { Dialog } from "../components/organisms/Dialog/Dialog";
import { Popover } from "../components/organisms/Popover/Popover";
import { Button } from "../components/atoms/Button/Button";
import {
  Toaster,
  toast,
} from "../components/organisms/Toast/Toast";

const meta = {
  title: "Internal/Interactions/Toast",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "centered",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function ActionFixture() {
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    toast.dismiss();
    return () => toast.dismiss();
  }, []);

  return (
    <>
      <Button
        onClick={() =>
          toast.add({
            title: "Post hidden",
            description: "The post was removed from your shareable kit.",
            duration: null,
            action: {
              label: "Undo",
              onClick: () => setRestored(true),
            },
          })
        }
      >
        Hide post
      </Button>
      {restored ? <p>Post restored</p> : null}
      <Toaster position="top-right" />
    </>
  );
}

export const ActionAndDismiss: Story = {
  name: "Toast — action and dismiss",
  render: () => <ActionFixture />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /hide post/i }));

    const region = within(document.body).getByRole("region", {
      name: /notifications/i,
    });
    const viewport = within(region).getByRole("list");
    expect(region).toHaveAttribute("data-position", "top-right");
    expect(within(viewport).getByRole("status")).toHaveTextContent(
      /post hidden/i,
    );

    await userEvent.click(
      within(viewport).getByRole("button", { name: /undo/i }),
    );

    await waitFor(() => {
      expect(canvas.getByText(/post restored/i)).toBeVisible();
      expect(within(viewport).queryByRole("status")).not.toBeInTheDocument();
    });
  },
};

function StackFixture() {
  useEffect(() => {
    toast.dismiss();
    return () => toast.dismiss();
  }, []);

  return (
    <>
      <Button
        onClick={() => {
          ["First", "Second", "Third"].forEach((title) =>
            toast.add({ title, tone: "info", duration: null }),
          );
        }}
      >
        Add stack
      </Button>
      <Toaster position="top-center" maxVisible={2} />
    </>
  );
}

export const StackAndPlacement: Story = {
  name: "Toast — stack and placement",
  render: () => <StackFixture />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /add stack/i }));

    const region = within(document.body).getByRole("region", {
      name: /notifications/i,
    });
    const viewport = within(region).getByRole("list");
    const notifications = Array.from(viewport.children);

    expect(region).toHaveAttribute("data-position", "top-center");
    expect(notifications).toHaveLength(2);
    expect(notifications[0]).toHaveTextContent("Third");
    expect(notifications[1]).toHaveTextContent("Second");
    expect(within(viewport).getAllByRole("status")).toHaveLength(1);
    expect(notifications[1]).toHaveAttribute("aria-hidden", "true");
    expect(notifications[1]).toHaveAttribute("inert");
    await settledToast(region);
  },
};

/** Waits until the newest toast has finished entering, so contrast is checked at rest. */
async function settledToast(region: HTMLElement) {
  await waitFor(() => {
    const items = region.querySelectorAll("li");
    expect(items.length).toBeGreaterThan(0);
    for (const item of items) {
      expect(item.getAnimations({ subtree: true })).toHaveLength(0);
    }
    // Motion drives some values from script: the newest toast and its content are fully in.
    const newest = items[0]!;
    expect(getComputedStyle(newest).opacity).toBe("1");
    expect(getComputedStyle(newest.firstElementChild as HTMLElement).opacity).toBe("1");
  });
}

/**
 * The stack sits in a labelled region (a `section` on `body`), so axe's `region` rule passes on any
 * page with a toast. The full page is checked; the story's own canvas is not a landmark, so only
 * results inside the Toaster count.
 */
export const RegionLandmark: Story = {
  name: "Toast — region landmark",
  render: () => <StackFixture />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /add stack/i }));

    const region = within(document.body).getByRole("region", {
      name: /notifications/i,
    });
    expect(region.tagName).toBe("SECTION");
    expect(region.parentElement).toBe(document.body);
    await settledToast(region);

    const { default: axe } = await import("axe-core");
    const results = await axe.run(document, {
      runOnly: {
        type: "rule",
        values: ["region", "list", "listitem", "aria-allowed-role", "aria-hidden-focus"],
      },
    });
    const inToaster = results.violations.filter((violation) =>
      violation.nodes.some((node) =>
        node.target.some((selector) => {
          const element =
            typeof selector === "string" ? document.querySelector(selector) : null;
          return element != null && (region.contains(element) || element.contains(region));
        }),
      ),
    );
    expect(inToaster.map((violation) => violation.id)).toEqual([]);
  },
};

/**
 * A bar with a panel (a sheet below 640px) and the pill toast above whichever is open. The play functions
 * and `scripts/check-toast-browsers.mjs` (Chromium and WebKit) drive it; `window.__wmdsToast` is the manager.
 */
function PlacedFixture({ place = "auto" }: { place?: "auto" | "none" }) {
  const [open, setOpen] = useState(false);
  const [bar, setBar] = useState<HTMLElement | null>(null);
  const [panel, setPanel] = useState<HTMLElement | null>(null);
  const [undone, setUndone] = useState(0);
  const [none, setNone] = useState(place === "none");
  const [shown, setShown] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    (window as unknown as { __wmdsToast?: typeof toast }).__wmdsToast = toast;
    (window as unknown as { __closeDialog?: () => void }).__closeDialog = () => setDialogOpen(false);
    toast.dismiss();
    return () => toast.dismiss();
  }, []);

  const hide = (duration: number | null, returnFocus?: () => HTMLElement | null) => {
    const id = toast.add({
      id: "placed",
      title: "Location map hidden",
      announcement: "Location map hidden, 3 of 4 on",
      duration,
      action: {
        label: "Undo",
        onClick: () => {
          setUndone((count) => count + 1);
          setShown(true);
        },
      },
      returnFocus,
    });
    return id;
  };

  return (
    <main className="h-[560px] w-full">
      <div className="flex gap-2">
        {shown ? (
          <Button
            id="eye"
            onClick={() => {
              setShown(false);
              toast.focus(hide(null, () => document.getElementById("eye")));
            }}
          >
            Hide map
          </Button>
        ) : null}
        <Button onClick={() => setNone((value) => !value)}>Toggle place</Button>
        <Button onClick={() => setDialogOpen(true)}>Open dialog</Button>
        <p>{`Undone ${undone}`}</p>
      </div>
      <div ref={setBar} className="fixed bottom-6 left-1/2 flex -translate-x-1/2 gap-2" data-testid="bar">
        <Popover open={open} onOpenChange={setOpen} phone="sheet">
          <Popover.Trigger render={<Button>Widgets</Button>} />
          <Popover.Content title="Widgets" side="top" align="center">
            <div ref={setPanel} className="flex flex-col gap-3">
              <Switch layout="settings" label="Location map" defaultChecked onChange={() => hide(null)} />
              <Switch layout="settings" label="Brands" defaultChecked />
            </div>
          </Popover.Content>
        </Popover>
        <Button onClick={() => hide(700)}>Short</Button>
      </div>
      <Button className="fixed bottom-2 right-2">After</Button>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <Dialog.Content title="Pitch">
          <div className="flex gap-2">
            <Button onClick={() => hide(null)}>Hide behind</Button>
            <Button
              onClick={() =>
                toast.add({
                  id: "link",
                  title: "Pitch link copied",
                  description: "Paste it anywhere to share your pitch.",
                  tone: "success",
                  shape: "card",
                  wait: false,
                  duration: 1500,
                })
              }
            >
              Copy link
            </Button>
          </div>
        </Dialog.Content>
      </Dialog>
      <Toaster shape="pill" above={none ? null : open && panel != null ? panel : bar} />
    </main>
  );
}

const pillRegion = () => within(document.body).getByRole("region", { name: "Notifications" });

async function placedPill() {
  // The toast lets a panel that is still animating settle for up to a second first.
  return waitFor(() => {
    const region = pillRegion();
    expect(region).toHaveAttribute("data-place", "shown");
    const pill = region.querySelector("li")!;
    expect(getComputedStyle(pill).opacity).toBe("1");
    return pill;
  }, { timeout: 3000 });
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const PlacedAboveBar: Story = {
  name: "Toast — above a bar: place, focus, undo, and focus back",
  render: () => <PlacedFixture />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Hide map" }));
    const pill = await placedPill();
    const bar = canvas.getByTestId("bar").getBoundingClientRect();
    const box = pill.getBoundingClientRect();
    expect(box.height).toBeCloseTo(48, 2);
    expect(Math.abs(bar.top - box.bottom - 12)).toBeLessThanOrEqual(1);
    expect(Math.abs(box.left + box.width / 2 - (bar.left + bar.width / 2))).toBeLessThanOrEqual(1);

    const undo = within(pill).getByRole("button", { name: "Undo" });
    await waitFor(() => expect(undo).toHaveFocus());
    await waitFor(() =>
      expect(document.querySelector("[data-toast-announcer] [aria-live=polite]")).toHaveTextContent(
        "Location map hidden, 3 of 4 on",
      ),
    );
    await userEvent.click(undo);
    await waitFor(() => expect(canvas.getByRole("button", { name: "Hide map" })).toHaveFocus());
    expect(canvas.getByText("Undone 1")).toBeVisible();
  },
};

export const PlacedTime: Story = {
  name: "Toast — the time stops for the pointer and starts again in full",
  render: () => <PlacedFixture />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Short" }));
    const pill = await placedPill();
    await userEvent.hover(pill);
    await pause(1000);
    expect(pill).toBeInTheDocument();
    await userEvent.unhover(pill);
    const left = performance.now();
    await waitFor(() => expect(pill).not.toBeInTheDocument(), { timeout: 3000 });
    expect(performance.now() - left).toBeGreaterThanOrEqual(690);
  },
};

export const PlacedHeld: Story = {
  name: "Toast — no place: read out at once, shown later with its full time",
  render: () => <PlacedFixture place="none" />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Short" }));
    await waitFor(() =>
      expect(document.querySelector("[data-toast-announcer]")).toHaveTextContent("3 of 4 on"),
    );
    await pause(1000);
    expect(document.querySelector("section[aria-label=Notifications]")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Toggle place" }));
    const pill = await placedPill();
    const start = performance.now();
    await waitFor(() => expect(pill).not.toBeInTheDocument(), { timeout: 3000 });
    expect(performance.now() - start).toBeGreaterThan(400);
  },
};

export const PlacedPanel: Story = {
  name: "Toast — above an open popover: a press and Escape leave it open",
  render: () => <PlacedFixture />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Widgets" }));
    const panel = await within(document.body).findByRole("dialog", { name: "Widgets" });
    await userEvent.click(within(panel).getByRole("switch", { name: "Location map" }));
    let pill = await placedPill();
    expect(Math.abs(panel.getBoundingClientRect().top - pill.getBoundingClientRect().bottom - 12)).toBeLessThanOrEqual(1);
    await userEvent.click(within(pill).getByRole("button", { name: "Undo" }));
    await waitFor(() => expect(pill).not.toBeInTheDocument());
    expect(panel).toBeVisible();

    await userEvent.click(within(panel).getByRole("switch", { name: "Location map" }));
    pill = await placedPill();
    within(pill).getByRole("button", { name: "Undo" }).focus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(pill).not.toBeInTheDocument());
    expect(panel).toBeVisible();
    expect(panel.contains(document.activeElement)).toBe(true);
  },
};

export const PlacedReducedMotion: Story = {
  name: "Toast — above a bar with reduced motion: fades only",
  render: () => <PlacedFixture />,
  play: async ({ canvas }) => {
    const emulate = (globalThis as { __wmdsEmulateReducedMotion?: (value: "reduce" | "no-preference") => Promise<void> })
      .__wmdsEmulateReducedMotion;
    if (emulate == null) return;
    await emulate("reduce");
    try {
      await userEvent.click(canvas.getByRole("button", { name: "Short" }));
      const transforms = new Set<string>();
      const end = performance.now() + 500;
      while (performance.now() < end) {
        const pill = document.querySelector("section[aria-label=Notifications] li");
        if (pill != null) transforms.add(getComputedStyle(pill).transform);
        await new Promise(requestAnimationFrame);
      }
      expect([...transforms]).toEqual(["none"]);
    } finally {
      await emulate("no-preference");
    }
  },
};

function EditingBarFixture() {
  // Each save waits for the test to settle it.
  const [saves] = useState<Array<{ resolve: () => void; reject: (error: Error) => void }>>(() => []);
  useEffect(() => {
    (window as unknown as { __saves?: typeof saves }).__saves = saves;
    toast.dismiss();
    return () => toast.dismiss();
  }, [saves]);
  return (
    <EditingBar
      onSave={() =>
        new Promise<void>((resolve, reject) => {
          saves.push({ resolve, reject });
        })
      }
    />
  );
}

export const AppRule: Story = {
  name: "Toast — the app decides what replaces what",
  render: () => <EditingBarFixture />,
  play: async ({ canvas }) => {
    const { __saves: saves } = window as unknown as {
      __saves: Array<{ resolve: () => void; reject: (error: Error) => void }>;
    };
    await userEvent.click(canvas.getByRole("button", { name: /widgets 4 of 4/i }));
    const panel = await within(document.body).findByRole("dialog", { name: "Widgets" });
    const toggle = (name: string) => userEvent.click(within(panel).getByRole("switch", { name }));

    // "Saved" leaves the Undo alone.
    await toggle("Location map");
    await placedPill();
    saves[0]!.resolve();
    await pause(300);
    expect(pillRegion()).toHaveTextContent("Location map hidden");

    // A failure takes its place, with an alert; a new Undo waits behind it.
    await toggle("Brands");
    saves[1]!.reject(new Error("offline"));
    await waitFor(() => expect(pillRegion()).toHaveTextContent("Couldn’t save"));
    await waitFor(() =>
      expect(document.querySelector("[data-toast-announcer] [role=alert]")).toHaveTextContent("Couldn’t save"),
    );
    await toggle("Posting activity");
    saves[2]!.resolve();
    await pause(300);
    expect(pillRegion()).toHaveTextContent("Couldn’t save");

    // The retry works: Saved in the same pill, focus back out of it, then the Undo that waited.
    const pill = pillRegion().querySelector("li");
    await userEvent.click(within(pillRegion()).getByRole("button", { name: "Try again" }));
    expect(pillRegion()).toHaveTextContent("Couldn’t save");
    saves[3]!.resolve();
    await waitFor(() => expect(pillRegion()).toHaveTextContent("Saved"));
    expect(pillRegion().querySelector("li")).toBe(pill);
    await waitFor(() => expect(canvas.getByRole("button", { name: /widgets/i })).toHaveFocus());
    // The pointer still rests on the pill, which holds its time.
    await userEvent.hover(panel);
    await waitFor(() => expect(pillRegion()).toHaveTextContent("Posting activity hidden"), { timeout: 4500 });
    expect(panel).toBeVisible();
    // The words are in, so contrast is checked at rest.
    await waitFor(() =>
      pillRegion().querySelectorAll("li, li *").forEach((node) => expect(getComputedStyle(node).opacity).toBe("1")),
    );
  },
};

function DialogFixture() {
  const [open, setOpen] = useState(false);
  const [bar, setBar] = useState<HTMLElement | null>(null);
  useEffect(() => {
    toast.dismiss();
    return () => toast.dismiss();
  }, []);
  return (
    <>
      <div ref={setBar}>
        <Button onClick={() => setOpen(true)}>Open dialog</Button>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Content title="Edit rates">
          <Button onClick={() => toast.add({ title: "Link copied", duration: 600, dismissible: false })}>Copy</Button>
        </Dialog.Content>
      </Dialog>
      <Toaster shape="pill" above={bar} />
    </>
  );
}

export const BehindDialog: Story = {
  name: "Toast — behind a dialog: read out in the dialog, shown when it closes",
  render: () => <DialogFixture />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    const dialog = await within(document.body).findByRole("dialog", { name: "Edit rates" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Copy" }));
    // The page is inert, so the live region is in the dialog.
    await waitFor(() => expect(dialog.querySelector("[data-toast-announcer]")).toHaveTextContent("Link copied"));
    await pause(900);
    expect(document.querySelector("section[aria-label=Notifications][data-place=shown]")).toBeNull();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    const pill = await placedPill();
    expect(pill).toHaveTextContent("Link copied");
  },
};

function CornerAndPopoverFixture() {
  useEffect(() => {
    toast.dismiss();
    return () => toast.dismiss();
  }, []);
  return (
    <>
      <Popover>
        <Popover.Trigger render={<Button>Share</Button>} />
        <Popover.Content title="Share your kit">
          <Button onClick={() => toast.add({ title: "Link copied", duration: null })}>Copy link</Button>
        </Popover.Content>
      </Popover>
      <Toaster />
    </>
  );
}

export const CornerPressKeepsPopover: Story = {
  name: "Toast — a press on a corner toast leaves a popover open",
  render: () => <CornerAndPopoverFixture />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Share" }));
    const panel = await within(document.body).findByRole("dialog", { name: "Share your kit" });
    await userEvent.click(within(panel).getByRole("button", { name: "Copy link" }));
    const region = pillRegion();
    await userEvent.click(await within(region).findByRole("button", { name: "Dismiss notification" }));
    await waitFor(() => expect(region.querySelector("li")).toBeNull());
    expect(panel).toBeVisible();
  },
};

const middle = (element: Element) => {
  const box = element.getBoundingClientRect();
  return box.left + box.width / 2;
};

export const CardOverPill: Story = {
  name: "Toast — a card covers a pill, and the pill comes back in place",
  render: () => <PlacedFixture />,
  play: async ({ canvas }) => {
    const bar = canvas.getByTestId("bar");
    const gap = (item: Element) => bar.getBoundingClientRect().top - item.getBoundingClientRect().bottom;
    await userEvent.click(canvas.getByRole("button", { name: "Hide map" }));
    await placedPill();
    toast.add({ id: "rates", title: "Rates saved", description: "New pitches use them.", shape: "card", duration: null });
    await waitFor(() => {
      expect(pillRegion().querySelectorAll("li")).toHaveLength(1);
      expect(pillRegion()).toHaveTextContent("Rates saved");
    });
    const card = await placedPill();
    expect((card as HTMLElement).offsetWidth).toBe(Math.min(384, document.documentElement.clientWidth - 32));
    expect(Math.abs(gap(card) - 12)).toBeLessThanOrEqual(1);
    expect(Math.abs(middle(card) - middle(bar))).toBeLessThanOrEqual(1);

    toast.dismiss("rates");
    // Centred and 12px over the bar from its first visible frame, while the wider card is still fading out.
    await waitFor(() => expect(pillRegion().querySelector("li:not([data-leaving])")).toHaveTextContent("Location map hidden"));
    const pill = pillRegion().querySelector<HTMLElement>("li:not([data-leaving])")!;
    const off: number[] = [];
    const end = performance.now() + 500;
    while (performance.now() < end) {
      if (Number(getComputedStyle(pill).opacity) > 0) off.push(Math.abs(middle(pill) - middle(bar)));
      await new Promise(requestAnimationFrame);
    }
    expect(off.length).toBeGreaterThan(0);
    expect(Math.max(...off)).toBeLessThanOrEqual(1);
    await placedPill();
    expect(pill.offsetHeight).toBe(48);
    expect(Math.abs(gap(pill) - 12)).toBeLessThanOrEqual(1);
  },
};

export const NoWaitInDialog: Story = {
  name: "Toast — wait: false shows over an open dialog; the others still wait",
  render: () => <PlacedFixture />,
  play: async ({ canvas }) => {
    const corner = () => document.querySelector<HTMLElement>("section[aria-label=Notifications][data-position]");
    const announced: string[] = [];
    const watch = new MutationObserver((changes) =>
      changes.forEach((change) =>
        change.addedNodes.forEach((node) => {
          if (node instanceof Element && node.matches("[data-toast-announcer] p")) announced.push(node.textContent ?? "");
        }),
      ),
    );
    watch.observe(document.body, { childList: true, subtree: true });

    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    const dialog = await within(document.body).findByRole("dialog", { name: "Pitch" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Hide behind" }));
    await userEvent.click(within(dialog).getByRole("button", { name: "Copy link" }));
    await waitFor(() => expect(corner()?.querySelector("li")).toHaveTextContent("Pitch link copied"));
    await settledToast(corner()!);
    expect(corner()!.querySelectorAll("li")).toHaveLength(1);
    expect(corner()!.closest("[inert]")).toBeNull();
    expect(corner()).toHaveAttribute("data-position", "bottom-right");
    expect(document.querySelector("section[data-place=shown]")).toBeNull();

    // It can be pressed, which leaves the dialog open and gives focus back to it.
    const close = within(corner()!).getByRole("button", { name: "Dismiss notification" });
    const box = close.getBoundingClientRect();
    expect(close.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2))).toBe(true);
    await userEvent.click(close);
    await waitFor(() => expect(corner()).toBeNull());
    expect(dialog).toBeVisible();
    await waitFor(() => expect(within(dialog).getByRole("button", { name: "Copy link" })).toHaveFocus());

    // Escape in it closes it alone.
    await userEvent.click(within(dialog).getByRole("button", { name: "Copy link" }));
    await waitFor(() => expect(corner()).not.toBeNull());
    within(corner()!).getByRole("button", { name: "Dismiss notification" }).focus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(corner()).toBeNull());
    expect(dialog).toBeVisible();

    // Its own time runs while the dialog stays open.
    await userEvent.click(within(dialog).getByRole("button", { name: "Copy link" }));
    await waitFor(() => expect(corner()).not.toBeNull());
    await userEvent.hover(within(dialog).getByRole("button", { name: "Hide behind" }));
    await waitFor(() => expect(corner()).toBeNull(), { timeout: 3000 });
    expect(document.querySelector("section[data-place=shown]")).toBeNull();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    expect(await placedPill()).toHaveTextContent("Location map hidden");
    watch.disconnect();
    expect(announced.filter((text) => text.startsWith("Location map"))).toHaveLength(1);
    // Three presses, one message each.
    expect(announced.filter((text) => text.startsWith("Pitch link"))).toHaveLength(3);
  },
};

export const NoWaitComesBack: Story = {
  name: "Toast — wait: false comes back above the bar when the dialog closes, for the time left",
  render: () => <PlacedFixture />,
  play: async ({ canvas }) => {
    const corner = () => document.querySelector<HTMLElement>("section[aria-label=Notifications][data-position]");
    const heard = new Set<Element>();
    const watch = new MutationObserver(() =>
      document.querySelectorAll("[data-toast-announcer] p").forEach((node) => {
        if (node.textContent?.includes("Link copied")) heard.add(node);
      }),
    );
    watch.observe(document.body, { childList: true, subtree: true });
    const openDialog = async () => {
      await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
      return within(document.body).findByRole("dialog", { name: "Pitch" });
    };
    const bar = canvas.getByTestId("bar");
    const aboveBar = async () => {
      const card = await placedPill();
      expect(card).toHaveTextContent("Link copied");
      expect(Math.abs(bar.getBoundingClientRect().top - card.getBoundingClientRect().bottom - 12)).toBeLessThanOrEqual(1);
      expect(Math.abs(middle(card) - middle(bar))).toBeLessThanOrEqual(1);
      expect(document.querySelectorAll("section[aria-label=Notifications] li")).toHaveLength(1);
      return card;
    };
    const link = { id: "link", title: "Link copied", description: "Paste it anywhere.", shape: "card", wait: false } as const;

    let dialog = await openDialog();
    toast.add({ ...link, duration: 4000 });
    await waitFor(() => expect(corner()?.querySelector("li")).toHaveTextContent("Link copied"));
    await pause(1500);
    await userEvent.keyboard("{Escape}");
    let card = await aboveBar();
    let start = performance.now();
    await waitFor(() => expect(card).not.toBeInTheDocument(), { timeout: 4500 });
    // 2.5 seconds were left, not the full 4.
    expect(performance.now() - start).toBeLessThan(3300);
    expect(performance.now() - start).toBeGreaterThan(1000);
    expect(heard.size).toBe(1);
    await waitFor(() => expect(dialog).not.toBeInTheDocument());

    // The pointer was on it, so its time had stopped: the full time again.
    dialog = await openDialog();
    toast.add({ ...link, duration: 1500 });
    await waitFor(() => expect(corner()?.querySelector("li")).toHaveTextContent("Link copied"));
    await pause(900);
    await userEvent.hover(corner()!.querySelector("li")!);
    await userEvent.keyboard("{Escape}");
    card = await aboveBar();
    start = performance.now();
    await waitFor(() => expect(card).not.toBeInTheDocument(), { timeout: 3000 });
    expect(performance.now() - start).toBeGreaterThan(1000);
    expect(heard.size).toBe(2);
    await waitFor(() => expect(dialog).not.toBeInTheDocument());

    // Focus was in it: it goes along.
    dialog = await openDialog();
    toast.add({ ...link, duration: 1500 });
    await waitFor(() => expect(corner()?.querySelector("button")).not.toBeNull());
    corner()!.querySelector<HTMLElement>("button")!.focus();
    (window as unknown as { __closeDialog: () => void }).__closeDialog();
    card = await aboveBar();
    await waitFor(() => expect(card.contains(document.activeElement)).toBe(true));
    await pause(1700);
    expect(card).toBeInTheDocument();
    watch.disconnect();
  },
};

export const OldMessageStaysBehind: Story = {
  name: "Toast — a dialog opened after a failure reads only the new message",
  render: () => <PlacedFixture />,
  play: async ({ canvas }) => {
    toast.add({ id: "failed", title: "Couldn’t save", tone: "error", duration: null });
    await waitFor(() => expect(document.querySelector("[data-toast-announcer] [role=alert]")).toHaveTextContent("Couldn’t save"));
    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    const dialog = await within(document.body).findByRole("dialog", { name: "Pitch" });
    const heard: string[] = [];
    const watch = new MutationObserver(() => {
      const text = dialog.querySelector("[data-toast-announcer]")?.textContent;
      if (text) heard.push(text);
    });
    watch.observe(dialog, { childList: true, subtree: true });
    await userEvent.click(within(dialog).getByRole("button", { name: "Copy link" }));
    await waitFor(() => expect(heard.join()).toContain("Pitch link copied"));
    expect(heard.join()).not.toContain("Couldn’t save");
    watch.disconnect();
    // Contrast is checked at rest.
    await settledToast(document.querySelector<HTMLElement>("section[aria-label=Notifications][data-position]")!);
    await waitFor(() => {
      for (let node: HTMLElement | null = dialog; node != null; node = node.parentElement) {
        expect(getComputedStyle(node).opacity).toBe("1");
      }
    });
  },
};

export const FocusWhenHidden: Story = {
  name: "Toast — focus when the toast has no place: back to its control, else into the toast again",
  render: () => <PlacedFixture />,
  play: async ({ canvas }) => {
    // The bar at the top of the window leaves no room above it, as a window that becomes too short does.
    const bar = canvas.getByTestId("bar");
    const room = (enough: boolean) => {
      bar.style.bottom = enough ? "" : "auto";
      bar.style.top = enough ? "" : "40px";
      window.dispatchEvent(new Event("resize"));
    };
    const held = () => waitFor(() => expect(document.querySelector("section[data-place]")).toHaveAttribute("data-place", "held"));
    const undo = () => within(pillRegion()).getByRole("button", { name: "Undo" });
    const message = { id: "hidden", title: "Brands hidden", duration: null, action: { label: "Undo", onClick: () => undefined } };

    // No control to go back to: focus returns to Undo with the toast. (A dialog left open by the story before
    // gives focus to the page as it goes; let that pass.)
    await pause(100);
    (document.activeElement as HTMLElement | null)?.blur();
    toast.focus(toast.add(message));
    await placedPill();
    await waitFor(() => expect(undo()).toHaveFocus());
    room(false);
    await held();
    room(true);
    await placedPill();
    await waitFor(() => expect(undo()).toHaveFocus());

    // With one, focus goes there and stays there.
    const control = canvas.getByRole("button", { name: "Short" });
    toast.update("hidden", { returnFocus: () => control });
    room(false);
    await held();
    await waitFor(() => expect(control).toHaveFocus());
    room(true);
    await placedPill();
    await pause(300);
    expect(control).toHaveFocus();
  },
};

/** For `scripts/check-toast-browsers.mjs`. */
export const PlacedBrowserFixture: Story = {
  name: "Toast — fixture for the browser check",
  render: () => <PlacedFixture />,
};

function FailedPillFixture() {
  useEffect(() => {
    toast.dismiss();
    toast.add({ title: "Couldn’t save", tone: "error", duration: null, dismissible: true, action: { label: "Try again", onClick: () => {} } });
    return () => toast.dismiss();
  }, []);
  return <Toaster shape="pill" />;
}

export const PillButtonsUnderTheWords: Story = {
  name: "pill at 320px: on one line the buttons sit 6px from the edge; at 200% text, under the words, as far in as the glyph",
  parameters: {
    viewport: { options: { phone320: { name: "320", styles: { width: "320px", height: "640px" }, type: "mobile" as const } } },
  },
  globals: { viewport: { value: "phone320", isRotated: false } },
  render: () => <FailedPillFixture />,
  play: async () => {
    const button = await within(document.body).findByRole("button", { name: "Try again" });
    const pill = button.closest("li")!.querySelector<HTMLElement>("[class*='rounded-[24px]']") ?? button.closest("li")!;
    const gaps = () => {
      const box = pill.getBoundingClientRect();
      const glyph = pill.querySelector("svg")!.getBoundingClientRect();
      const close = within(pill).getByRole("button", { name: "Dismiss notification" }).getBoundingClientRect();
      return { start: glyph.left - box.left, end: box.right - Math.max(button.getBoundingClientRect().right, close.right) };
    };
    // After the pill has come in (it grows from its centre).
    await waitFor(() => expect(gaps().end).toBeCloseTo(6, 0), { timeout: 3000 });
    const root = document.documentElement;
    const before = root.style.fontSize;
    root.style.fontSize = "200%";
    try {
      await waitFor(() => {
        const { start, end } = gaps();
        expect(Math.abs(end - start)).toBeLessThanOrEqual(1);
      }, { timeout: 3000 });
    } finally {
      root.style.fontSize = before;
    }
    // Back on one line, back to the edge.
    await waitFor(() => expect(gaps().end).toBeCloseTo(6, 0), { timeout: 3000 });
    // The accessibility check runs after this: let the words finish fading in.
    await waitFor(
      () => {
        for (let node: Element | null = button; node != null; node = node.parentElement)
          expect(getComputedStyle(node).opacity).toBe("1");
        for (const node of pill.querySelectorAll("*")) expect(getComputedStyle(node).opacity).toBe("1");
      },
      { timeout: 3000 },
    );
  },
};

/** Corner toasts with every option; the play functions and `scripts/check-toast-list-browsers.mjs` drive it. */
function CornerFixture({ layout }: { layout?: "stack" | "list" }) {
  useEffect(() => {
    (window as unknown as { __wmdsToast?: typeof toast }).__wmdsToast = toast;
    toast.dismiss();
    return () => toast.dismiss();
  }, []);
  return (
    <main className="h-[1600px] w-full">
      <Button>Before</Button>
      <Toaster layout={layout} />
    </main>
  );
}

const listItems = () =>
  [...document.querySelectorAll<HTMLElement>("section[data-position] li:not([data-waiting]):not([data-leaving])")];

async function listShows(...titles: string[]) {
  await waitFor(() => {
    expect(listItems().map((item) => item.querySelector("p")!.textContent)).toEqual(titles);
    expect(document.querySelectorAll("section[data-position] [data-leaving]")).toHaveLength(0);
    for (const item of listItems()) expect(getComputedStyle(item).opacity).toBe("1");
  }, { timeout: 3000 });
}

const kept = {
  id: "kept",
  title: "Not saved",
  tone: "error",
  duration: null,
  actionPlacement: "below",
  action: { label: "Open Kit", onClick: () => undefined },
} as const;

export const ListOrderAndWaiting: Story = {
  name: "Toast — list: the older one stays put, over the maximum a timed one closes unseen, one without a time keeps waiting",
  render: () => <CornerFixture layout="list" />,
  play: async () => {
    const heard: string[] = [];
    const watch = new MutationObserver((changes) =>
      changes.forEach((change) =>
        change.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement && node.closest("[data-toast-announcer]") != null) heard.push(node.textContent);
        }),
      ),
    );
    watch.observe(document.body, { childList: true, subtree: true });
    toast.add(kept);
    await listShows("Not saved");
    const top = listItems()[0]!.getBoundingClientRect().top;
    toast.add({ id: "second", title: "Second", duration: null });
    toast.add({ id: "third", title: "Third", duration: null });
    const closed: string[] = [];
    toast.add({ id: "fourth", title: "Fourth", duration: 600, onClose: (id) => closed.push(id) });
    toast.add({ id: "fifth", title: "Fifth", duration: null });
    toast.add({ id: "sixth", title: "Sixth", duration: 2000 });
    await listShows("Third", "Second", "Not saved");
    expect(listItems()[2]!.getBoundingClientRect().top).toBeCloseTo(top, 2);
    // No live region of its own, and every one that shows can be reached.
    expect(document.querySelectorAll("section[data-position] :is([role=alert], [role=status], [inert], [aria-hidden=true]:is(li))")).toHaveLength(0);
    await waitFor(() => expect(heard).toHaveLength(6));
    // Its time passed while it waited: it never shows.
    await waitFor(() => expect(closed).toEqual(["fourth"]));
    toast.dismiss("second");
    await listShows("Fifth", "Third", "Not saved");
    // This one gets its room in time, and then shows for its full time.
    toast.dismiss("third");
    const shownAt = performance.now();
    await listShows("Sixth", "Fifth", "Not saved");
    await waitFor(() => expect(document.querySelector('[data-toast-id="sixth"]:not([data-leaving])')).toBeNull(), { timeout: 4000 });
    expect(performance.now() - shownAt).toBeGreaterThan(1900);
    await listShows("Fifth", "Not saved");
    expect(heard.toSorted()).toEqual(["Fifth", "Fourth", "Not saved", "Second", "Sixth", "Third"]);
    watch.disconnect();
  },
};

export const ListFocus: Story = {
  name: "Toast — list: Tab from the top down, the action by toast.focus, and focus back after the dismiss",
  render: () => <CornerFixture layout="list" />,
  play: async ({ canvas }) => {
    toast.add(kept);
    toast.add({ id: "copied", title: "Link copied", duration: null });
    await listShows("Link copied", "Not saved");
    const [newest, older] = listItems();
    const before = canvas.getByRole("button", { name: "Before" });
    before.focus();
    await userEvent.tab();
    expect(within(newest!).getByRole("button", { name: "Dismiss notification" })).toHaveFocus();
    await userEvent.tab();
    expect(within(older!).getByRole("button", { name: "Dismiss notification" })).toHaveFocus();
    await userEvent.tab();
    expect(within(older!).getByRole("button", { name: "Open Kit" })).toHaveFocus();
    before.focus();
    toast.focus("kept");
    await waitFor(() => expect(within(older!).getByRole("button", { name: "Open Kit" })).toHaveFocus());
    // The older one closes with focus inside: its own `returnFocus`, not the newest one's.
    await userEvent.keyboard("{Escape}");
    await listShows("Link copied");
    await waitFor(() => expect(before).toHaveFocus());
  },
};

export const ActionBelowLayout: Story = {
  name: "Toast — action below: 12px under the words, in line with them, the dismiss button on the title's line",
  render: () => <CornerFixture />,
  play: async () => {
    toast.add({ ...kept, description: "Brands still see your kit as it was." });
    await listShows("Not saved");
    const item = listItems()[0]!;
    const [title, description] = [...item.querySelectorAll("p")].map((node) => node.getBoundingClientRect());
    const action = within(item).getByRole("button", { name: "Open Kit" }).getBoundingClientRect();
    const dismiss = within(item).getByRole("button", { name: "Dismiss notification" }).getBoundingClientRect();
    // To 0.005px: WebKit gives a 36px box as 35.99994 at some offsets on the page.
    expect(action.top - description!.bottom).toBeCloseTo(12, 2);
    expect(action.left).toBeCloseTo(title!.left, 2);
    expect(action.height).toBeCloseTo(matchMedia("(pointer: coarse)").matches ? 44 : 36, 2);
    expect(dismiss.top + dismiss.height / 2).toBeCloseTo(title!.top + title!.height / 2, 2);
    expect(dismiss.right).toBeCloseTo(item.getBoundingClientRect().right - 13, 2);
    // Without an action it is the plain card.
    toast.update("kept", { action: undefined });
    await waitFor(() => expect(within(item).queryByRole("button", { name: "Open Kit" })).toBeNull());
    expect(within(item).getByRole("button", { name: "Dismiss notification" })).toBeVisible();
  },
};

const undo = { label: "Undo", onClick: () => undefined };

export const TitleOnlyCentred: Story = {
  name: "Toast — title alone: centred on the status mark and the dismiss button; with a second line, as before",
  render: () => <CornerFixture />,
  play: async () => {
    const measured = async (options: Omit<Parameters<typeof toast.add>[0], "title">) => {
      toast.dismiss();
      await listShows();
      toast.add({ title: "Rates saved", duration: null, ...options });
      await listShows("Rates saved");
      const item = listItems()[0]!;
      const top = item.getBoundingClientRect().top + 13;
      const px = (value: number) => Math.round(value * 10) / 10;
      const centre = (node: Element | null | undefined) => {
        if (node == null) return null;
        const box = node.getBoundingClientRect();
        return px(box.top + box.height / 2 - top);
      };
      return {
        title: centre(item.querySelector("p")),
        // The glyph or the spinner inside the mark before the words.
        status: centre(item.querySelector("p")!.parentElement!.previousElementSibling?.firstElementChild),
        dismiss: centre(item.querySelector('[aria-label="Dismiss notification"]')),
        height: px(item.getBoundingClientRect().height - 26),
      };
    };
    for (const tone of ["success", "error", "loading"] as const) {
      expect(await measured({ tone })).toEqual({ title: 14, status: 14, dismiss: 14, height: 28 });
      expect(await measured({ tone, action: undo })).toEqual({ title: 14, status: 14, dismiss: 14, height: 28 });
      expect(await measured({ tone, dismissible: false })).toEqual({ title: 12, status: 12, dismiss: null, height: 24 });
      expect(await measured({ tone, action: undo, actionPlacement: "below" })).toMatchObject({ title: 10, status: 10, dismiss: 10 });
    }
    expect(await measured({})).toEqual({ title: 14, status: null, dismiss: 14, height: 28 });
    // With a second line: the title at the top (20px line), the mark 2px down (22px), the button in the middle.
    const two = await measured({ tone: "success", description: "Brands see them now." });
    expect(two).toMatchObject({ title: 10, status: 13, dismiss: two.height / 2 });
  },
};

/** For `scripts/check-toast-list-browsers.mjs`. */
export const CornerBrowserFixture: Story = {
  name: "Toast — corner fixture for the browser check",
  render: () => <CornerFixture layout={new URLSearchParams(location.search).has("stack") ? "stack" : "list"} />,
};
