import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { Tab } from "../components/organisms/Tab/Tab";

/**
 * Tab `variant="pill"` keyboard focus: the ring is a layer stacked above the selected tab's raised
 * thumb (an inset ring on the button sat under it). Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Tab pill focus",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function ringLayer(tab: HTMLElement) {
  return getComputedStyle(tab, "::before");
}

/** z-index of everything else painted inside the tab (the thumb, the label, the count). */
function highestChildZ(tab: HTMLElement) {
  return Math.max(
    0,
    ...Array.from(tab.children).map((child) => Number.parseInt(getComputedStyle(child).zIndex, 10) || 0),
  );
}

function expectVisibleRing(tab: HTMLElement) {
  expect(tab).toHaveFocus();
  expect(tab.matches(":focus-visible")).toBe(true);
  const ring = ringLayer(tab);
  // The ring covers the tab and is stacked above the thumb and the label, so nothing paints over it.
  expect(ring.position).toBe("absolute");
  expect(Number.parseInt(ring.zIndex, 10)).toBeGreaterThan(highestChildZ(tab));
  // Tailwind lists unused shadow slots as transparent 0px entries; the ring is the 2px inset one.
  expect(ring.boxShadow).toMatch(/0px 0px 0px 2px inset/);
}

function FocusExample() {
  const [page, setPage] = useState("kit");
  return (
    <div className="w-[342px]">
      <Tab.Group aria-label="Kit pages" value={page} onValueChange={setPage} variant="pill" size="lg" layout="stretch">
        <Tab value="insights">Insights</Tab>
        <Tab value="kit">Kit</Tab>
        <Tab value="pitches">Pitches</Tab>
      </Tab.Group>
    </div>
  );
}

export const SelectedTabRing: Story = {
  name: "keyboard focus on the selected pill tab draws a ring above the thumb",
  render: () => <FocusExample />,
  play: async ({ canvas }) => {
    await userEvent.tab();
    const kit = canvas.getByRole("tab", { name: "Kit" });
    expect(kit).toHaveAttribute("aria-selected", "true");
    expectVisibleRing(kit);
    // Arrow keys move selection and focus together; the ring follows onto the new selected tab.
    await userEvent.keyboard("{ArrowRight}");
    const pitches = canvas.getByRole("tab", { name: "Pitches" });
    await waitFor(() => expect(pitches).toHaveAttribute("aria-selected", "true"));
    await waitFor(() => expect(pitches).toHaveFocus());
    expectVisibleRing(pitches);
    expect(ringLayer(kit).boxShadow).not.toMatch(/2px inset/);
  },
};

export const UnselectedTabRing: Story = {
  name: "an unselected pill tab with keyboard focus draws the same ring",
  render: () => <FocusExample />,
  play: async ({ canvas }) => {
    // Selection follows focus, so an unselected tab only holds focus when script moves it there;
    // after a key press Chromium treats that as keyboard focus.
    await userEvent.tab();
    const insights = canvas.getByRole("tab", { name: "Insights" });
    insights.focus();
    expect(insights).toHaveAttribute("aria-selected", "false");
    expectVisibleRing(insights);
  },
};

/** No play: the screenshot specimen, focused with real keys from outside. */
export const Specimen: Story = {
  name: "specimen: pill tabs with Kit selected",
  render: () => <FocusExample />,
};
