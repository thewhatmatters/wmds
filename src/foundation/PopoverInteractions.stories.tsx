import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { SharePopover } from "../components/organisms/Popover/Popover.stories";

const meta = {
  title: "Internal/Interactions/Popover",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function Specimen() {
  return (
    <div className="flex min-h-[480px] flex-col items-start gap-6">
      <SharePopover address="https://kit.example/maya" />
      <Button role="outline">Elsewhere</Button>
    </div>
  );
}


async function settle() {
  await new Promise((resolve) => setTimeout(resolve, 400));
}

async function open(canvas: ReturnType<typeof within>) {
  const trigger = canvas.getByRole("button", { name: "Share" });
  await userEvent.click(trigger);
  const dialog = await within(document.body).findByRole("dialog", { name: "Share your kit" });
  return { trigger, dialog };
}

export const KeyboardAndFocus: Story = {
  name: "Popover — opens from the keyboard, focus moves in and returns on Escape",
  render: () => <Specimen />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Share" });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const dialog = await within(document.body).findByRole("dialog", { name: "Share your kit" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(dialog).toHaveAccessibleDescription("Anyone with the link sees your live kit.");
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    // Non-modal: no aria-modal, the page is not inert.
    expect(dialog).not.toHaveAttribute("aria-modal", "true");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};

export const OutsidePressAndClose: Story = {
  name: "Popover — a press outside or Close dismisses it",
  render: () => <Specimen />,
  play: async ({ canvas }) => {
    const { trigger } = await open(canvas);
    await userEvent.click(canvas.getByRole("button", { name: "Elsewhere" }));
    await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());

    const second = await open(canvas);
    await userEvent.click(within(second.dialog).getByRole("button", { name: "Close" }));
    await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());
    expect(trigger).toHaveFocus();
  },
};

export const StaysInViewport: Story = {
  name: "Popover — anchored under its trigger, inside the viewport",
  render: () => <Specimen />,
  play: async ({ canvas }) => {
    const { trigger, dialog } = await open(canvas);
    await settle();
    const box = dialog.getBoundingClientRect();
    const anchor = trigger.getBoundingClientRect();
    expect(Math.round(box.top - anchor.bottom)).toBe(8);
    expect(box.left).toBeGreaterThanOrEqual(0);
    expect(box.right).toBeLessThanOrEqual(window.innerWidth);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

export const PhoneSheet: Story = {
  name: "Popover — phone=\"sheet\" is a bottom Sheet below 640px",
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => <Specimen />,
  play: async ({ canvas }) => {
    const { trigger, dialog } = await open(canvas);
    expect(dialog).toHaveAttribute("aria-modal", "true");
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    await settle();
    // Pinned to the bottom edge.
    expect(Math.round(dialog.getBoundingClientRect().bottom)).toBeGreaterThanOrEqual(window.innerHeight - 1);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const DarkOpen: Story = {
  name: "Popover — dark, open (axe)",
  globals: { theme: "dark" },
  render: () => <Specimen />,
  play: async ({ canvas }) => {
    await open(canvas);
    await settle();
  },
};
