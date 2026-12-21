import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { ChartCalendarHeatmap } from "./ChartCalendarHeatmap";
import type { ChartCalendarHeatmapWeek } from "./chartCalendarHeatmapModel";

/**
 * Browser interaction tests for Chart.CalendarHeatmap — run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/ChartCalendarHeatmap",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const viewports = {
  phone390: { name: "Phone 390", styles: { width: "390px", height: "844px" }, type: "mobile" as const },
  desktop1280: { name: "Desktop 1280", styles: { width: "1280px", height: "800px" }, type: "desktop" as const },
};

// Aug 2 (Sun) – Aug 29 (Sat) 2026: four whole weeks.
const days = [
  { date: "2026-08-20", value: 3 },
  { date: "2026-08-21", value: 6 },
  { date: "2026-08-17", value: 1 },
  { date: "2026-08-03", value: 2 },
];

const short = (date: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

function Harness({ phoneStart }: { phoneStart?: string }) {
  const [week, setWeek] = useState<ChartCalendarHeatmapWeek | null>(null);
  return (
    <div className="w-full max-w-3xl">
      <ChartCalendarHeatmap
        aria-label="Posts per day"
        days={days}
        start="2026-06-07"
        phoneStart={phoneStart}
        end="2026-08-29"
        locale="en-US"
        dayLabel={(day) => `${day.value} posts on ${short(day.date)}`}
        levelLabels={["No posts", "1 a day", "2 a day", "3 a day", "4 or more a day"]}
        weekLabel={(item) => `Week of ${short(item.start)}`}
        weekTotalLabel={(item) => `${item.total} posts`}
        selectedWeek={week?.start ?? null}
        onWeekSelect={setWeek}
      />
      <p data-testid="week">{week ? `Week of ${short(week.start)} · ${week.total} posts` : ""}</p>
    </div>
  );
}

const weekLine = (canvasElement: HTMLElement) => canvasElement.querySelector('[data-testid="week"]')!.textContent;

export const KeyboardAndNames: Story = {
  name: "one tab stop, arrows move by day and week, each day named in words, the label follows focus",
  globals: { viewport: { value: "desktop1280", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Harness />,
  play: async ({ canvas, canvasElement }) => {
    const grid = canvas.getByRole("grid", { name: "Posts per day" });
    expect(grid).toBeInTheDocument();
    // One stop: the latest day.
    const stops = canvasElement.querySelectorAll('[role="gridcell"][tabindex="0"]');
    expect(stops).toHaveLength(1);
    await userEvent.tab();
    const last = canvas.getByRole("gridcell", { name: "0 posts on Aug 29" });
    expect(last).toHaveFocus();
    // The focused day draws a visible ring.
    expect(getComputedStyle(last).outlineStyle).toBe("solid");
    expect(getComputedStyle(last).outlineWidth).toBe("2px");
    expect(getComputedStyle(last).outlineOffset).toBe("0px");
    // The hover / focus label says the same words.
    await waitFor(() => expect(canvasElement.querySelector('[data-slot="chart-calendar-tooltip"]')?.textContent).toBe("0 posts on Aug 29"));
    await userEvent.keyboard("{ArrowLeft}");
    expect(canvas.getByRole("gridcell", { name: "0 posts on Aug 22" })).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    expect(canvas.getByRole("gridcell", { name: "6 posts on Aug 21" })).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}{ArrowUp}");
    expect(canvas.getByRole("gridcell", { name: "0 posts on Aug 13" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(canvas.getByRole("gridcell", { name: "3 posts on Aug 20" })).toHaveFocus();
    // Only the focused day is a tab stop.
    expect(canvasElement.querySelectorAll('[role="gridcell"][tabindex="0"]')).toHaveLength(1);
    // Enter picks the week.
    await userEvent.keyboard("{Enter}");
    expect(weekLine(canvasElement)).toBe("Week of Aug 16 · 10 posts");
    expect(canvas.getByRole("gridcell", { name: "3 posts on Aug 20" })).toHaveAttribute("aria-selected", "true");
    // Tab leaves the grid in one step.
    await userEvent.tab();
    expect(canvasElement.querySelector('[role="grid"]')!.contains(document.activeElement)).toBe(false);
  },
};

export const SquaresStepsAndMonths: Story = {
  name: "cells are square in five steps, months label the columns, the legend names all five",
  render: () => <Harness />,
  play: async ({ canvas, canvasElement }) => {
    const cell = canvas.getByRole("gridcell", { name: "6 posts on Aug 21" });
    const box = cell.getBoundingClientRect();
    expect(Math.abs(box.width - box.height)).toBeLessThan(0.5);
    expect(cell).toHaveAttribute("data-level", "4");
    expect(canvas.getByRole("gridcell", { name: "1 posts on Aug 17" })).toHaveAttribute("data-level", "1");
    const levels = [0, 1, 2, 3, 4].map((level) => getComputedStyle(canvasElement.querySelector(`[data-level="${level}"]`) ?? cell).backgroundColor);
    expect(new Set(levels.filter(Boolean)).size).toBeGreaterThanOrEqual(4);
    const months = [...canvasElement.querySelectorAll('[aria-hidden] > span')].map((span) => span.textContent);
    expect(months).toEqual(expect.arrayContaining(["Jun", "Jul", "Aug"]));
    const legend = canvas.getByRole("group", { name: "Legend" });
    expect(legend.querySelectorAll("li")).toHaveLength(5);
    expect(legend.textContent).toContain("No posts");
    expect(legend.textContent).toContain("4 or more a day");
  },
};

export const TableOfWeeks: Story = {
  name: "a table of weeks carries the same totals for screen readers",
  render: () => <Harness />,
  play: async ({ canvas }) => {
    const table = canvas.getByRole("table", { name: "Posts per day" });
    expect(table).toBeInTheDocument();
    expect(canvas.getByRole("rowheader", { name: "Week of Aug 16" })).toBeInTheDocument();
    expect(canvas.getByRole("cell", { name: "10 posts" })).toBeInTheDocument();
    expect(canvas.getAllByRole("row")).toHaveLength(7 + 1 + 12);
  },
};

export const TapPicksAWeek: Story = {
  name: "on a phone a tap on any day picks its week and rings the column; phoneStart shortens the range",
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Harness phoneStart="2026-08-02" />,
  play: async ({ canvas, canvasElement }) => {
    // Four weeks on a phone, not thirteen.
    await waitFor(() => expect(canvas.getAllByRole("rowheader")).toHaveLength(4));
    await userEvent.click(canvas.getByRole("gridcell", { name: "0 posts on Aug 4" }));
    expect(weekLine(canvasElement)).toBe("Week of Aug 2 · 2 posts");
    const ring = canvasElement.querySelector<HTMLElement>(".ring-2");
    expect(ring).not.toBeNull();
    const cell = canvas.getByRole("gridcell", { name: "2 posts on Aug 3" }).getBoundingClientRect();
    const ringBox = ring!.getBoundingClientRect();
    expect(ringBox.left).toBeLessThan(cell.left);
    expect(ringBox.right).toBeGreaterThan(cell.right);
  },
};

export const ReducedMotion: Story = {
  name: "nothing animates under reduced motion",
  render: () => <Harness />,
  play: async ({ canvas }) => {
    const cell = canvas.getByRole("gridcell", { name: "6 posts on Aug 21" });
    // The only motion is the fast colour change on a cell; it carries motion-reduce:transition-none.
    expect(cell.className).toContain("motion-reduce:transition-none");
  },
};

const tooltipOf = (canvasElement: HTMLElement) => canvasElement.querySelector<HTMLElement>('[data-slot="chart-calendar-tooltip"]');
const intersects = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

export const TouchTapShowsNoLabel: Story = {
  name: "on touch a tap shows no day label: it picks the week and the line under the grid says it",
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Harness phoneStart="2026-08-02" />,
  play: async ({ canvas, canvasElement }) => {
    const cell = canvas.getByRole("gridcell", { name: "6 posts on Aug 21" });
    await userEvent.pointer([{ keys: "[TouchA]", target: cell }]);
    await waitFor(() => expect(weekLine(canvasElement)).toBe("Week of Aug 16 · 10 posts"));
    expect(cell).toHaveAttribute("aria-selected", "true");
    // Nothing covers the grid: no label at all, even with the day focused.
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(tooltipOf(canvasElement)).toBeNull();
    // A second tap on another day moves the week; still no label.
    await userEvent.pointer([{ keys: "[TouchA]", target: canvas.getByRole("gridcell", { name: "2 posts on Aug 3" }) }]);
    await waitFor(() => expect(weekLine(canvasElement)).toBe("Week of Aug 2 · 2 posts"));
    expect(tooltipOf(canvasElement)).toBeNull();
  },
};

async function expectLabelOffGrid(canvasElement: HTMLElement, text: string) {
  await waitFor(() => {
    const tip = tooltipOf(canvasElement);
    expect(tip?.textContent).toBe(text);
    expect(tip?.style.visibility).toBe("visible");
  });
  const tip = tooltipOf(canvasElement)!.getBoundingClientRect();
  const grid = canvasElement.querySelector('[role="grid"]')!.getBoundingClientRect();
  expect(intersects(tip, grid)).toBe(false);
  // Above the grid unless the viewport has no room there.
  if (tooltipOf(canvasElement)!.dataset.side === "top") expect(tip.bottom).toBeLessThanOrEqual(grid.top);
  else expect(tip.top).toBeGreaterThanOrEqual(grid.bottom);
}

export const FinePointerLabelOffGrid: Story = {
  name: "with a mouse or the keyboard the day label sits above the grid, never over the squares",
  globals: { viewport: { value: "desktop1280", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => (
    <div className="pt-24">
      <Harness />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await userEvent.hover(canvas.getByRole("gridcell", { name: "6 posts on Aug 21" }));
    await expectLabelOffGrid(canvasElement, "6 posts on Aug 21");
    await userEvent.unhover(canvas.getByRole("grid"));
    await userEvent.tab();
    await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}");
    await expectLabelOffGrid(canvasElement, "0 posts on Aug 26");
    // The last day, in the bottom row: the label still clears every square.
    await userEvent.keyboard("{Control>}{End}{/Control}");
    await expectLabelOffGrid(canvasElement, "0 posts on Aug 29");
  },
};

export const PhoneWidthKeyboardLabelOffGrid: Story = {
  name: "keyboard focus at phone width follows the desktop rule; flips under the grid with no room above",
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Harness phoneStart="2026-08-02" />,
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await userEvent.keyboard("{ArrowLeft}");
    await expectLabelOffGrid(canvasElement, "0 posts on Aug 22");
    // The story sits at the top of the frame, so there is no room above: the label goes under.
    expect(tooltipOf(canvasElement)!.dataset.side).toBe("bottom");
  },
};
