import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn, userEvent, waitFor } from "storybook/test";
import { Slider } from "./Slider";

/** Browser interaction tests for Slider — run via `npm run test:interactions`, and in WebKit with `npm run check:video-webkit`. */
const meta = {
  title: "Internal/Interactions/Slider",
  component: Slider,
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
  args: { "aria-label": "Volume", defaultValue: 50, onValueChange: fn(), onValueCommit: fn() },
  decorators: [
    (Story) => (
      <div style={{ width: 312 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

const box = (element: Element) => element.getBoundingClientRect();
const part = (root: HTMLElement, name: string) => root.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
const control = (root: HTMLElement) => part(root, "track").parentElement!.parentElement!;

/** A pointer on the track, `at` 0 to 1 of the thumb's travel. */
function pointer(root: HTMLElement, type: "pointerDown" | "pointerMove" | "pointerUp" | "pointerCancel", at: number) {
  const area = box(control(root));
  const target = type === "pointerDown" || type === "pointerCancel" ? control(root) : document;
  fireEvent[type](target, {
    clientX: area.left + 6 + (area.width - 12) * at,
    clientY: area.top + area.height / 2,
    button: 0,
    buttons: type === "pointerUp" || type === "pointerCancel" ? 0 : 1,
    pointerType: "mouse",
  });
}

export const Keyboard: Story = {
  name: "keys move it and each one is final",
  args: { keyStep: 5, step: 0.5, valueText: (value: number) => `${value} percent` },
  play: async ({ canvas, args }) => {
    const slider = canvas.getByRole("slider", { name: "Volume" });
    slider.focus();
    const press = async (key: string, value: number) => {
      await userEvent.keyboard(key);
      await waitFor(() => expect(slider).toHaveAttribute("aria-valuenow", String(value)));
      expect(args.onValueCommit).toHaveBeenLastCalledWith(value);
    };
    await press("{ArrowRight}", 55);
    await press("{ArrowUp}", 60);
    await press("{ArrowLeft}", 55);
    await press("{ArrowDown}", 50);
    await press("{PageUp}", 100);
    await press("{PageDown}", 50);
    await press("{Home}", 0);
    await press("{End}", 100);
    expect(slider).toHaveAttribute("aria-valuetext", "100 percent");
    expect(args.onValueCommit).toHaveBeenCalledTimes(8);
    expect(args.onValueChange).toHaveBeenCalledTimes(8);
  },
};

export const DragThenRelease: Story = {
  name: "a drag tells every change and the last one once at the end",
  play: async ({ canvas, canvasElement, args }) => {
    const slider = canvas.getByRole("slider", { name: "Volume" });
    pointer(canvasElement, "pointerDown", 0.2);
    await waitFor(() => expect(slider).toHaveAttribute("aria-valuenow", "20"));
    pointer(canvasElement, "pointerMove", 0.4);
    pointer(canvasElement, "pointerMove", 0.7);
    await waitFor(() => expect(slider).toHaveAttribute("aria-valuenow", "70"));
    expect(args.onValueChange).toHaveBeenCalledTimes(3);
    expect(args.onValueCommit).not.toHaveBeenCalled();
    pointer(canvasElement, "pointerUp", 0.7);
    await waitFor(() => expect(args.onValueCommit).toHaveBeenCalledTimes(1));
    expect(args.onValueCommit).toHaveBeenCalledWith(70);
    pointer(canvasElement, "pointerMove", 0.1);
    expect(slider).toHaveAttribute("aria-valuenow", "70");
  },
};

export const CancelledDrag: Story = {
  name: "a drag the system takes away still ends",
  play: async ({ canvas, canvasElement, args }) => {
    pointer(canvasElement, "pointerDown", 0.2);
    pointer(canvasElement, "pointerMove", 0.6);
    pointer(canvasElement, "pointerCancel", 0.6);
    await waitFor(() => expect(args.onValueCommit).toHaveBeenCalledTimes(1));
    expect(args.onValueCommit).toHaveBeenCalledWith(60);
    expect(canvas.getByRole("slider")).toHaveAttribute("aria-valuenow", "60");
  },
};

export const RightToLeft: Story = {
  name: "right to left: marks, arrows and presses turn around",
  decorators: [
    (Story) => (
      <div dir="rtl">
        <Story />
      </div>
    ),
  ],
  args: { defaultValue: 0 },
  play: async ({ canvas, canvasElement }) => {
    const slider = canvas.getByRole("slider");
    const track = box(part(canvasElement, "track"));
    expect(Math.abs(box(part(canvasElement, "thumb")).right - track.right)).toBeLessThan(1);
    slider.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(slider).toHaveAttribute("aria-valuenow", "1"));
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(slider).toHaveAttribute("aria-valuenow", "0"));
    pointer(canvasElement, "pointerDown", 0.25);
    pointer(canvasElement, "pointerUp", 0.25);
    await waitFor(() => expect(slider).toHaveAttribute("aria-valuenow", "75"));
    expect(Math.abs(box(part(canvasElement, "fill")).right - track.right)).toBeLessThan(1);
  },
};

export const EndsAndTarget: Story = {
  name: "the thumb stops on the track's ends, and 44px of height takes a press",
  args: { defaultValue: 0 },
  play: async ({ canvas, canvasElement }) => {
    const slider = canvas.getByRole("slider");
    const track = box(part(canvasElement, "track"));
    expect(track.height).toBe(4);
    expect(Math.abs(box(part(canvasElement, "thumb")).left - track.left)).toBeLessThan(1);
    expect(Math.abs(box(part(canvasElement, "thumb")).top + 6 - (track.top + 2))).toBeLessThan(1);
    slider.focus();
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(Math.abs(box(part(canvasElement, "thumb")).right - track.right)).toBeLessThan(1));
    expect(box(control(canvasElement)).height).toBe(44);
    for (const y of [-21, 21]) {
      const hit = document.elementFromPoint(track.left + 100, track.top + 2 + y);
      expect(control(canvasElement).contains(hit)).toBe(true);
    }
  },
};

export const Disabled: Story = {
  name: "disabled takes no input and is no tab stop",
  args: { disabled: true },
  play: async ({ canvas, canvasElement, args }) => {
    expect(canvas.getByRole("slider")).toBeDisabled();
    pointer(canvasElement, "pointerDown", 0.9);
    pointer(canvasElement, "pointerUp", 0.9);
    await userEvent.tab();
    expect(canvas.getByRole("slider")).not.toHaveFocus();
    expect(args.onValueChange).not.toHaveBeenCalled();
  },
};
