import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Input } from "../components/atoms/Input/Input";
import { Notice } from "../components/molecules/Notice/Notice";
import { AlertDialog } from "../components/organisms/Dialog/AlertDialog";
import { Dialog, type DialogContentProps, type DialogSize } from "../components/organisms/Dialog/Dialog";

/**
 * wmds#225 — one Dialog frame: a header (title + close, hairline under it), a body (the only part that
 * scrolls) and a footer (Cancel + the primary). Phone below 640px. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Dialog structure",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "centered" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const viewports = {
  phone390: { name: "Phone 390", styles: { width: "390px", height: "844px" }, type: "mobile" as const },
  edge639: { name: "639", styles: { width: "639px", height: "800px" }, type: "mobile" as const },
  edge640: { name: "640", styles: { width: "640px", height: "800px" }, type: "tablet" as const },
  desktop1440: { name: "Desktop 1440", styles: { width: "1440px", height: "900px" }, type: "desktop" as const },
};

const at = (value: keyof typeof viewports) => ({
  globals: { viewport: { value, isRotated: false } },
  parameters: { viewport: { options: viewports } },
});

const portal = () => within(document.body);

const TITLE = "Notification settings";

function Frame({
  size = "md",
  phone,
  fields = 2,
  title = TITLE,
  footer = true,
}: {
  size?: DialogSize;
  phone?: "full" | "card";
  fields?: number;
  title?: string;
  footer?: boolean;
}) {
  return (
    <Dialog open onOpenChange={() => undefined}>
      <Dialog.Content size={size} phone={phone} title={title}>
        <Dialog.Body>
          {Array.from({ length: fields }, (_, index) => (
            <Input key={index} label={`Field ${index + 1}`} />
          ))}
        </Dialog.Body>
        {footer ? <Dialog.Footer cancel primary={{ label: "Save" }} /> : null}
      </Dialog.Content>
    </Dialog>
  );
}

async function settled(name = TITLE) {
  const dialog = await portal().findByRole("dialog", { name });
  await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"), { timeout: 3000 });
  const header = dialog.querySelector<HTMLElement>("[data-dialog-header]")!;
  const panel = header.closest<HTMLElement>("[data-dialog-size]")!;
  const body = dialog.querySelector<HTMLElement>("[data-dialog-body]")!;
  const footer = dialog.querySelector<HTMLElement>("[data-dialog-footer]");
  await waitFor(() => expect(panel.getBoundingClientRect().width).toBeGreaterThan(0));
  return { dialog, header, panel, body, footer };
}

/** A border token's colour, resolved the way the dialog's hairlines are (the scroll rules are `border-emphasized`). */
function borderTokenColor(token: "border-border" | "border-border-emphasized" = "border-border-emphasized") {
  const probe = document.createElement("div");
  probe.className = `border ${token}`;
  document.body.append(probe);
  const color = getComputedStyle(probe).borderTopColor;
  probe.remove();
  return color;
}

const px = (value: string) => Math.round(parseFloat(value));

export const DesktopFrame: Story = {
  name: "1440: header 64px with a border hairline, 17px title, 44px close 12px in; body 6px under the header, 24px on the other sides; footer at the end, 36px",
  ...at("desktop1440"),
  render: () => <Frame />,
  play: async () => {
    const { header, panel, body, footer } = await settled();
    expect(window.innerWidth).toBe(1440);
    expect(Math.round(header.getBoundingClientRect().height)).toBe(64);
    const headerStyle = getComputedStyle(header);
    expect(headerStyle.borderBottomWidth).toBe("1px");
    // Nothing has scrolled under the header yet: its hairline is transparent.
    expect(header).not.toHaveAttribute("data-ruled");
    expect(headerStyle.borderBottomColor).toBe("rgba(0, 0, 0, 0)");
    expect(px(headerStyle.paddingLeft)).toBe(24);

    const title = portal().getByRole("heading", { name: TITLE });
    expect(getComputedStyle(title).fontSize).toBe("17px");
    expect(getComputedStyle(title).fontWeight).toBe("600");

    const close = portal().getByRole("button", { name: "Close" });
    const closeBox = close.getBoundingClientRect();
    expect(Math.round(closeBox.width)).toBe(44);
    expect(Math.round(closeBox.height)).toBe(44);
    expect(Math.round(panel.getBoundingClientRect().right - closeBox.right)).toBe(12);
    expect(close.querySelector("svg")!.getBoundingClientRect().width).toBe(16);

    const bodyStyle = getComputedStyle(body);
    // Under the header the body starts 6px down: the header already leaves 20px under the title.
    expect(px(bodyStyle.paddingTop)).toBe(6);
    for (const side of ["paddingRight", "paddingBottom", "paddingLeft"] as const) {
      expect(px(bodyStyle[side])).toBe(24);
    }
    expect(bodyStyle.rowGap).toBe("20px");
    // Only the body scrolls.
    expect(bodyStyle.overflowY).toBe("auto");
    expect(getComputedStyle(header).overflowY).toBe("visible");

    const footerStyle = getComputedStyle(footer!);
    expect([px(footerStyle.paddingTop), px(footerStyle.paddingRight), px(footerStyle.paddingBottom), px(footerStyle.paddingLeft)]).toEqual([8, 24, 24, 24]);
    // A short dialog has no hairline over its footer.
    expect(footer).not.toHaveAttribute("data-ruled");
    expect(footerStyle.borderTopColor).toBe("rgba(0, 0, 0, 0)");
    const cancel = portal().getByRole("button", { name: "Cancel" }).getBoundingClientRect();
    const save = portal().getByRole("button", { name: "Save" }).getBoundingClientRect();
    // Cancel, then the primary, at the end, 36px, 8px apart.
    expect(Math.round(cancel.height)).toBe(36);
    expect(Math.round(save.height)).toBe(36);
    expect(Math.round(save.left - cancel.right)).toBe(8);
    expect(Math.round(panel.getBoundingClientRect().right - save.right)).toBe(24);
  },
};

export const PhoneCardFrame: Story = {
  name: "390 md: a card 16px in, header 56px with the close 6px in, body 16px, footer buttons share the row at 44px",
  ...at("phone390"),
  render: () => <Frame />,
  play: async () => {
    const { header, panel, body, footer } = await settled();
    const rect = panel.getBoundingClientRect();
    expect(Math.round(rect.left)).toBe(16);
    expect(Math.round(rect.width)).toBe(358);
    expect(getComputedStyle(panel).borderTopLeftRadius).toBe("16px");
    expect(Math.round(header.getBoundingClientRect().height)).toBe(56);
    expect(px(getComputedStyle(header).paddingLeft)).toBe(16);
    const close = portal().getByRole("button", { name: "Close" }).getBoundingClientRect();
    expect(Math.round(rect.right - close.right)).toBe(6);
    expect(px(getComputedStyle(body).paddingLeft)).toBe(16);
    expect(px(getComputedStyle(body).paddingTop)).toBe(6);
    const footerStyle = getComputedStyle(footer!);
    expect([px(footerStyle.paddingTop), px(footerStyle.paddingBottom), px(footerStyle.paddingLeft)]).toEqual([8, 16, 16]);
    const cancel = portal().getByRole("button", { name: "Cancel" }).getBoundingClientRect();
    const save = portal().getByRole("button", { name: "Save" }).getBoundingClientRect();
    expect(Math.round(cancel.height)).toBe(44);
    expect(Math.round(save.height)).toBe(44);
    expect(Math.abs(cancel.width - save.width)).toBeLessThanOrEqual(1);
    expect(save.left).toBeGreaterThan(cancel.left);
  },
};

export const PhoneFullFrame: Story = {
  name: "390 phone=\"full\": the whole window; footer 12px top, 16px bottom; the hairline shows over more below and goes at the end",
  ...at("phone390"),
  render: () => <Frame phone="full" fields={14} />,
  play: async () => {
    const { panel, body, footer } = await settled();
    await waitFor(() => {
      const rect = panel.getBoundingClientRect();
      expect([Math.round(rect.left), Math.round(rect.top), Math.round(rect.width), Math.round(rect.height)]).toEqual([
        0,
        0,
        390,
        window.innerHeight,
      ]);
    });
    expect(getComputedStyle(panel).borderTopLeftRadius).toBe("0px");
    const footerStyle = getComputedStyle(footer!);
    expect(px(footerStyle.paddingTop)).toBe(12);
    expect(px(footerStyle.paddingBottom)).toBe(16);
    // More below the fold: a border-emphasized hairline over the footer.
    await waitFor(() => expect(footer).toHaveAttribute("data-ruled"));
    expect(getComputedStyle(footer!).borderTopColor).toBe(borderTokenColor());
    expect(getComputedStyle(footer!).borderTopWidth).toBe("1px");
    body.scrollTop = body.scrollHeight;
    await waitFor(() => expect(footer).not.toHaveAttribute("data-ruled"));
    expect(getComputedStyle(footer!).borderTopColor).toBe("rgba(0, 0, 0, 0)");
  },
};

const fills = (panel: HTMLElement) => Math.round(panel.getBoundingClientRect().width) === window.innerWidth;

export const PhoneSizes: Story = {
  name: "390 sm: a card, the screen less 16px each side",
  ...at("phone390"),
  render: () => <Frame size="sm" />,
  play: async () => {
    const { panel } = await settled();
    expect(fills(panel)).toBe(false);
    expect(Math.round(panel.getBoundingClientRect().width)).toBe(358);
  },
};

function SizeFixture({ size, phone }: { size: DialogSize; phone?: "full" }) {
  return <Frame size={size} phone={phone} />;
}

export const PhoneXl: Story = {
  name: "390 xl: fills the window",
  ...at("phone390"),
  render: () => <SizeFixture size="xl" />,
  play: async () => {
    const { panel } = await settled();
    await waitFor(() => expect(fills(panel)).toBe(true));
  },
};

export const PhoneLg: Story = {
  name: "390 lg: fills the window",
  ...at("phone390"),
  render: () => <SizeFixture size="lg" />,
  play: async () => {
    const { panel } = await settled();
    await waitFor(() => expect(fills(panel)).toBe(true));
    expect(getComputedStyle(panel).borderTopLeftRadius).toBe("0px");
  },
};

export const PhoneFull: Story = {
  name: "390 full: fills the window",
  ...at("phone390"),
  render: () => <SizeFixture size="full" />,
  play: async () => {
    const { panel } = await settled();
    await waitFor(() => expect(fills(panel)).toBe(true));
    expect(getComputedStyle(panel).borderTopLeftRadius).toBe("0px");
  },
};

export const Edge639: Story = {
  name: "639: lg fills the window",
  ...at("edge639"),
  render: () => <SizeFixture size="lg" />,
  play: async () => {
    expect(window.innerWidth).toBe(639);
    const { panel } = await settled();
    await waitFor(() => expect(fills(panel)).toBe(true));
  },
};

export const Edge640: Story = {
  name: "640: lg is a centred card",
  ...at("edge640"),
  render: () => <SizeFixture size="lg" />,
  play: async () => {
    expect(window.innerWidth).toBe(640);
    const { panel } = await settled();
    expect(fills(panel)).toBe(false);
    expect(getComputedStyle(panel).borderTopLeftRadius).toBe("16px");
  },
};

export const FullEdge640: Story = {
  name: "640: full is the window less a margin, rounded (one rule for every size)",
  ...at("edge640"),
  render: () => <SizeFixture size="full" />,
  play: async () => {
    const { panel } = await settled();
    expect(fills(panel)).toBe(false);
    expect(getComputedStyle(panel).borderTopLeftRadius).toBe("16px");
  },
};

export const LongTitle: Story = {
  name: "A long title wraps; the close stays on its first line, where it is beside a short title",
  ...at("phone390"),
  render: () => <Frame title="Notification settings for the weekly digest and every new reply" />,
  play: async () => {
    const name = "Notification settings for the weekly digest and every new reply";
    const { panel, header } = await settled(name);
    const title = portal().getByRole("heading", { name });
    expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth);
    expect(Math.round(title.getBoundingClientRect().height)).toBe(48);
    // 56px less one line, the same over the first line and under the last.
    expect(Math.round(header.getBoundingClientRect().height)).toBe(80);
    const close = portal().getByRole("button", { name: "Close" }).getBoundingClientRect();
    expect(close.top - panel.getBoundingClientRect().top).toBeCloseTo(5.5, 0);
    expect(close.top + close.height / 2).toBeCloseTo(title.getBoundingClientRect().top + 12, 0);
  },
};

export const FocusFirstField: Story = {
  name: "Focus goes to the first field; with no field, to the close",
  ...at("desktop1440"),
  render: function FocusRender() {
    const [which, setWhich] = useState<"field" | "none" | null>(null);
    return (
      <>
        <Button role="secondary" onClick={() => setWhich("field")}>
          With a field
        </Button>
        <Button role="secondary" onClick={() => setWhich("none")}>
          Without
        </Button>
        <Dialog open={which != null} onOpenChange={(open) => !open && setWhich(null)}>
          <Dialog.Content title={TITLE}>
            <Dialog.Body>{which === "field" ? <Input label="Email" /> : <p>Nothing to fill in.</p>}</Dialog.Body>
          </Dialog.Content>
        </Dialog>
      </>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "With a field" }));
    await waitFor(() => expect(portal().getByRole("textbox", { name: "Email" })).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(portal().queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(canvas.getByRole("button", { name: "With a field" })).toHaveFocus());
    await userEvent.click(canvas.getByRole("button", { name: "Without" }));
    await waitFor(() => expect(portal().getByRole("button", { name: "Close" })).toHaveFocus());
    // Let the enter fade finish before the accessibility scan.
    await settled();
  },
};

function RenameFixture() {
  const [open, setOpen] = useState(true);
  const [draft, setDraft] = useState("Winter menu");
  const [saved, setSaved] = useState(0);
  const changed = draft !== "Winter menu";
  return (
    <>
      <p data-testid="open">{String(open)}</p>
      <p data-testid="saved">{saved}</p>
      <Button role="secondary" onClick={() => setOpen(true)}>
        Rename
      </Button>
      <Dialog open={open} onOpenChange={setOpen} unsaved={changed}>
        <Dialog.Content size="sm" title="Rename pitch">
          <Dialog.Body>
            <Input label="Pitch name" value={draft} onChange={(event) => setDraft(event.target.value)} />
          </Dialog.Body>
          <Dialog.Footer
            cancel
            primary={{
              label: "Save",
              disabled: !changed,
              disabledReason: "Change the name to save.",
              onClick: () => setSaved((count) => count + 1),
            }}
          />
        </Dialog.Content>
      </Dialog>
    </>
  );
}

export const DisabledSaveTooltip: Story = {
  name: "Save disabled: aria-disabled, focusable, ignores presses; the reason in a Tooltip and its description",
  ...at("desktop1440"),
  render: () => <RenameFixture />,
  play: async ({ canvas }) => {
    await settled("Rename pitch");
    const save = portal().getByRole("button", { name: "Save" });
    expect(save).toHaveAttribute("aria-disabled", "true");
    expect(save).not.toHaveAttribute("disabled");
    await expect(save).toHaveAccessibleDescription("Change the name to save.");
    save.focus();
    expect(save).toHaveFocus();
    await waitFor(() => expect(portal().getByRole("tooltip")).toHaveTextContent("Change the name to save."));
    // The tooltip renders inside the dialog's layer, so it sits above the panel (not under the overlay).
    const tooltip = portal().getByRole("tooltip");
    expect(portal().getByRole("dialog", { name: "Rename pitch" }).contains(tooltip)).toBe(true);
    expect(tooltip.getBoundingClientRect().height).toBeGreaterThan(0);
    await userEvent.keyboard("{Enter}");
    expect(canvas.getByTestId("saved")).toHaveTextContent("0");
  },
};

export const UnsavedGuard: Story = {
  name: "unsaved: Escape, the close and Cancel ask \"Discard changes?\" (with its own close); Keep editing and its close stay, Discard closes; the scrim does nothing",
  ...at("desktop1440"),
  render: () => <RenameFixture />,
  play: async ({ canvas }) => {
    await settled("Rename pitch");
    const field = portal().getByRole("textbox", { name: "Pitch name" });
    await userEvent.type(field, " 2");
    // Escape asks.
    await userEvent.keyboard("{Escape}");
    const first = await portal().findByRole("alertdialog", { name: "Discard changes?" });
    // The question has a close (every modal does), named by the dialog's close label; it keeps editing.
    await userEvent.click(await within(first).findByRole("button", { name: "Close" }));
    await waitFor(() => expect(portal().queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(canvas.getByTestId("open")).toHaveTextContent("true");
    await userEvent.keyboard("{Escape}");
    const ask = await portal().findByRole("alertdialog", { name: "Discard changes?" });
    await within(ask).findByRole("button", { name: "Keep editing" });
    // Keep editing keeps the first focus, not the close.
    await waitFor(() => expect(within(ask).getByRole("button", { name: "Keep editing" })).toHaveFocus());
    await userEvent.click(within(ask).getByRole("button", { name: "Keep editing" }));
    await waitFor(() => expect(portal().queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(canvas.getByTestId("open")).toHaveTextContent("true");
    expect(portal().getByRole("textbox", { name: "Pitch name" })).toHaveValue("Winter menu 2");
    // A press on the scrim does nothing.
    const panel = portal().getByRole("dialog", { name: "Rename pitch" }).querySelector("[data-dialog-size]")!;
    const box = panel.getBoundingClientRect();
    const target = document.elementFromPoint(box.left - 60, box.top + box.height / 2)!;
    target.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(portal().queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(canvas.getByTestId("open")).toHaveTextContent("true");
    // Cancel asks; Discard closes.
    await userEvent.click(portal().getByRole("button", { name: "Cancel" }));
    const again = await portal().findByRole("alertdialog", { name: "Discard changes?" });
    await userEvent.click(within(again).getByRole("button", { name: "Discard" }));
    await waitFor(() => expect(canvas.getByTestId("open")).toHaveTextContent("false"));
    await waitFor(() => expect(portal().queryByRole("dialog")).not.toBeInTheDocument());
  },
};

export const CloseWithoutChanges: Story = {
  name: "No changes: the close shuts it at once, with no question",
  ...at("desktop1440"),
  render: () => <RenameFixture />,
  play: async ({ canvas }) => {
    await settled("Rename pitch");
    await userEvent.click(portal().getByRole("button", { name: "Close" }));
    await waitFor(() => expect(canvas.getByTestId("open")).toHaveTextContent("false"));
    expect(portal().queryByRole("alertdialog")).not.toBeInTheDocument();
  },
};

export const AlertDialogFrame: Story = {
  name: "AlertDialog: 17px semibold title; buttons share the row at 390",
  ...at("phone390"),
  render: () => (
    <AlertDialog
      open
      onOpenChange={() => undefined}
      title="Disconnect Instagram?"
      description="Your kit stops updating until you connect again."
      confirmLabel="Disconnect"
      confirmRole="destructive"
      onConfirm={() => undefined}
    />
  ),
  play: async () => {
    const dialog = await portal().findByRole("alertdialog", { name: "Disconnect Instagram?" });
    await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"), { timeout: 3000 });
    const title = portal().getByRole("heading", { name: "Disconnect Instagram?" });
    expect(getComputedStyle(title).fontSize).toBe("17px");
    expect(getComputedStyle(title).fontWeight).toBe("600");
    const cancel = portal().getByRole("button", { name: "Cancel" }).getBoundingClientRect();
    const confirm = portal().getByRole("button", { name: "Disconnect" }).getBoundingClientRect();
    expect(Math.abs(cancel.width - confirm.width)).toBeLessThanOrEqual(1);
    expect(Math.round(confirm.height)).toBe(44);
  },
};

/** The input's box-shadow — the ring is a box-shadow, so it changes when the ring shows. */
function ringlessShadow(input: HTMLElement) {
  return getComputedStyle(input).boxShadow;
}

function OpenWaysFixture() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button role="secondary" onClick={() => setOpen(true)}>
        Open
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Content title={TITLE}>
          <Dialog.Body>
            <Input label="Email" />
            <Input label="Name" />
          </Dialog.Body>
        </Dialog.Content>
      </Dialog>
    </>
  );
}

export const FocusRingByOpener: Story = {
  name: "Opened by a mouse: focus in, no ring until Tab; opened by a key: the ring",
  ...at("desktop1440"),
  render: () => <OpenWaysFixture />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Open" });
    // A mouse opens it: the first field has focus and draws no ring.
    await userEvent.click(trigger);
    let email = await portal().findByRole("textbox", { name: "Email" });
    await waitFor(() => expect(email).toHaveFocus());
    const { dialog } = await settled();
    expect(dialog.hasAttribute("data-quiet-focus")).toBe(true);
    const quiet = ringlessShadow(email);
    // Typing keeps it quiet; Tab moves on and the ring is back.
    await userEvent.keyboard("a");
    expect(dialog.hasAttribute("data-quiet-focus")).toBe(true);
    await userEvent.tab();
    const name = portal().getByRole("textbox", { name: "Name" });
    await waitFor(() => expect(name).toHaveFocus());
    expect(dialog.hasAttribute("data-quiet-focus")).toBe(false);
    expect(getComputedStyle(name).boxShadow).not.toBe(quiet);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(portal().queryByRole("dialog")).not.toBeInTheDocument());
    // A key opens it: the first field has focus and draws the ring.
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    email = await portal().findByRole("textbox", { name: "Email" });
    await waitFor(() => expect(email).toHaveFocus());
    const keyed = await settled();
    expect(keyed.dialog.hasAttribute("data-quiet-focus")).toBe(false);
    expect(getComputedStyle(email).boxShadow).not.toBe(quiet);
  },
};

export const DescriptionUnderHeader: Story = {
  name: "description: the body's first paragraph, 14px muted, on a phone",
  ...at("phone390"),
  render: () => (
    <Dialog open onOpenChange={() => undefined}>
      <Dialog.Content title={TITLE} description="Choose where the digest goes.">
        <Dialog.Body>
          <Input label="Email" />
        </Dialog.Body>
      </Dialog.Content>
    </Dialog>
  ),
  play: async () => {
    const { dialog, header, body } = await settled();
    const description = portal().getByText("Choose where the digest goes.");
    expect(header.contains(description)).toBe(false);
    expect(body.firstElementChild).toBe(description);
    expect(getComputedStyle(description).fontSize).toBe("14px");
    const probe = document.createElement("p");
    probe.className = "text-muted";
    dialog.append(probe);
    expect(getComputedStyle(description).color).toBe(getComputedStyle(probe).color);
    probe.remove();
    expect(dialog).toHaveAccessibleDescription("Choose where the digest goes.");
  },
};

function SheetAlert() {
  return (
    <AlertDialog
      open
      onOpenChange={() => undefined}
      placement="sheet-on-mobile"
      title="Disconnect Instagram?"
      description="Your kit stops updating until you connect again."
      confirmLabel="Disconnect"
      confirmRole="destructive"
      onConfirm={() => undefined}
    />
  );
}

async function alertPanel() {
  const dialog = await portal().findByRole("alertdialog", { name: "Disconnect Instagram?" });
  await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"), { timeout: 3000 });
  const cancel = portal().getByRole("button", { name: "Cancel" });
  const panel = cancel.closest("[data-layout]") as HTMLElement | null;
  return { dialog, cancel, panel: panel ?? (dialog.firstElementChild as HTMLElement) };
}

export const AlertSheetEdge639: Story = {
  name: "AlertDialog sheet-on-mobile at 639: bottom edge, full width; Cancel secondary",
  ...at("edge639"),
  render: () => <SheetAlert />,
  play: async () => {
    const { cancel } = await alertPanel();
    expect(cancel).toHaveAttribute("data-role", "secondary");
    const surface = cancel.closest("[data-dialog-scroll]")!.parentElement!.getBoundingClientRect();
    expect(Math.round(surface.width)).toBe(window.innerWidth);
    expect(Math.round(surface.bottom)).toBe(window.innerHeight);
  },
};

export const AlertSheetEdge640: Story = {
  name: "AlertDialog sheet-on-mobile at 640: the centred panel; 44px buttons",
  ...at("edge640"),
  render: () => <SheetAlert />,
  play: async () => {
    const { cancel } = await alertPanel();
    const surface = cancel.closest("[data-dialog-scroll]")!.parentElement!.getBoundingClientRect();
    expect(surface.width).toBeLessThan(window.innerWidth);
    expect(surface.bottom).toBeLessThan(window.innerHeight);
    expect(Math.round(cancel.getBoundingClientRect().height)).toBe(44);
  },
};

export const DeprecatedPropsStillRender: Story = {
  name: "Deprecated footer and fullOnMobile still render (and map to the new frame)",
  ...at("phone390"),
  render: () => (
    <Dialog open onOpenChange={() => undefined}>
      <Dialog.Content
        title={TITLE}
        size="md"
        fullOnMobile
        footer={
          <>
            <Button role="secondary" size="sm">
              Cancel
            </Button>
            <Button role="primary" size="sm">
              Save
            </Button>
          </>
        }
      >
        <p>Old content, no Dialog.Body.</p>
      </Dialog.Content>
    </Dialog>
  ),
  play: async () => {
    const { panel, footer } = await settled();
    await waitFor(() => expect(fills(panel)).toBe(true));
    expect(footer).not.toBeNull();
    expect(within(footer!).getByRole("button", { name: "Save" })).toBeVisible();
    expect(portal().getByText("Old content, no Dialog.Body.").closest("[data-dialog-body]")).not.toBeNull();
  },
};

function InitialFocusFixture({ initialFocus, title = "Edit profile" }: { initialFocus?: DialogContentProps["initialFocus"]; title?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button role="secondary" onClick={() => setOpen(true)}>
        Edit
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Content size="lg" title={title} initialFocus={initialFocus}>
          <Dialog.Body>
            <Input label="Name" />
            <Input label="Bio" />
            <Input id="profile-website" label="Website" />
          </Dialog.Body>
          <Dialog.Footer cancel primary={{ label: "Save" }} />
        </Dialog.Content>
      </Dialog>
    </>
  );
}

export const InitialFocusFirstField: Story = {
  name: "initialFocus default (\"first-field\"): the first field takes focus",
  ...at("phone390"),
  render: () => <InitialFocusFixture />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Edit" }));
    const name = await portal().findByRole("textbox", { name: "Name" });
    await waitFor(() => expect(name).toHaveFocus());
    await settled("Edit profile");
  },
};

export const InitialFocusDialog: Story = {
  name: "initialFocus=\"dialog\" at 390: the title takes focus with no ring, no field focused; Tab starts from the top",
  ...at("phone390"),
  render: () => <InitialFocusFixture initialFocus="dialog" />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Edit" });
    // A pointer opens it.
    await userEvent.click(trigger);
    const dialog = await portal().findByRole("dialog", { name: "Edit profile" });
    const title = within(dialog).getByRole("heading", { name: "Edit profile" });
    await waitFor(() => expect(title).toHaveFocus());
    expect(title).toHaveAttribute("tabindex", "-1");
    await settled("Edit profile");
    // No field has focus (no phone keyboard), and the title draws no ring.
    expect(document.activeElement?.tagName).not.toBe("INPUT");
    const style = getComputedStyle(title);
    expect(style.outlineStyle === "none" || style.outlineWidth === "0px").toBe(true);
    // Every shadow layer (the ring utilities' empty layers) is 0px: nothing is drawn round the title.
    expect([...style.boxShadow.matchAll(/(-?[\d.]+)px/g)].every(([, px]) => Number(px) === 0)).toBe(true);
    // Tab starts from the top: the close, then the first field.
    await userEvent.tab();
    expect(within(dialog).getByRole("button", { name: "Close" })).toHaveFocus();
    await userEvent.tab();
    expect(within(dialog).getByRole("textbox", { name: "Name" })).toHaveFocus();
    // A key opens it the same way.
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(portal().queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    const again = await portal().findByRole("dialog", { name: "Edit profile" });
    await waitFor(() => expect(within(again).getByRole("heading", { name: "Edit profile" })).toHaveFocus());
    await settled("Edit profile");
  },
};

export const InitialFocusDialogNoTitle: Story = {
  name: "initialFocus=\"dialog\" with no title: the panel takes focus",
  ...at("phone390"),
  render: () => (
    <Dialog open onOpenChange={() => undefined}>
      <Dialog.Content aria-labelledby="profile-heading" showClose={false} initialFocus="dialog">
        <Dialog.Body>
          <h2 id="profile-heading">Profile</h2>
          <Input label="Name" />
        </Dialog.Body>
      </Dialog.Content>
    </Dialog>
  ),
  play: async () => {
    const dialog = await portal().findByRole("dialog", { name: "Profile" });
    const panel = dialog.querySelector<HTMLElement>("[data-dialog-initial-focus]")!;
    await waitFor(() => expect(panel).toHaveFocus());
    expect(panel).toHaveAttribute("tabindex", "-1");
    await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"), { timeout: 3000 });
  },
};

export const InitialFocusSelector: Story = {
  name: "initialFocus selector: the matching element takes focus",
  ...at("phone390"),
  render: () => <InitialFocusFixture initialFocus="#profile-website" />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Edit" }));
    const dialog = await portal().findByRole("dialog", { name: "Edit profile" });
    await waitFor(() => expect(within(dialog).getByRole("textbox", { name: "Website" })).toHaveFocus());
    await settled("Edit profile");
  },
};

/** The gap from the title's bottom to the top of the buttons. */
function titleToButtons(name: string, confirm: string) {
  const title = portal().getByRole("heading", { name }).getBoundingClientRect();
  const button = portal().getByRole("button", { name: confirm }).getBoundingClientRect();
  return Math.round(button.top - title.bottom);
}

export const AlertDialogNoBody: Story = {
  name: "AlertDialog with no description or children at 390: no body, the buttons 24px under the title",
  ...at("phone390"),
  render: () => (
    <>
      <AlertDialog
        open
        onOpenChange={() => undefined}
        title="Discard changes?"
        cancelLabel="Keep editing"
        confirmLabel="Discard"
        confirmRole="destructive"
        onConfirm={() => undefined}
      />
    </>
  ),
  play: async () => {
    const dialog = await portal().findByRole("alertdialog", { name: "Discard changes?" });
    await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"), { timeout: 3000 });
    expect(dialog.querySelector("[data-alert-dialog-body]")).toBeNull();
    // The card's section gap (16px) plus the footer's 8px top — not the 48px an empty body added.
    expect(titleToButtons("Discard changes?", "Discard")).toBe(24);
  },
};

export const AlertDialogWithDescription: Story = {
  name: "AlertDialog with a description keeps its body",
  ...at("phone390"),
  render: () => (
    <AlertDialog
      open
      onOpenChange={() => undefined}
      title="Disconnect Instagram?"
      description="Your kit stops updating until you connect again."
      confirmLabel="Disconnect"
      confirmRole="destructive"
      onConfirm={() => undefined}
    />
  ),
  play: async () => {
    const dialog = await portal().findByRole("alertdialog", { name: "Disconnect Instagram?" });
    await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"), { timeout: 3000 });
    expect(dialog.querySelector("[data-alert-dialog-body]")).not.toBeNull();
    await expect(dialog).toHaveAccessibleDescription("Your kit stops updating until you connect again.");
  },
};

function NoticeFooterFixture() {
  return (
    <Dialog open onOpenChange={() => undefined}>
      <Dialog.Content size="md" title="Rates">
        <Dialog.Body>
          {Array.from({ length: 12 }, (_, index) => (
            <Input key={index} label={`Rate ${index + 1}`} defaultValue="450" />
          ))}
        </Dialog.Body>
        <Dialog.Footer
          notice={<Notice tone="error">Couldn&apos;t save your rates. Try again.</Notice>}
          cancel
          primary={{ label: "Save" }}
        />
      </Dialog.Content>
    </Dialog>
  );
}

async function checkFooterNotice() {
  const { footer } = await settled("Rates");
  const notice = footer!.querySelector<HTMLElement>("[data-dialog-footer-notice]")!;
  expect(notice).not.toBeNull();
  expect(notice).toHaveTextContent("Couldn't save your rates. Try again.");
  const cancel = within(footer!).getByRole("button", { name: "Cancel" }).getBoundingClientRect();
  const save = within(footer!).getByRole("button", { name: "Save" }).getBoundingClientRect();
  const box = notice.getBoundingClientRect();
  const style = getComputedStyle(footer!);
  const inner = footer!.getBoundingClientRect();
  // Full width of the footer's content box, above the buttons with a 12px gap.
  expect(Math.round(box.width)).toBe(Math.round(inner.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)));
  expect(Math.round(cancel.top - box.bottom)).toBe(12);
  expect(Math.round(save.top)).toBe(Math.round(cancel.top));
  // The footer keeps its hairline (the body scrolls under it here) above the notice.
  await waitFor(() => expect(footer).toHaveAttribute("data-ruled"));
  expect(style.borderTopWidth).toBe("1px");
  expect(box.top).toBeGreaterThan(inner.top);
  // The notice reads before the buttons.
  expect(notice.compareDocumentPosition(within(footer!).getByRole("button", { name: "Cancel" })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
}

export const FooterNotice390: Story = {
  name: "Dialog.Footer notice at 390: a full-width row 12px above the buttons, under the hairline",
  ...at("phone390"),
  render: () => <NoticeFooterFixture />,
  play: checkFooterNotice,
};

export const FooterNotice1440: Story = {
  name: "Dialog.Footer notice at 1440: a full-width row 12px above the buttons, under the hairline",
  ...at("desktop1440"),
  render: () => <NoticeFooterFixture />,
  play: checkFooterNotice,
};

export const AlertDialogNotice: Story = {
  name: "AlertDialog: a notice sits above the description; the buttons stay in place",
  ...at("phone390"),
  render: () => (
    <AlertDialog
      open
      onOpenChange={() => undefined}
      title="Delete this version?"
      description="Monday's version goes for good."
      notice={
        <Notice tone="error" live>
          Couldn&apos;t delete the version. Try again.
        </Notice>
      }
      confirmLabel="Delete version"
      confirmRole="destructive"
      onConfirm={() => undefined}
    />
  ),
  play: async () => {
    const dialog = await portal().findByRole("alertdialog", { name: "Delete this version?" });
    await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"), { timeout: 3000 });
    const alert = within(dialog).getByRole("alert");
    const description = within(dialog).getByText("Monday's version goes for good.");
    expect(alert.getBoundingClientRect().bottom).toBeLessThanOrEqual(description.getBoundingClientRect().top);
    expect(dialog).toHaveAccessibleDescription("Monday's version goes for good.");
    expect(portal().getByRole("button", { name: "Cancel" })).toHaveFocus();
  },
};

export const AlertDialogButtonsAt200: Story = {
  name: "AlertDialog: at 200% text on a 390 phone the buttons wrap onto their own lines inside the panel",
  ...at("phone390"),
  render: () => (
    <AlertDialog
      open
      onOpenChange={() => undefined}
      title="Delete this version?"
      description="Monday's version goes for good."
      cancelLabel="Keep version"
      confirmLabel="Delete version"
      confirmRole="destructive"
      onConfirm={() => undefined}
    />
  ),
  play: async () => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    root.style.fontSize = "200%";
    try {
      const dialog = await portal().findByRole("alertdialog", { name: "Delete this version?" });
      await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"), { timeout: 3000 });
      const keep = portal().getByRole("button", { name: "Keep version" });
      const remove = portal().getByRole("button", { name: "Delete version" });
      const footer = keep.parentElement!.getBoundingClientRect();
      await waitFor(() => {
        for (const button of [keep, remove]) {
          const box = button.getBoundingClientRect();
          expect(box.left).toBeGreaterThanOrEqual(footer.left - 0.5);
          expect(box.right).toBeLessThanOrEqual(footer.right + 0.5);
          // The label fits inside its button.
          expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth + 1);
        }
        // One above the other.
        expect(remove.getBoundingClientRect().top).toBeGreaterThanOrEqual(keep.getBoundingClientRect().bottom);
      });
    } finally {
      root.style.fontSize = before;
    }
  },
};
