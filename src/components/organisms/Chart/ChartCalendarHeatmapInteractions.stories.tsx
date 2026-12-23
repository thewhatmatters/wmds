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

function Harness({ phoneStart, legendStart }: { phoneStart?: string; legendStart?: string }) {
  const [week, setWeek] = useState<ChartCalendarHeatmapWeek | null>(null);
  return (
    <div className="w-full max-w-3xl">
      <ChartCalendarHeatmap
        aria-label="Posts per day"
        days={days}
        start="2026-06-07"
        phoneStart={phoneStart}
        legendStart={legendStart}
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

/** A card-like surface around the chart, with an optional title right above it. */
function OnSurface({ title, phoneStart, roomAbove }: { title?: boolean; phoneStart?: string; roomAbove?: boolean }) {
  return (
    <div className={roomAbove ? "pt-24" : undefined}>
      <div data-testid="surface" className="rounded-[var(--radius-card-shell)] bg-surface p-4">
        {title ? <p className="mb-4 type-body text-fg">477 posts in the last year</p> : null}
        <Harness phoneStart={phoneStart} />
      </div>
    </div>
  );
}

/** The label is clear of the squares and centred on the shown day's column, held 8px inside the surface. */
async function expectLabelOnColumn(canvasElement: HTMLElement, cellName: string, text: string) {
  await waitFor(() => {
    const tip = tooltipOf(canvasElement);
    expect(tip?.textContent).toBe(text);
    expect(tip?.style.visibility).toBe("visible");
  });
  await new Promise((resolve) => setTimeout(resolve, 50));
  const tipElement = tooltipOf(canvasElement)!;
  const tip = tipElement.getBoundingClientRect();
  const grid = canvasElement.querySelector('[role="grid"]')!.getBoundingClientRect();
  const surface = canvasElement.querySelector('[data-testid="surface"]')!.getBoundingClientRect();
  const cell = canvasElement.querySelector(`[role="gridcell"][aria-label="${cellName}"]`)!.getBoundingClientRect();
  expect(intersects(tip, grid)).toBe(false);
  // Opaque: the month labels under it don't show through.
  const fill = getComputedStyle(tipElement).backgroundColor;
  expect(fill).toMatch(/^rgb\(/);
  expect(getComputedStyle(tipElement).backdropFilter).toBe("none");
  if (tipElement.dataset.side === "bottom") expect(tip.top).toBeGreaterThanOrEqual(grid.bottom);
  else expect(tip.bottom).toBeLessThanOrEqual(grid.top);
  const half = tip.width / 2;
  const expected = Math.min(Math.max(cell.left + cell.width / 2, surface.left + 8 + half), surface.right - 8 - half);
  expect(Math.abs(tip.left + half - expected)).toBeLessThan(1);
  expect(tip.left).toBeGreaterThanOrEqual(surface.left + 7.5);
  expect(tip.right).toBeLessThanOrEqual(surface.right + -7.5);
  return tipElement.dataset.side;
}

export const FinePointerLabelOffGrid: Story = {
  name: "with a mouse or the keyboard the day label sits over the day's column, clear of the squares and the title",
  globals: { viewport: { value: "desktop1280", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <OnSurface title roomAbove />,
  play: async ({ canvas, canvasElement }) => {
    // Middle column, by mouse.
    await userEvent.hover(canvas.getByRole("gridcell", { name: "0 posts on Jul 16" }));
    // No title text above the middle: the label sits in the band above the month labels.
    expect(await expectLabelOnColumn(canvasElement, "0 posts on Jul 16", "0 posts on Jul 16")).toBe("top");
    await userEvent.unhover(canvas.getByRole("grid"));
    // Far right, by keyboard: the latest day.
    await userEvent.tab();
    await expectLabelOnColumn(canvasElement, "0 posts on Aug 29", "0 posts on Aug 29");
    // Far left: the first day of the range.
    await userEvent.keyboard("{Control>}{Home}{/Control}");
    // The title is right above the first columns, so the label keeps to the column and drops to
    // just over the month labels, clear of the title's text.
    expect(await expectLabelOnColumn(canvasElement, "0 posts on Jun 7", "0 posts on Jun 7")).toBe("months");
    const title = canvasElement.querySelector('[data-testid="surface"] > p')!;
    const range = document.createRange();
    range.selectNodeContents(title);
    const text = [...range.getClientRects()];
    const tip = tooltipOf(canvasElement)!.getBoundingClientRect();
    expect(text.some((line) => intersects(line, tip))).toBe(false);
  },
};

export const PhoneWidthKeyboardLabelOffGrid: Story = {
  name: "keyboard focus at phone width follows the desktop rule: over the column, above the months when there is room",
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <OnSurface phoneStart="2026-08-02" roomAbove />,
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    expect(await expectLabelOnColumn(canvasElement, "0 posts on Aug 29", "0 posts on Aug 29")).toBe("top");
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await expectLabelOnColumn(canvasElement, "0 posts on Aug 15", "0 posts on Aug 15");
    await userEvent.keyboard("{Control>}{Home}{/Control}");
    await expectLabelOnColumn(canvasElement, "0 posts on Aug 2", "0 posts on Aug 2");
  },
};

/** A computed colour (oklab, color-mix, rgb) as sRGB through a canvas pixel. */
function toRgb(color: string): [number, number, number] {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d")!;
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

function luminance([r, g, b]: [number, number, number]) {
  const linear = (value: number) => {
    const channel = value / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

function contrast(a: string, b: string) {
  const [x, y] = [luminance(toRgb(a)), luminance(toRgb(b))].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

const groundThemes = ["light", "dark", "studio", "pitchkit", "report", "paper"] as const;

function ThemedGrounds() {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-4">
      {groundThemes.flatMap((theme) =>
        (["neutral", "primary"] as const).map((tone) => (
          <div
            key={`${theme}-${tone}`}
            data-theme={theme === "light" ? undefined : theme}
            data-ground={`${theme}-${tone}`}
            className="rounded-xl bg-surface p-4 text-fg"
          >
            <ChartCalendarHeatmap
              aria-label={`Posts per day, ${theme}, ${tone}`}
              days={days}
              start="2026-08-02"
              end="2026-08-29"
              locale="en-US"
              tone={tone}
              dayLabel={(day) => `${day.value} posts on ${short(day.date)}`}
              levelLabels={["No posts", "1 a day", "2 a day", "3 a day", "4 or more a day"]}
            />
          </div>
        )),
      )}
    </div>
  );
}

/** Each legend step stands out more from the card than the one before, and "no posts" differs from the lowest. */
async function expectStepsRise(canvasElement: HTMLElement, where: string) {
  // The cells ease their colour (fast tier): read them once a theme change has finished.
  await Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined)));
  for (const ground of canvasElement.querySelectorAll<HTMLElement>("[data-ground]")) {
    const card = getComputedStyle(ground).backgroundColor;
    const steps = [...ground.querySelectorAll<HTMLElement>("[role=group] li")].map((step) => getComputedStyle(step).backgroundColor);
    await expect(steps).toHaveLength(5);
    const ratios = steps.slice(1).map((step) => contrast(step, card));
    for (let index = 1; index < ratios.length; index++) {
      await expect(ratios[index], `${where} ${ground.dataset.ground}: step ${index + 1} vs ${index}`).toBeGreaterThan(ratios[index - 1]);
    }
    await expect(toRgb(steps[0]), `${where} ${ground.dataset.ground}: no posts vs 1 a day`).not.toEqual(toRgb(steps[1]));
    // The cells use the same shades as the legend.
    const cell = ground.querySelector<HTMLElement>("[role=gridcell][data-level='4']");
    if (cell != null) await expect(getComputedStyle(cell).backgroundColor).toBe(steps[4]);
  }
}

export const StepsRiseOnEveryGround: Story = {
  name: "steps rise against the card on light and dark grounds, themed on a wrapper and on html",
  render: () => <ThemedGrounds />,
  play: async ({ canvasElement }) => {
    await expectStepsRise(canvasElement, "wrapper");
    const html = document.documentElement;
    const before = html.getAttribute("data-theme");
    try {
      html.setAttribute("data-theme", "dark");
      await expectStepsRise(canvasElement, "html dark");
    } finally {
      if (before == null) html.removeAttribute("data-theme");
      else html.setAttribute("data-theme", before);
    }
  },
};

const onlyYou = "Only you see this until your first 30 days are in.";

function legendBoxes(canvasElement: HTMLElement) {
  const text = canvasElement.querySelector('[data-slot="chart-calendar-legend-start"]')!.getBoundingClientRect();
  const legend = canvasElement.querySelector('[role="group"][aria-label="Legend"]')!.getBoundingClientRect();
  const chart = canvasElement.querySelector('[data-slot="chart-calendar-heatmap"]')!.getBoundingClientRect();
  return { text, legend, chart };
}

export const LegendStartWide: Story = {
  name: "legendStart: the text starts the legend's line and the legend ends it",
  globals: { viewport: { value: "desktop1280", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Harness legendStart={onlyYou} />,
  play: async ({ canvas, canvasElement }) => {
    expect(canvas.getByText(onlyYou)).toBeVisible();
    const { text, legend, chart } = legendBoxes(canvasElement);
    expect(Math.abs(text.left - chart.left)).toBeLessThan(1);
    expect(Math.abs(legend.right - chart.right)).toBeLessThan(1);
    expect(Math.abs((text.top + text.bottom) / 2 - (legend.top + legend.bottom) / 2)).toBeLessThan(1);
  },
};

export const LegendStartPhone: Story = {
  name: "legendStart: below 768px the text sits 12px under the legend",
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Harness legendStart={onlyYou} />,
  play: async ({ canvasElement }) => {
    const { text, legend, chart } = legendBoxes(canvasElement);
    expect(text.top - legend.bottom).toBeCloseTo(12, 0);
    expect(Math.abs(text.left - chart.left)).toBeLessThan(1);
    expect(Math.abs(legend.left - chart.left)).toBeLessThan(1);
  },
};
