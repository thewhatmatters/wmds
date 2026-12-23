import { useLayoutEffect, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Combobox } from "../components/molecules/Combobox/Combobox";
import { Notice } from "../components/molecules/Notice/Notice";
import { AlertDialog } from "../components/organisms/Dialog/AlertDialog";
import { Popover } from "../components/organisms/Popover/Popover";

/**
 * A word longer than its line wraps inside its box: the Combobox empty and Suggest lines, an AlertDialog notice at
 * 320px with 200% text, a small Popover's title at 200% text. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Long words",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const viewports = {
  phone320: { name: "Phone 320", styles: { width: "320px", height: "640px" }, type: "mobile" as const },
  phone390: { name: "Phone 390", styles: { width: "390px", height: "780px" }, type: "mobile" as const },
};

/** The colour check runs after the play: wait until the overlay's fade-in is over. */
async function waitForOpaque(element: Element) {
  await waitFor(
    () => {
      for (let node: Element | null = element; node != null; node = node.parentElement) {
        expect(getComputedStyle(node).opacity).toBe("1");
      }
    },
    { timeout: 3000 },
  );
}


const longWord = "Supercalifragilisticexpialidocious";

function RootFont32({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    root.style.fontSize = "32px";
    return () => {
      root.style.fontSize = before;
    };
  }, []);
  return <>{children}</>;
}

/** Every text box inside `box` ends inside it (no text runs past its edge). */
async function expectTextInside(box: Element, textHost: Element) {
  const outer = box.getBoundingClientRect();
  const range = document.createRange();
  range.selectNodeContents(textHost);
  for (const rect of range.getClientRects()) {
    await expect(rect.right).toBeLessThanOrEqual(outer.right + 0.5);
    await expect(rect.left).toBeGreaterThanOrEqual(outer.left - 0.5);
  }
}

export const ComboboxLongWord: Story = {
  name: "Combobox at 390: a 34-letter word wraps in the empty line and the Suggest row",
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => (
    <Combobox
      label="Tags"
      options={[
        { value: "food", label: "Food" },
        { value: "suggest", label: `Suggest “${longWord}”`, action: true },
      ]}
      emptyText={`No tag matches “${longWord}”`}
    />
  ),
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole("combobox", { name: "Tags" });
    await userEvent.type(field, longWord);
    const body = within(document.body);
    const line = await body.findByText(`No tag matches “${longWord}”`, { selector: "p" });
    const panel = line.closest("[data-dropdown-panel]") ?? (line.parentElement?.parentElement as Element);
    await expectTextInside(panel, line);
    const suggest = body.getByText(`Suggest “${longWord}”`);
    await expectTextInside(panel, suggest);
  },
};

export const AlertDialogNoticeAt200: Story = {
  name: "AlertDialog at 320 and a 32px root: the error's words stay inside the red box",
  globals: { viewport: { value: "phone320", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => (
    <RootFont32>
      <AlertDialog
        open
        onOpenChange={() => undefined}
        title="Delete pitch?"
        description="This removes it for everyone."
        notice={
          <Notice tone="error" live>
            Couldn&apos;t delete. Check your connection and try again.
          </Notice>
        }
        confirmLabel="Delete"
        confirmRole="destructive"
        onConfirm={() => undefined}
      />
    </RootFont32>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole("alertdialog");
    await waitForOpaque(dialog);
    const notice = dialog.querySelector("[data-alert-dialog-notice] > *") as HTMLElement;
    await waitFor(() => expect(notice).not.toBeNull());
    for (const text of notice.querySelectorAll("p, span, div")) await expectTextInside(notice, text);
    // Readable: every ordinary word stays on one line (it broke into one or two letters a line).
    const copy = [...notice.querySelectorAll("*")].flatMap((element) => [...element.childNodes]).filter((node) => node.nodeType === Node.TEXT_NODE);
    for (const node of copy) {
      for (const word of (node.textContent ?? "").matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(node, word.index);
        range.setEnd(node, word.index + word[0].length);
        const lines = new Set([...range.getClientRects()].filter((box) => box.width > 1).map((box) => Math.round(box.top)));
        expect(lines.size, word[0]).toBeLessThanOrEqual(1);
      }
    }
  },
};

export const PopoverTitleAt200: Story = {
  name: "Popover sm at a 32px root: a long word in the title breaks before the close",
  render: () => (
    <RootFont32>
      <Popover defaultOpen>
        <Popover.Trigger render={<Button role="secondary">Open</Button>} />
        <Popover.Content size="sm" title={`Share ${longWord}`}>
          Anyone with the link can view it.
        </Popover.Content>
      </Popover>
    </RootFont32>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole("dialog");
    const title = within(dialog).getByRole("heading");
    const close = within(dialog).getByRole("button", { name: "Close" });
    await waitFor(() => {
      const range = document.createRange();
      range.selectNodeContents(title);
      const closeLeft = close.getBoundingClientRect().left;
      for (const rect of range.getClientRects()) expect(rect.right).toBeLessThanOrEqual(closeLeft + 0.5);
    });
  },
};
