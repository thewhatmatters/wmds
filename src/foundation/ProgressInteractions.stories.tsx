import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Progress } from "../components/molecules/Progress/Progress";

/** **Progress**'s label row and buttons in a narrow place. Run via `npm run test:interactions`. */
const meta = {
  title: "Internal/Interactions/Progress",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** `rows`: 1 beside each other, 2 under each other. Both stay in the bar's width, at its end, 0.5rem apart. */
const buttons = ({ width, text, rows, retryLabel = "Try again" }: { width: number; text: string; rows: 1 | 2; retryLabel?: string }): Story => ({
  render: () => (
    <div style={{ width }}>
      <Progress label="Uploading" value={7} max={12} unit="files" status="error" message="The connection dropped." onRetry={() => {}} onCancel={() => {}} retryLabel={retryLabel} />
    </div>
  ),
  play: async ({ canvas }) => {
    const root = document.documentElement;
    root.style.fontSize = text;
    try {
      await waitFor(() => {
        const bar = canvas.getByRole("progressbar").getBoundingClientRect();
        const retryButton = canvas.getByRole("button", { name: retryLabel });
        const retry = retryButton.getBoundingClientRect();
        const cancel = canvas.getByRole("button", { name: "Cancel" }).getBoundingClientRect();
        const gap = parseFloat(getComputedStyle(root).fontSize) / 2;
        for (const box of [retry, cancel]) {
          expect(box.left).toBeGreaterThanOrEqual(bar.left - 0.5);
          expect(box.right).toBeLessThanOrEqual(bar.right + 0.5);
        }
        expect(retryButton.scrollWidth).toBeLessThanOrEqual(retryButton.clientWidth);
        expect(cancel.right).toBeCloseTo(bar.right, 0);
        if (rows === 1) {
          expect(cancel.top).toBeCloseTo(retry.top, 0);
          expect(cancel.left - retry.right).toBeCloseTo(gap, 0);
        } else {
          expect(retry.right).toBeCloseTo(bar.right, 0);
          expect(cancel.top - retry.bottom).toBeCloseTo(gap, 0);
        }
      });
    } finally {
      root.style.fontSize = "";
    }
  },
});

export const Beside: Story = { name: "normal text: the buttons are beside each other", ...buttons({ width: 256, text: "100%", rows: 1 }) };
export const Under: Story = { name: "200% text: the buttons that don't fit go under each other", ...buttons({ width: 224, text: "200%", rows: 2 }) };
export const LongLabel: Story = {
  name: "200% text: a label longer than the row wraps",
  ...buttons({ width: 224, text: "200%", rows: 2, retryLabel: "Try the upload again" }),
};

/** The label is whole, inside the bar's width, and the count beside it (`rows` 1) or under it at the start (2). */
const labelRow = ({ width, text, rows, label }: { width: number; text: string; rows: 1 | 2; label: string }): Story => ({
  render: () => (
    <div style={{ width }}>
      <Progress label={label} value={7} max={12} unit="files" onCancel={() => {}} />
    </div>
  ),
  play: async ({ canvas }) => {
    const root = document.documentElement;
    root.style.fontSize = text;
    try {
      await waitFor(() => {
        const bar = canvas.getByRole("progressbar").getBoundingClientRect();
        const name = canvas.getByText(label);
        const count = canvas.getByText("7 of 12 files", { selector: "[aria-hidden]" }).getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(name);
        const words = range.getBoundingClientRect();
        expect(name.scrollWidth).toBeLessThanOrEqual(name.clientWidth);
        expect(words.right).toBeLessThanOrEqual(bar.right + 0.5);
        expect(count.right).toBeLessThanOrEqual(bar.right + 0.5);
        if (rows === 1) {
          expect(count.top).toBeLessThan(words.bottom);
          expect(count.right).toBeCloseTo(bar.right, 0);
        } else {
          expect(count.top).toBeGreaterThanOrEqual(words.bottom - 1);
          expect(count.left).toBeCloseTo(bar.left, 0);
        }
      });
    } finally {
      root.style.fontSize = "";
    }
  },
});

export const LabelBeside: Story = { name: "normal text: the count is beside the label", ...labelRow({ width: 224, text: "100%", rows: 1, label: "Uploading photos" }) };
export const LabelFitsLarge: Story = { name: "200% text: a short label keeps the count beside it", ...labelRow({ width: 294, text: "200%", rows: 1, label: "Photo" }) };
export const CountUnder: Story = { name: "200% text: the count goes under a label it doesn't fit beside", ...labelRow({ width: 224, text: "200%", rows: 2, label: "Uploading photos" }) };
export const LongWordInLabel: Story = {
  name: "200% text: a long word in the label breaks inside the row",
  ...labelRow({ width: 224, text: "200%", rows: 2, label: "Uploading holiday-campaign-final.mov" }),
};
export const LongFileName: Story = {
  name: "normal text: a long file name is whole, with the count under it",
  ...labelRow({ width: 272, text: "100%", rows: 2, label: "Uploading holiday-campaign-final-cut-v12-2026.mov" }),
};

/** A parent sized by its content is as wide as the label, the gap and the count on one line. */
export const WidthFromTheLabel: Story = {
  name: "in a parent sized by its content the label gives the width",
  render: () => (
    <div className="w-max" data-testid="parent">
      <Progress label="Uploading holiday-campaign-final.mov" value={7} max={12} unit="files" cancellable={false} />
    </div>
  ),
  play: async ({ canvas }) => {
    await document.fonts.ready;
    await waitFor(() => {
      const label = canvas.getByText("Uploading holiday-campaign-final.mov").getBoundingClientRect();
      const count = canvas.getByText("7 of 12 files", { selector: "[aria-hidden]" }).getBoundingClientRect();
      expect(label.height).toBeLessThan(count.height * 1.5);
      expect(count.top).toBeLessThan(label.bottom);
      expect(count.left - label.right).toBeCloseTo(12, 0);
      expect(canvas.getByTestId("parent").getBoundingClientRect().width).toBeCloseTo(label.width + 12 + count.width, 0);
    });
  },
};
