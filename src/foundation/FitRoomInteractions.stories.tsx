import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, waitFor } from "storybook/test";
import { SegmentedControl } from "../components/molecules/SegmentedControl/SegmentedControl";

/**
 * A control as wide as its words, in a box as wide as the control, hears about more room from further out. (The account
 * button of **MoreMenu** does too: Internal/Interactions/MoreMenu groups.) Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Fit follows the room",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function Periods() {
  const [value, setValue] = useState("week");
  return (
    <div data-testid="page" style={{ width: "24rem" }}>
      <div className="flex">
        <div className="min-w-0">
          <SegmentedControl aria-label="Period" layout="hug" value={value} onValueChange={setValue}>
            <SegmentedControl.Item value="week">Last week</SegmentedControl.Item>
            <SegmentedControl.Item value="month">Last month</SegmentedControl.Item>
            <SegmentedControl.Item value="year">Last year</SegmentedControl.Item>
          </SegmentedControl>
        </div>
      </div>
    </div>
  );
}

export const SegmentsUnstack: Story = {
  name: "SegmentedControl hug: one option per row in a narrow box, side by side again when the box gets wider",
  render: () => <Periods />,
  play: async ({ canvas }) => {
    const page = canvas.getByTestId("page");
    const track = canvas.getByRole("radiogroup", { name: "Period" });
    const oneRow = () => new Set(canvas.getAllByRole("radio").map((radio) => Math.round(radio.getBoundingClientRect().top))).size === 1;
    await waitFor(() => expect(oneRow()).toBe(true));
    page.style.width = "7rem";
    await waitFor(() => expect(track).toHaveAttribute("data-fit", "stacked"));
    expect(oneRow()).toBe(false);
    // The measurements of that change are over before the next.
    for (let frame = 0; frame < 4; frame += 1) await new Promise((resolve) => requestAnimationFrame(resolve));
    page.style.width = "24rem";
    await waitFor(() => expect(oneRow()).toBe(true));
    expect(track).not.toHaveAttribute("data-fit");
  },
};
