import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Input } from "../components/atoms/Input/Input";
import { Tooltip } from "../components/atoms/Tooltip/Tooltip";
import { Dialog } from "../components/organisms/Dialog/Dialog";
import { Popover } from "../components/organisms/Popover/Popover";
import { Sheet } from "../components/organisms/Sheet/Sheet";

/**
 * Dialog.Footer keeps Cancel and Save equal on phones while Save shows a disabled reason, and a Tooltip
 * (or any floating layer) opened inside a Dialog, a Sheet or a Popover's phone sheet draws above it. Run via
 * `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Footer and tooltip layers",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "centered" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const viewports = {
  phone390: { name: "Phone 390", styles: { width: "390px", height: "844px" }, type: "mobile" as const },
};

const at390 = {
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: viewports } },
};

const portal = () => within(document.body);

async function settle() {
  await new Promise((resolve) => setTimeout(resolve, 450));
}

function RenameFixture({ size }: { size: "sm" | "md" }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("Winter menu");
  const changed = draft !== "Winter menu";
  return (
    <>
      <Button role="secondary" onClick={() => setOpen(true)}>
        Rename
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Content size={size} title="Rename pitch">
          <Dialog.Body>
            <Input label="Pitch name" value={draft} onChange={(event) => setDraft(event.target.value)} />
          </Dialog.Body>
          <Dialog.Footer
            cancel
            primary={{ label: "Save", disabled: !changed, disabledReason: "Change the name to save." }}
          />
        </Dialog.Content>
      </Dialog>
    </>
  );
}

/** Cancel and the primary's slot in the footer row (the tooltip wrapper while Save is disabled). */
function footerSlots() {
  const cancel = portal().getByRole("button", { name: "Cancel" });
  const save = portal().getByRole("button", { name: "Save" });
  const saveSlot = save.closest<HTMLElement>("[data-dialog-primary-wrap]") ?? save;
  return { cancel, save, saveSlot };
}

function widths() {
  const { cancel, save, saveSlot } = footerSlots();
  return {
    cancel: cancel.getBoundingClientRect().width,
    slot: saveSlot.getBoundingClientRect().width,
    save: save.getBoundingClientRect().width,
  };
}

async function checkFooter(canvas: ReturnType<typeof within>) {
  await userEvent.click(canvas.getByRole("button", { name: "Rename" }));
  await portal().findByRole("dialog", { name: "Rename pitch" });
  await settle();
  // At its full size: the dialog scales in, and on a busy machine that outlasts a fixed wait.
  await waitFor(() => expect(footerSlots().save.getBoundingClientRect().height).toBeCloseTo(footerSlots().save.offsetHeight, 1), { timeout: 4000 });

  // Disabled Save with a reason: the two share the row equally, and Save fills its slot.
  const disabled = widths();
  expect(footerSlots().save).toHaveAttribute("aria-disabled", "true");
  expect(Math.abs(disabled.cancel - disabled.slot)).toBeLessThanOrEqual(1);
  expect(Math.abs(disabled.save - disabled.slot)).toBeLessThanOrEqual(1);
  expect(Math.round(footerSlots().save.getBoundingClientRect().height)).toBe(44);

  // Enabled Save: the same widths as before.
  await userEvent.type(portal().getByLabelText("Pitch name"), "!");
  await waitFor(() => expect(footerSlots().save).not.toHaveAttribute("aria-disabled"));
  const enabled = widths();
  expect(Math.abs(enabled.cancel - enabled.save)).toBeLessThanOrEqual(1);
  expect(Math.abs(enabled.cancel - disabled.cancel)).toBeLessThanOrEqual(1);
}

export const FooterEqualAt390Md: Story = {
  name: "Footer at 390, md: Cancel and a disabled Save (with its reason) are equal, the same as once Save is enabled",
  ...at390,
  render: () => <RenameFixture size="md" />,
  play: async ({ canvas }) => checkFooter(canvas),
};

export const FooterEqualAt390Sm: Story = {
  name: "Footer at 390, sm: Cancel and a disabled Save are equal",
  ...at390,
  render: () => <RenameFixture size="sm" />,
  play: async ({ canvas }) => checkFooter(canvas),
};

function ReasonTooltip() {
  return (
    <Tooltip.Provider>
      <Tooltip openOnTap>
        <Tooltip.Trigger render={<Button role="secondary">Why is it off?</Button>} />
        <Tooltip.Content>Add a date to send the request.</Tooltip.Content>
      </Tooltip>
    </Tooltip.Provider>
  );
}

/** The tooltip is the topmost thing painted at its own centre — not under the sheet or dialog. */
async function expectTooltipOnTop() {
  const tooltip = await portal().findByRole("tooltip");
  await waitFor(() => expect(tooltip).toBeVisible());
  await settle();
  const rect = tooltip.getBoundingClientRect();
  expect(rect.height).toBeGreaterThan(0);
  // The popup takes no presses (pointer-events: none), which elementFromPoint skips; let it take them
  // for the probe so the hit test reports what is painted on top.
  const restore = [tooltip, tooltip.parentElement!].map((element) => {
    const before = element.style.pointerEvents;
    element.style.pointerEvents = "auto";
    return () => (element.style.pointerEvents = before);
  });
  const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
  // The arrow's point, outside the popup over the trigger's focus ring: the tooltip wins there too.
  const arrow = tooltip.querySelector<HTMLElement>("[data-side]");
  const arrowRect = arrow?.getBoundingClientRect();
  const tipHit =
    arrowRect != null ? document.elementFromPoint(arrowRect.left + arrowRect.width / 2, arrowRect.bottom - 1.5) : null;
  restore.forEach((undo) => undo());
  expect(hit != null && tooltip.contains(hit)).toBe(true);
  const trigger = document.querySelector<HTMLElement>(`[aria-describedby~="${tooltip.id}"]`);
  if (trigger != null) {
    // The trigger keeps its focus ring while the tooltip is open.
    expect(document.activeElement).toBe(trigger);
    expect(trigger.matches(":focus-visible")).toBe(true);
    expect(rect.bottom).toBeLessThanOrEqual(trigger.getBoundingClientRect().top);
  }
  expect(arrow).not.toBeNull();
  if (arrow != null && arrowRect != null) {
    expect(arrow.dataset.side).toBe("top");
    // On the edge facing the trigger, half outside the popup…
    expect(arrowRect.top + arrowRect.height / 2).toBeCloseTo(rect.bottom, 0);
    expect(tipHit != null && tooltip.contains(tipHit)).toBe(true);
    // …and never over the label: the arrow sits behind the popup, so only its point outside the popup's edge shows.
    const shownTop = Math.max(arrowRect.top, rect.bottom);
    const textNodes = [...tooltip.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE);
    for (const node of textNodes) {
      const textRange = document.createRange();
      textRange.selectNodeContents(node);
      for (const line of textRange.getClientRects()) {
        const overlaps =
          line.left < arrowRect.right && line.right > arrowRect.left && line.top < arrowRect.bottom && line.bottom > shownTop;
        expect(overlaps).toBe(false);
      }
    }
    expect(textNodes.length).toBeGreaterThan(0);
  }
}

async function openReason(container: HTMLElement) {
  const trigger = within(container).getByRole("button", { name: "Why is it off?" });
  trigger.focus();
  await userEvent.click(trigger);
  return trigger;
}

function PopoverSheetFixture() {
  return (
    <Popover phone="sheet">
      <Popover.Trigger render={<Button role="secondary">Share</Button>} />
      <Popover.Content title="Share your kit">
        <ReasonTooltip />
      </Popover.Content>
    </Popover>
  );
}

export const TooltipOverPopoverSheet: Story = {
  name: "Tooltip inside a Popover's phone sheet at 390 draws above the sheet",
  ...at390,
  render: () => <PopoverSheetFixture />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Share" }));
    const sheet = await portal().findByRole("dialog", { name: "Share your kit" });
    expect(sheet).toHaveAttribute("aria-modal", "true");
    await settle();
    await openReason(sheet);
    await expectTooltipOnTop();
    // In the sheet's focus trap.
    expect(sheet.contains(portal().getByRole("tooltip"))).toBe(true);
  },
};

function OverlayFixture({ kind }: { kind: "sheet" | "dialog" }) {
  const [open, setOpen] = useState(false);
  const body: ReactNode = <ReasonTooltip />;
  return (
    <>
      <Button role="secondary" onClick={() => setOpen(true)}>
        Open
      </Button>
      {kind === "sheet" ? (
        <Sheet open={open} onOpenChange={setOpen}>
          <Sheet.Content side="bottom" title="Request">
            {body}
          </Sheet.Content>
        </Sheet>
      ) : (
        <Dialog open={open} onOpenChange={setOpen}>
          <Dialog.Content size="md" title="Request">
            <Dialog.Body>{body}</Dialog.Body>
          </Dialog.Content>
        </Dialog>
      )}
    </>
  );
}

export const TooltipOverSheet: Story = {
  name: "Tooltip inside a bottom Sheet at 390 draws above the sheet",
  ...at390,
  render: () => <OverlayFixture kind="sheet" />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open" }));
    const sheet = await portal().findByRole("dialog", { name: "Request" });
    await settle();
    await openReason(sheet);
    await expectTooltipOnTop();
  },
};

export const TooltipOverDialog: Story = {
  name: "Tooltip inside a Dialog at 390 draws above the dialog",
  ...at390,
  render: () => <OverlayFixture kind="dialog" />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open" }));
    const dialog = await portal().findByRole("dialog", { name: "Request" });
    await settle();
    await openReason(dialog);
    await expectTooltipOnTop();
  },
};
