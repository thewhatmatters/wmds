import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { SegmentedControl } from "../components/molecules/SegmentedControl/SegmentedControl";

/**
 * SegmentedControl keyboard focus: the ring is a layer stacked above the selected segment's raised
 * thumb (an inset ring on the button sat under it). Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/SegmentedControl focus",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function ringLayer(segment: HTMLElement) {
  return getComputedStyle(segment, "::before");
}

/** z-index of everything else painted inside the segment (the thumb, the label). */
function highestChildZ(segment: HTMLElement) {
  return Math.max(
    0,
    ...Array.from(segment.children).map((child) => Number.parseInt(getComputedStyle(child).zIndex, 10) || 0),
  );
}

function expectVisibleRing(segment: HTMLElement) {
  expect(segment).toHaveFocus();
  expect(segment.matches(":focus-visible")).toBe(true);
  const ring = ringLayer(segment);
  // The ring covers the segment and is stacked above the thumb and the label, so nothing paints over it.
  expect(ring.position).toBe("absolute");
  expect(Number.parseInt(ring.zIndex, 10)).toBeGreaterThan(highestChildZ(segment));
  // Tailwind lists unused shadow slots as transparent 0px entries; the ring is the 2px inset one.
  expect(ring.boxShadow).toMatch(/0px 0px 0px 2px inset/);
}

function FocusExample() {
  const [shape, setShape] = useState("rounded");
  const [density, setDensity] = useState("");
  return (
    <div className="flex flex-col items-start gap-6">
      <SegmentedControl aria-label="Card shape" value={shape} onValueChange={setShape}>
        <SegmentedControl.Item value="rounded">Rounded</SegmentedControl.Item>
        <SegmentedControl.Item value="pill">Pill</SegmentedControl.Item>
        <SegmentedControl.Item value="square">Square</SegmentedControl.Item>
      </SegmentedControl>
      <SegmentedControl aria-label="Density" value={density} onValueChange={setDensity}>
        <SegmentedControl.Item value="compact">Compact</SegmentedControl.Item>
        <SegmentedControl.Item value="comfortable">Comfortable</SegmentedControl.Item>
      </SegmentedControl>
    </div>
  );
}

export const SelectedSegmentRing: Story = {
  name: "keyboard focus on the selected segment draws a ring above the thumb",
  render: () => <FocusExample />,
  play: async ({ canvas }) => {
    await userEvent.tab();
    const rounded = canvas.getByRole("radio", { name: "Rounded" });
    expectVisibleRing(rounded);
    expect(rounded).toHaveAttribute("aria-checked", "true");
    // Arrow keys move selection and focus together; the ring follows onto the new selected segment.
    await userEvent.keyboard("{ArrowRight}");
    const pill = canvas.getByRole("radio", { name: "Pill" });
    await waitFor(() => expect(pill).toHaveAttribute("aria-checked", "true"));
    expectVisibleRing(pill);
    expect(ringLayer(rounded).boxShadow).not.toMatch(/2px inset/);
  },
};

export const UnselectedSegmentRing: Story = {
  name: "keyboard focus on an unselected segment draws the same ring",
  render: () => <FocusExample />,
  play: async ({ canvas }) => {
    // With nothing selected every segment is a tab stop.
    await userEvent.tab();
    await userEvent.tab();
    const compact = canvas.getByRole("radio", { name: "Compact" });
    expect(compact).toHaveAttribute("aria-checked", "false");
    expectVisibleRing(compact);
  },
};

/** No play: the screenshot specimen, focused with real keys from outside. */
export const Specimen: Story = {
  name: "specimen: a selected control and one with nothing selected",
  render: () => <FocusExample />,
};
