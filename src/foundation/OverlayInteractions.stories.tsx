import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { X } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { IconButton } from "../components/atoms/IconButton/IconButton";
import { Input } from "../components/atoms/Input/Input";
import { AlertDialog } from "../components/organisms/Dialog/AlertDialog";
import { Dialog } from "../components/organisms/Dialog/Dialog";
import { Sheet } from "../components/organisms/Sheet/Sheet";
import { Panel } from "../components/organisms/Panel/Panel";
import { useSheetParam } from "../lib/sheetParam/useSheetParam";
import { withSheetParam } from "../lib/sheetParam/sheetParam";

/**
 * Browser interaction tests for overlay primitives — run via `npm run test:interactions`.
 * Portals render to `document.body`; queries use `within(document.body)` after open.
 */
const meta = {
  title: "Internal/Interactions/Overlay",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "centered",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function queryPortal() {
  return within(document.body);
}

export const DialogDismiss: Story = {
  name: "Dialog — open and close",
  render: function DialogDismissExample() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button role="primary" onClick={() => setOpen(true)}>
          Open dialog
        </Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <Dialog.Content title="Notification settings" description="Choose how WhatMatters reaches you.">
            <p className="text-muted">Email digests can be configured in preferences.</p>
          </Dialog.Content>
        </Dialog>
      </>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /open dialog/i }));

    await waitFor(() => {
      expect(queryPortal().getByRole("dialog")).toBeInTheDocument();
    });

    const dialog = queryPortal().getByRole("dialog");
    await expect(dialog).toHaveAccessibleName(/notification settings/i);

    await userEvent.click(queryPortal().getByRole("button", { name: /close dialog/i }));

    await waitFor(() => {
      expect(queryPortal().queryByRole("dialog")).not.toBeInTheDocument();
    });
  },
};

export const AlertDialogBlocking: Story = {
  name: "AlertDialog — confirm and cancel",
  render: function AlertDialogBlockingExample() {
    const [open, setOpen] = useState(false);
    const [confirmed, setConfirmed] = useState(false);
    return (
      <>
        <Button role="destructive" onClick={() => setOpen(true)}>
          Open delete confirm
        </Button>
        {confirmed ? <p data-testid="confirmed">Deleted</p> : null}
        <AlertDialog
          open={open}
          onOpenChange={setOpen}
          title="Delete this project?"
          description="This removes all tasks and history. You cannot undo this action."
          cancelLabel="Keep project"
          confirmLabel="Delete project"
          confirmRole="destructive"
          dismissOnBackdrop={false}
          onConfirm={() => {
            setConfirmed(true);
            setOpen(false);
          }}
        />
      </>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /open delete confirm/i }));

    await waitFor(() => {
      expect(queryPortal().getByRole("alertdialog")).toBeInTheDocument();
    });

    await userEvent.click(queryPortal().getByRole("button", { name: /keep project/i }));

    await waitFor(() => {
      expect(queryPortal().queryByRole("alertdialog")).not.toBeInTheDocument();
    });
    expect(canvas.queryByTestId("confirmed")).not.toBeInTheDocument();

    await userEvent.click(canvas.getByRole("button", { name: /open delete confirm/i }));
    await waitFor(() => {
      expect(queryPortal().getByRole("alertdialog")).toBeInTheDocument();
    });

    // A press on the scrim neither closes it nor moves focus out of it.
    const alert = queryPortal().getByRole("alertdialog");
    await waitFor(() => expect(alert).toContainElement(document.activeElement as HTMLElement));
    await userEvent.pointer({ keys: "[MouseLeft]", target: alert.parentElement as HTMLElement, coords: { clientX: 4, clientY: 4 } });
    expect(queryPortal().getByRole("alertdialog")).toBeInTheDocument();
    expect(alert).toContainElement(document.activeElement as HTMLElement);

    await userEvent.click(queryPortal().getByRole("button", { name: /^delete project$/i }));

    await waitFor(() => {
      expect(canvas.getByTestId("confirmed")).toBeInTheDocument();
    });
  },
};

export const SheetEscapeDismiss: Story = {
  name: "Sheet — escape dismiss",
  render: function SheetEscapeDismissExample() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button role="secondary" onClick={() => setOpen(true)}>
          Open sheet
        </Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <Sheet.Content title="Filters" description="Refine the occupancy view.">
            <p className="text-muted">Filter controls go here.</p>
          </Sheet.Content>
        </Sheet>
      </>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /open sheet/i }));

    await waitFor(() => {
      expect(queryPortal().getByRole("dialog")).toBeInTheDocument();
    });

    await userEvent.keyboard("{Escape}");

    await waitFor(() => {
      expect(queryPortal().queryByRole("dialog")).not.toBeInTheDocument();
    });
  },
};

export const PanelNonModal: Story = {
  name: "Panel — non-modal flyover",
  render: function PanelNonModalExample() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button role="secondary" onClick={() => setOpen(true)}>
          Open panel
        </Button>
        <Button role="primary">Page action</Button>
        <Panel open={open} onOpenChange={setOpen}>
          <Panel.Content title="Detail rail" description="Page stays interactive.">
            <p className="text-muted">Detail copy goes here.</p>
          </Panel.Content>
        </Panel>
      </>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /open panel/i }));

    await waitFor(() => {
      const panel = queryPortal().getByRole("dialog");
      expect(panel).toBeInTheDocument();
      expect(panel).toHaveAttribute("aria-modal", "false");
    });

    await userEvent.click(canvas.getByRole("button", { name: /page action/i }));
    expect(canvas.getByRole("button", { name: /page action/i })).toHaveFocus();
  },
};

/**
 * Known accessibility violations — listed in docs/audits/2026-10-03.md.
 * Checks fail on every other story. These report without failing until the component is fixed.
 * Remove a story from this list when it passes.
 */
for (const story of [AlertDialogBlocking, PanelNonModal]) {
  story.parameters = { ...story.parameters, a11y: { test: "todo" } };
}

function UrlSheetExample() {
  const { open, id, onOpenChange } = useSheetParam("approval");
  return (
    <main>
      <Button role="primary" onClick={() => onOpenChange(true, "maya-chen")}>
        Review Maya Chen
      </Button>
      <Sheet open={open} onOpenChange={(next) => onOpenChange(next)}>
        <Sheet.Content side="end" title={`Approval ${id ?? ""}`} description="Creator application">
          <p className="text-muted">Detail.</p>
        </Sheet.Content>
      </Sheet>
    </main>
  );
}

function resetUrl() {
  window.history.replaceState(null, "", withSheetParam(window.location.href, null, "approval"));
}

export const SideSheetOpenByUrl: Story = {
  name: "Side sheet — opens from the URL, focus goes to main on close",
  beforeEach: () => {
    window.history.replaceState(
      null,
      "",
      withSheetParam(window.location.href, "maya-chen", "approval"),
    );
    return resetUrl;
  },
  render: function SideSheetOpenByUrlExample() {
    return <UrlSheetExample />;
  },
  play: async () => {
    await waitFor(() => {
      expect(queryPortal().getByRole("dialog")).toBeInTheDocument();
    });
    await expect(queryPortal().getByRole("dialog")).toHaveAccessibleName(/maya-chen/i);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => {
      expect(queryPortal().queryByRole("dialog")).not.toBeInTheDocument();
    });
    await expect(window.location.search).not.toContain("sheet=");
    await waitFor(() => {
      expect(document.querySelector("main")).toHaveFocus();
    });
  },
};

export const SideSheetScrimAndFocus: Story = {
  name: "Side sheet — scrim closes, focus returns, page is inert",
  beforeEach: () => resetUrl,
  render: function SideSheetScrimAndFocusExample() {
    return <UrlSheetExample />;
  },
  play: async ({ canvas }) => {
    const opener = canvas.getByRole("button", { name: /review maya chen/i });
    await userEvent.click(opener);
    await waitFor(() => {
      expect(queryPortal().getByRole("dialog")).toBeInTheDocument();
    });
    await expect(window.location.search).toContain("sheet=approval");
    await expect(opener.closest("[inert]")).not.toBeNull();

    const dialog = queryPortal().getByRole("dialog");
    await userEvent.pointer({ keys: "[MouseLeft]", target: dialog.parentElement as HTMLElement, coords: { clientX: 4, clientY: 4 } });
    await waitFor(() => {
      expect(queryPortal().queryByRole("dialog")).not.toBeInTheDocument();
    });
    await expect(opener).toHaveFocus();
    await expect(opener.closest("[inert]")).toBeNull();
  },
};

export const SideSheetPopstateCloses: Story = {
  name: "Side sheet — Back closes",
  beforeEach: () => resetUrl,
  render: function SideSheetPopstateClosesExample() {
    return <UrlSheetExample />;
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /review maya chen/i }));
    await waitFor(() => {
      expect(queryPortal().getByRole("dialog")).toBeInTheDocument();
    });
    window.history.back();
    await waitFor(() => {
      expect(queryPortal().queryByRole("dialog")).not.toBeInTheDocument();
    });
  },
};

export const AlertDialogTypedConfirmation: Story = {
  name: "AlertDialog — typed confirmation",
  render: function AlertDialogTypedConfirmationExample() {
    const handle = "@sarah-lee";
    const [open, setOpen] = useState(false);
    const [typed, setTyped] = useState("");
    const [deleted, setDeleted] = useState(false);
    const normalize = (value: string) => value.trim().replace(/^@/, "").toLowerCase();
    const matches = typed.trim() !== "" && normalize(typed) === normalize(handle);

    function handleOpenChange(next: boolean) {
      setOpen(next);
      if (!next) {
        setTyped("");
      }
    }

    return (
      <>
        <Button role="destructive" onClick={() => setOpen(true)}>
          Delete account
        </Button>
        {deleted ? <p data-testid="deleted">Deleted</p> : null}
        <AlertDialog
          open={open}
          onOpenChange={handleOpenChange}
          title="Delete this account?"
          description="This removes the account and everything it owns."
          cancelLabel="Keep account"
          confirmLabel="Delete account"
          confirmRole="destructive"
          confirmDisabled={!matches}
          onConfirm={() => {
            setDeleted(true);
            handleOpenChange(false);
          }}
        >
          <Input
            label={
              <>
                Type <strong>{handle}</strong> to confirm
              </>
            }
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
          />
        </AlertDialog>
      </>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /^delete account$/i }));

    await waitFor(() => {
      expect(queryPortal().getByRole("alertdialog")).toBeInTheDocument();
    });
    const dialog = queryPortal().getByRole("alertdialog");

    // Cancel is focused on open.
    await waitFor(() => {
      expect(queryPortal().getByRole("button", { name: /keep account/i })).toHaveFocus();
    });

    // The field is named by the rich label; the description alone describes the dialog.
    const field = queryPortal().getByRole("textbox", { name: "Type @sarah-lee to confirm" });
    await expect(dialog).toHaveAccessibleDescription("This removes the account and everything it owns.");
    await expect(dialog.querySelector(`#${CSS.escape(dialog.getAttribute("aria-describedby") ?? "")}`)).not.toContainElement(field);

    const confirm = within(dialog).getByRole("button", { name: /^delete account$/i });
    await expect(confirm).toHaveAttribute("aria-disabled", "true");

    // Partial and wrong values keep it off.
    await userEvent.type(field, "@sarah");
    await expect(confirm).toHaveAttribute("aria-disabled", "true");
    await userEvent.clear(field);
    await userEvent.type(field, "@someone-else");
    await expect(confirm).toHaveAttribute("aria-disabled", "true");

    // Leading @, case, and surrounding spaces are ignored.
    await userEvent.clear(field);
    await userEvent.type(field, "  SARAH-Lee ");
    await waitFor(() => {
      expect(confirm).not.toHaveAttribute("aria-disabled");
    });

    // Cancel, reopen — the field is empty and the button is off again.
    await userEvent.click(queryPortal().getByRole("button", { name: /keep account/i }));
    await waitFor(() => {
      expect(queryPortal().queryByRole("alertdialog")).not.toBeInTheDocument();
    });
    await userEvent.click(canvas.getByRole("button", { name: /^delete account$/i }));
    await waitFor(() => {
      expect(queryPortal().getByRole("alertdialog")).toBeInTheDocument();
    });
    const reopened = queryPortal().getByRole("textbox", { name: "Type @sarah-lee to confirm" });
    await expect(reopened).toHaveValue("");
    await expect(within(queryPortal().getByRole("alertdialog")).getByRole("button", { name: /^delete account$/i })).toHaveAttribute("aria-disabled", "true");

    // A matching value confirms.
    await userEvent.type(reopened, "@sarah-lee");
    const confirmAgain = within(queryPortal().getByRole("alertdialog")).getByRole("button", { name: /^delete account$/i });
    await waitFor(() => {
      expect(confirmAgain).not.toHaveAttribute("aria-disabled");
    });
    await userEvent.click(confirmAgain);
    await waitFor(() => {
      expect(canvas.getByTestId("deleted")).toBeInTheDocument();
      expect(queryPortal().queryByRole("alertdialog")).not.toBeInTheDocument();
    });
  },
};

export const AlertDialogSheetOnPhone: Story = {
  name: "AlertDialog — sheet on phones: bottom edge, full width",
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => (
    <AlertDialog
      open
      onOpenChange={() => undefined}
      placement="sheet-on-mobile"
      title="Sign out?"
      description="Your kit stays live."
      confirmLabel="Sign out"
      onConfirm={() => undefined}
    />
  ),
  play: async () => {
    const dialog = await queryPortal().findByRole("alertdialog", { name: "Sign out?" });
    await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"));
    const panel = dialog.querySelector("footer")!.parentElement as HTMLElement;
    await waitFor(() => {
      const rect = panel.getBoundingClientRect();
      expect(Math.round(rect.bottom)).toBe(window.innerHeight);
      expect(Math.round(rect.width)).toBe(window.innerWidth);
    });
    expect(queryPortal().getByRole("button", { name: "Cancel" })).toHaveFocus();
  },
};

export const AlertDialogSheetOnDesktop: Story = {
  name: "AlertDialog — sheet on phones stays centred on desktop",
  globals: { viewport: { value: "desktop", isRotated: false } },
  render: () => (
    <AlertDialog
      open
      onOpenChange={() => undefined}
      placement="sheet-on-mobile"
      title="Sign out?"
      description="Your kit stays live."
      confirmLabel="Sign out"
      onConfirm={() => undefined}
    />
  ),
  play: async () => {
    const dialog = await queryPortal().findByRole("alertdialog", { name: "Sign out?" });
    await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"));
    const panel = dialog.querySelector("footer")!.parentElement as HTMLElement;
    const rect = panel.getBoundingClientRect();
    expect(rect.bottom).toBeLessThan(window.innerHeight - 16);
    expect(rect.width).toBeLessThan(window.innerWidth / 2);
  },
};

/** The dialog has faded in, so the a11y scan after the play sees it at rest. */
async function settledAlert() {
  const dialog = await queryPortal().findByRole("alertdialog");
  await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"));
}

function AlertDialogSizes({ buttonSize }: { buttonSize?: "sm" | "md" }) {
  return (
    <AlertDialog
      open
      onOpenChange={() => undefined}
      title="Discard draft?"
      description="Your changes will be lost."
      confirmLabel="Discard"
      confirmRole="destructive"
      buttonSize={buttonSize}
      onConfirm={() => undefined}
    />
  );
}

export const AlertDialogButtonsMeetTarget: Story = {
  name: "AlertDialog — cancel and confirm are 44px tall by default; buttonSize sm is 36px",
  render: () => <AlertDialogSizes />,
  play: async () => {
    const cancel = await queryPortal().findByRole("button", { name: "Cancel" });
    await settledAlert();
    const confirm = queryPortal().getByRole("button", { name: "Discard" });
    for (const button of [cancel, confirm]) {
      expect(button).toHaveAttribute("data-size", "md");
      expect(button.offsetHeight).toBeGreaterThanOrEqual(44);
    }
  },
};

export const AlertDialogButtonsSmall: Story = {
  name: "AlertDialog — buttonSize sm keeps the 36px buttons",
  render: () => <AlertDialogSizes buttonSize="sm" />,
  play: async () => {
    const cancel = await queryPortal().findByRole("button", { name: "Cancel" });
    await settledAlert();
    expect(cancel).toHaveAttribute("data-size", "sm");
    expect(cancel.offsetHeight).toBe(36);
  },
};

function EditProfileFixture({ fullOnMobile = true }: { fullOnMobile?: boolean }) {
  return (
    <Dialog open onOpenChange={() => undefined}>
      <Dialog.Content
        fullOnMobile={fullOnMobile}
        headerLayout="bar"
        showClose={false}
        title="Edit profile"
        headerStart={<IconButton role="ghost" size="md" icon={<X />} aria-label="Close" />}
        headerEnd={
          <Button role="primary" size="md">
            Save
          </Button>
        }
      >
        <div className="flex flex-col gap-5 pb-2">
          {Array.from({ length: 12 }, (_, index) => (
            <Input key={index} label={`Field ${index + 1}`} />
          ))}
        </div>
      </Dialog.Content>
    </Dialog>
  );
}

/** The panel (the Card) — the box around the bar header. */
async function settledEditProfile() {
  const dialog = await queryPortal().findByRole("dialog", { name: "Edit profile" });
  await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"));
  const title = queryPortal().getByRole("heading", { name: "Edit profile" });
  const bar = title.parentElement as HTMLElement;
  const panel = bar.parentElement as HTMLElement;
  return { dialog, bar, panel };
}

export const DialogFullOnMobilePhone: Story = {
  name: "Dialog — fullOnMobile fills the phone; the bar is 56px and only the body scrolls",
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => <EditProfileFixture />,
  play: async () => {
    const { bar, panel } = await settledEditProfile();
    await waitFor(() => {
      const rect = panel.getBoundingClientRect();
      expect(Math.round(rect.top)).toBe(0);
      expect(Math.round(rect.left)).toBe(0);
      expect(Math.round(rect.width)).toBe(window.innerWidth);
      expect(Math.round(rect.height)).toBe(window.innerHeight);
    });
    expect(getComputedStyle(panel).borderTopLeftRadius).toBe("0px");
    expect(Math.round(bar.getBoundingClientRect().height)).toBe(56);
    for (const name of ["Close", "Save"]) {
      expect(queryPortal().getByRole("button", { name }).getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    }
    const body = panel.lastElementChild as HTMLElement;
    expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
    body.scrollTop = body.scrollHeight;
    await waitFor(() => expect(body.scrollTop).toBeGreaterThan(0));
    expect(Math.round(bar.getBoundingClientRect().top)).toBe(0);
  },
};

export const DialogFullOnMobileDesktop: Story = {
  name: "Dialog — fullOnMobile stays the centred panel on desktop; the bar is 64px",
  globals: { viewport: { value: "desktop", isRotated: false } },
  render: () => <EditProfileFixture />,
  play: async () => {
    const { bar, panel } = await settledEditProfile();
    const rect = panel.getBoundingClientRect();
    expect(rect.width).toBeLessThanOrEqual(512);
    expect(rect.top).toBeGreaterThan(0);
    expect(rect.height).toBeLessThan(window.innerHeight);
    expect(getComputedStyle(panel).borderTopLeftRadius).not.toBe("0px");
    expect(Math.round(bar.getBoundingClientRect().height)).toBe(64);
    // Close, the title and Save share the bar's centre line.
    const centre = (element: Element) => {
      const box = element.getBoundingClientRect();
      return Math.round(box.top + box.height / 2);
    };
    const barCentre = centre(bar) - 0.5; // the hairline is the bar's last pixel
    for (const element of [
      queryPortal().getByRole("button", { name: "Close" }),
      queryPortal().getByRole("button", { name: "Save" }),
      queryPortal().getByRole("heading", { name: "Edit profile" }),
    ]) {
      expect(Math.abs(centre(element) - barCentre)).toBeLessThanOrEqual(1);
    }
  },
};

export const DialogWithoutFullOnMobilePhone: Story = {
  name: "Dialog — without fullOnMobile a phone keeps the margin and rounded corners",
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => <EditProfileFixture fullOnMobile={false} />,
  play: async () => {
    const { panel } = await settledEditProfile();
    const rect = panel.getBoundingClientRect();
    expect(rect.left).toBeGreaterThan(0);
    expect(getComputedStyle(panel).borderTopLeftRadius).not.toBe("0px");
  },
};

/** Press where a person would: whatever is drawn at that point gets the mousedown, as in a real click. */
function pressAt(x: number, y: number) {
  const target = document.elementFromPoint(x, y);
  expect(target).not.toBeNull();
  target!.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true, clientX: x, clientY: y }));
}

function ScrimFixture({ fullOnMobile }: { fullOnMobile: boolean }) {
  const [closes, setCloses] = useState(0);
  return (
    <>
      <p data-testid="closes">{closes}</p>
      <Dialog
        open
        onOpenChange={(next) => {
          if (!next) setCloses((count) => count + 1);
        }}
      >
        <Dialog.Content
          fullOnMobile={fullOnMobile}
          headerLayout={fullOnMobile ? "bar" : undefined}
          title="Edit profile"
        >
          <Input label="Name" />
        </Dialog.Content>
      </Dialog>
    </>
  );
}

async function pressesBesidePanelDismiss(canvas: ReturnType<typeof within>) {
  const dialog = await queryPortal().findByRole("dialog", { name: "Edit profile" });
  await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"));
  const panel = queryPortal().getByRole("heading", { name: "Edit profile" }).closest("[data-layout='shell']") as HTMLElement;
  await waitFor(() => expect(panel.getBoundingClientRect().width).toBeLessThan(window.innerWidth / 2));
  const box = panel.getBoundingClientRect();
  const middleY = box.top + box.height / 2;
  const middleX = box.left + box.width / 2;
  const points: Array<[string, number, number]> = [
    ["beside (60px left)", box.left - 60, middleY],
    ["beside (60px right)", box.right + 60, middleY],
    ["above", middleX, box.top - 24],
    ["below", middleX, box.bottom + 24],
  ];
  let expected = 0;
  for (const [, x, y] of points) {
    pressAt(x, y);
    expected += 1;
    await waitFor(() => expect(canvas.getByTestId("closes")).toHaveTextContent(String(expected)));
  }
  // A press on the panel itself never dismisses.
  pressAt(middleX, middleY);
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(canvas.getByTestId("closes")).toHaveTextContent(String(expected));
}

export const DialogScrimBesidePanel: Story = {
  name: "Dialog — a press beside, above or below the panel reaches the scrim (1440)",
  globals: { viewport: { value: "desktop", isRotated: false } },
  render: () => <ScrimFixture fullOnMobile={false} />,
  play: async ({ canvas }) => pressesBesidePanelDismiss(canvas),
};

export const DialogFullOnMobileScrimBesidePanel: Story = {
  name: "Dialog — fullOnMobile + bar header: a press beside, above or below the panel reaches the scrim (1440)",
  globals: { viewport: { value: "desktop", isRotated: false } },
  render: () => <ScrimFixture fullOnMobile />,
  play: async ({ canvas }) => pressesBesidePanelDismiss(canvas),
};

export const AlertDialogScrimBesidePanel: Story = {
  name: "AlertDialog — with dismissOnBackdrop, a press beside the panel reaches the scrim (1440)",
  globals: { viewport: { value: "desktop", isRotated: false } },
  render: function AlertDialogScrimRender() {
    const [closes, setCloses] = useState(0);
    return (
      <>
        <p data-testid="closes">{closes}</p>
        <AlertDialog
          open
          onOpenChange={(next) => {
            if (!next) setCloses((count) => count + 1);
          }}
          dismissOnBackdrop
          title="Discard your changes?"
          description="Your edits will be lost."
          confirmLabel="Discard"
          confirmRole="destructive"
          onConfirm={() => undefined}
        />
      </>
    );
  },
  play: async ({ canvas }) => {
    const dialog = await queryPortal().findByRole("alertdialog", { name: "Discard your changes?" });
    await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"));
    const panel = dialog.querySelector("footer")!.parentElement as HTMLElement;
    const box = panel.getBoundingClientRect();
    pressAt(box.left - 60, box.top + box.height / 2);
    await waitFor(() => expect(canvas.getByTestId("closes")).toHaveTextContent("1"));
    pressAt(box.left + box.width / 2, box.bottom + 24);
    await waitFor(() => expect(canvas.getByTestId("closes")).toHaveTextContent("2"));
  },
};

/** The sheet has finished sliding and fading in: every box from its title up is fully opaque. */
async function settledSheet() {
  const title = await queryPortal().findByRole("heading", { name: "Filters" });
  await waitFor(() => {
    for (let node: HTMLElement | null = title; node != null && node !== document.body; node = node.parentElement) {
      expect(getComputedStyle(node).opacity).toBe("1");
    }
  });
  await new Promise((resolve) => setTimeout(resolve, 400));
}

function SheetScrimFixture({ side }: { side: "end" | "bottom" }) {
  const [closes, setCloses] = useState(0);
  return (
    <>
      <p data-testid="closes">{closes}</p>
      <Sheet
        open
        onOpenChange={(next) => {
          if (!next) setCloses((count) => count + 1);
        }}
      >
        <Sheet.Content side={side} title="Filters">
          <p>Filter controls go here.</p>
        </Sheet.Content>
      </Sheet>
    </>
  );
}

export const SheetScrimBesidePanel: Story = {
  name: "Sheet — a press on the scrim beside an end sheet dismisses it (1440)",
  globals: { viewport: { value: "desktop", isRotated: false } },
  render: () => <SheetScrimFixture side="end" />,
  play: async ({ canvas }) => {
    await settledSheet();
    pressAt(window.innerWidth / 4, window.innerHeight / 2);
    await waitFor(() => expect(canvas.getByTestId("closes")).toHaveTextContent("1"));
  },
};

export const SheetBottomScrimAbovePanel: Story = {
  name: "Sheet — a press on the scrim above a bottom sheet dismisses it (1440)",
  globals: { viewport: { value: "desktop", isRotated: false } },
  render: () => <SheetScrimFixture side="bottom" />,
  play: async ({ canvas }) => {
    await settledSheet();
    const panel = queryPortal().getByRole("heading", { name: "Filters" }).closest("[data-layout]") as HTMLElement | null;
    const top = panel?.getBoundingClientRect().top ?? window.innerHeight / 2;
    pressAt(window.innerWidth / 2, top / 2);
    await waitFor(() => expect(canvas.getByTestId("closes")).toHaveTextContent("1"));
  },
};
