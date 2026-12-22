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

  useEffect(() => {
    (window as unknown as { __wmdsToast?: typeof toast }).__wmdsToast = toast;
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
      <Toaster shape="pill" above={none ? null : open && panel != null ? panel : bar} />
    </main>
  );
}

const pillRegion = () => within(document.body).getByRole("region", { name: "Notifications" });

async function placedPill() {
  return waitFor(() => {
    const region = pillRegion();
    expect(region).toHaveAttribute("data-place", "shown");
    const pill = region.querySelector("li")!;
    expect(getComputedStyle(pill).opacity).toBe("1");
    return pill;
  });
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
    expect(box.height).toBe(48);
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

/** For `scripts/check-toast-browsers.mjs`. */
export const PlacedBrowserFixture: Story = {
  name: "Toast — fixture for the browser check",
  render: () => <PlacedFixture />,
};
