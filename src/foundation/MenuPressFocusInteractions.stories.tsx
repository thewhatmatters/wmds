import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { Select, type SelectOption } from "../components/molecules/Select/Select";
import { Dialog } from "../components/organisms/Dialog/Dialog";
import { MoreMenu } from "../components/organisms/MoreMenu/MoreMenu";
import { Sheet } from "../components/organisms/Sheet/Sheet";

/**
 * Safari doesn't focus a button on a mouse press. A menu opened that way must still take Escape and the arrows: the
 * trigger (or the first row) takes focus as the menu opens, so Escape closes the menu and not a Dialog or Sheet
 * around it. `fireEvent.click` presses without moving focus, as Safari does. The same path is checked in real WebKit
 * by `npm run check:menus-webkit`. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Menu opened by a press",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const sizes: SelectOption[] = [
  { value: "s", label: "Small" },
  { value: "m", label: "Medium" },
  { value: "l", label: "Large" },
];

const body = within(document.body);

/** The overlay's enter fade is over, so the accessibility check after the play reads its real colours. */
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

async function pressWithoutFocus(trigger: HTMLElement) {
  (document.activeElement as HTMLElement | null)?.blur();
  fireEvent.pointerDown(trigger);
  fireEvent.mouseDown(trigger);
  fireEvent.pointerUp(trigger);
  fireEvent.mouseUp(trigger);
  fireEvent.click(trigger);
}

export const SelectInDialog: Story = {
  name: "Select in a Dialog: a press without focus, then Escape closes the list and keeps the dialog",
  render: function SelectInDialogRender() {
    const [open, setOpen] = useState(true);
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Content size="sm" title="Edit order" initialFocus="dialog">
          <Dialog.Body>
            <Select label="Size" options={sizes} defaultValue="m" />
          </Dialog.Body>
          <Dialog.Footer cancel primary={{ label: "Save" }} />
        </Dialog.Content>
      </Dialog>
    );
  },
  play: async () => {
    const dialog = await body.findByRole("dialog", { name: "Edit order" });
    await waitForOpaque(dialog);
    const trigger = within(dialog).getByRole("combobox", { name: "Size" });
    await pressWithoutFocus(trigger);
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "true"));
    await expect(document.activeElement).toBe(trigger);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
    await expect(body.getByRole("dialog", { name: "Edit order" })).toBeInTheDocument();
    await expect(document.activeElement).toBe(trigger);
  },
};

export const SelectInSheet: Story = {
  name: "Select in a Sheet: a press without focus, then Escape closes the list and keeps the sheet",
  render: function SelectInSheetRender() {
    const [open, setOpen] = useState(true);
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <Sheet.Content title="Filters" side="end">
          <Select label="Size" options={sizes} defaultValue="m" />
        </Sheet.Content>
      </Sheet>
    );
  },
  play: async () => {
    const sheet = await body.findByRole("dialog", { name: "Filters" });
    await waitForOpaque(sheet);
    const trigger = within(sheet).getByRole("combobox", { name: "Size" });
    await pressWithoutFocus(trigger);
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "true"));
    await expect(document.activeElement).toBe(trigger);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
    await expect(body.getByRole("dialog", { name: "Filters" })).toBeInTheDocument();
  },
};

export const SelectOnPage: Story = {
  name: "Select on a page: a press without focus, then the arrows move and Escape closes",
  render: () => <Select label="Size" options={sizes} defaultValue="s" />,
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole("combobox", { name: "Size" });
    await pressWithoutFocus(trigger);
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "true"));
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(trigger.getAttribute("aria-activedescendant")).toMatch(/row-1$/));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
  },
};

export const MoreMenuInDialog: Story = {
  name: "MoreMenu in a Dialog: a press without focus puts focus on the first row; Escape keeps the dialog",
  render: function MoreMenuInDialogRender() {
    const [open, setOpen] = useState(true);
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Content size="sm" title="Post" initialFocus="dialog">
          <Dialog.Body>
            <MoreMenu
              aria-label="Post actions"
              items={[
                { id: "edit", label: "Edit" },
                { id: "copy", label: "Copy link" },
              ]}
            />
          </Dialog.Body>
        </Dialog.Content>
      </Dialog>
    );
  },
  play: async () => {
    const dialog = await body.findByRole("dialog", { name: "Post" });
    await waitForOpaque(dialog);
    const trigger = within(dialog).getByRole("button", { name: "Post actions" });
    await pressWithoutFocus(trigger);
    await waitFor(() => expect(body.getByRole("menuitem", { name: "Edit" })).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
    await expect(body.getByRole("dialog", { name: "Post" })).toBeInTheDocument();
    await expect(document.activeElement).toBe(trigger);
  },
};
