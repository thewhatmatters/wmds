import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Chip } from "../components/molecules/Chip/Chip";
import { clusterHeightPx } from "../lib/clusterScale";

/** Chip at phone width: a long label wraps inside the pill, never past the row. Run via `npm run test:interactions`. */
const meta = {
  title: "Internal/Interactions/Chip wrap",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const longResult = "2.6K views per frame · 140 code redemptions · 18% saved the post";

export const LongLabelWrapsInRow: Story = {
  name: "a long chip label wraps inside a 343px row instead of overflowing it",
  render: () => (
    <div data-testid="row" className="flex w-[343px] flex-wrap items-center gap-2">
      <span>Barton Bean Roasters</span>
      <Chip readOnly size="sm">
        {longResult}
      </Chip>
      <Chip selected>Weeknight cooking under twenty dollars for two people</Chip>
      <Chip onRemove={() => undefined}>Austin, San Antonio, Houston and Round Rock</Chip>
      <Chip readOnly size="sm">
        Short
      </Chip>
    </div>
  ),
  play: async ({ canvas }) => {
    const row = canvas.getByTestId("row");
    const rowBox = row.getBoundingClientRect();
    // Nothing scrolls sideways.
    expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth);
    const chips = [
      canvas.getByText(longResult),
      canvas.getByRole("button", { name: /Weeknight cooking/ }),
      canvas.getByText(/Austin, San Antonio/).closest("[data-pattern]")!,
    ];
    for (const chip of chips) {
      const box = chip.getBoundingClientRect();
      expect(box.right).toBeLessThanOrEqual(rowBox.right + 0.5);
      expect(box.left).toBeGreaterThanOrEqual(rowBox.left - 0.5);
    }
    // The long label took more than one line.
    expect(canvas.getByText(longResult).getBoundingClientRect().height).toBeGreaterThan(clusterHeightPx.sm);
    // A short chip keeps its one-line cluster height.
    expect(canvas.getByText("Short").getBoundingClientRect().height).toBe(clusterHeightPx.sm);
  },
};
