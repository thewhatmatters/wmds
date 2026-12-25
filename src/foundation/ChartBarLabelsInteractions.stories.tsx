import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Chart } from "../components/organisms/Chart/Chart";
import { chartBarSeriesEntry, type ChartSeriesConfig } from "../lib/chartTheme";

/** A bar chart's date labels: each centred on its bar, the last too, none cut, none touching. Run via `npm run test:interactions`. */
const meta = {
  title: "Internal/Interactions/Chart bar labels",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const config: ChartSeriesConfig = { reach: chartBarSeriesEntry("Reach") };
const counts = [1, 2, 3, 7, 30];
/** The chart's width in px. */
const widths = [1000, 560, 300, 200];

const days = (count: number) =>
  Array.from({ length: count }, (_, index) => ({ date: new Date(2026, 11, 24 - count + index), reach: 40 + ((index * 37) % 60) }));

const long = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });

function BarCounts({ width, xTickFormat }: { width: number; xTickFormat?: (date: Date) => string }) {
  return (
    <div className="flex flex-col gap-6">
      {counts.map((count) => (
        <div key={count} data-count={count} style={{ width }}>
          <Chart.Cartesian data={days(count)} config={config} animate="none" minHeight={160} xTickFormat={xTickFormat} aria-label={`${count} days at ${width}`} />
        </div>
      ))}
    </div>
  );
}

const middle = (box: DOMRect) => box.left + box.width / 2;

/** Every shown label is in the chart, clear of the next, and centred on a bar unless that would cut it. */
function checkLabels(root: HTMLElement) {
  for (const group of root.querySelectorAll<HTMLElement>("[data-count]")) {
    const at = group.querySelector("svg[aria-label]")!.getAttribute("aria-label")!;
    const chart = group.querySelector("svg[aria-label]")!.getBoundingClientRect();
    const bars = [...group.querySelectorAll("[data-chart-bars] [data-bar-index]")].map((bar) => middle(bar.getBoundingClientRect()));
    const labels = [...group.querySelectorAll<SVGTextElement>(".visx-axis-bottom .visx-axis-tick text")]
      .filter((label) => label.style.visibility !== "hidden")
      .map((label) => label.getBoundingClientRect());
    expect(labels.length, at).toBeGreaterThan(0);
    labels.forEach((box, index) => {
      expect(box.left, `${at}: left edge`).toBeGreaterThanOrEqual(chart.left - 0.5);
      if (box.width <= chart.width) expect(box.right, `${at}: right edge`).toBeLessThanOrEqual(chart.right + 0.5);
      if (index > 0) expect(box.left - labels[index - 1]!.right, `${at}: gap`).toBeGreaterThan(0);
      const bar = index === labels.length - 1 ? bars.at(-1)! : bars.reduce((near, x) => (Math.abs(x - middle(box)) < Math.abs(near - middle(box)) ? x : near));
      const fits = bar - box.width / 2 >= chart.left && bar + box.width / 2 <= chart.right;
      if (fits) expect(Math.abs(middle(box) - bar), `${at}: on its bar`).toBeLessThan(1);
      // Moved by no more than what stuck out: it stands at the edge.
      else expect(Math.min(Math.abs(box.left - chart.left), Math.abs(chart.right - box.right)), `${at}: at the edge`).toBeLessThan(1);
    });
  }
}

const lastLabels = (root: HTMLElement) =>
  [...root.querySelectorAll("[data-count]")].map((group) => [...group.querySelectorAll(".visx-axis-bottom .visx-axis-tick text")].at(-1)!.getBoundingClientRect().width);

/** Every chart's plot is drawn where it was put, not on its way there: its gridlines start at its left edge. */
function checkPlotWherePut(root: HTMLElement) {
  for (const chart of root.querySelectorAll<SVGSVGElement>("svg[aria-label]")) {
    const plot = chart.querySelector<SVGGElement>("g.visx-group")!;
    const put = plot.transform.baseVal.consolidate()!.matrix.e;
    const drawn = plot.querySelector(".visx-rows line")!.getBoundingClientRect().left - chart.getBoundingClientRect().left;
    expect(Math.abs(drawn - put), `the plot is drawn at ${drawn}, put at ${put}`).toBeLessThan(0.5);
  }
}

/**
 * The charts have taken the larger text: the page's own text size has arrived (with reduced motion it eases too, and
 * passes sizes in between), every label has grown past `before`, and the left numbers have their room.
 */
function checkAtRest(root: HTMLElement, before: number[]) {
  expect(getComputedStyle(document.documentElement).fontSize).toBe("32px");
  lastLabels(root).forEach((width, index) => expect(width).toBeGreaterThan(before[index]! * 1.5));
  for (const chart of root.querySelectorAll<SVGSVGElement>("svg[aria-label]")) {
    for (const number of chart.querySelectorAll(".visx-axis-left .visx-axis-tick text")) {
      expect(number.getBoundingClientRect().left).toBeGreaterThanOrEqual(chart.getBoundingClientRect().left - 0.5);
    }
  }
}

const labelsAt = (width: number, xTickFormat?: (date: Date) => string): Story => ({
  name: `${xTickFormat == null ? "" : "long labels, "}${width}px: 1, 2, 3, 7 and 30 bars at 100% and 200% text`,
  render: () => <BarCounts width={width} xTickFormat={xTickFormat} />,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelectorAll("svg[aria-label]")).toHaveLength(counts.length));
    const root = document.documentElement;
    try {
      for (const size of ["", "200%", ""]) {
        root.style.fontSize = size;
        await waitFor(() => checkLabels(canvasElement));
      }
    } finally {
      root.style.fontSize = "";
    }
  },
});

/** Reduced motion gives every element a 0.01ms transition (`global.css`); the labels still come to rest inside the chart. */
export const ReducedMotion: Story = {
  ...labelsAt(widths[3]!),
  name: "reduced motion: labels come to rest inside the chart",
  render: () => (
    <>
      <style>{"* { transition-duration: 0.01ms !important; }"}</style>
      <BarCounts width={widths[3]!} />
    </>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelectorAll("svg[aria-label]")).toHaveLength(counts.length));
    const root = document.documentElement;
    const before = lastLabels(canvasElement);
    // On every frame, also on the way there: the labels move at once, so a plot that eases leaves them beside their bars.
    const eased: string[] = [];
    let watching = 0;
    const watch = () => {
      try {
        checkPlotWherePut(canvasElement);
      } catch (error) {
        eased.push((error as Error).message);
      }
      watching = requestAnimationFrame(watch);
    };
    try {
      watch();
      root.style.fontSize = "200%";
      await waitFor(() => {
        checkAtRest(canvasElement, before);
        checkLabels(canvasElement);
      }, { timeout: 5000 });
      // From here every frame counts, so a label that moves in and out again fails.
      for (let frame = 0; frame < 30; frame += 1) {
        await new Promise((resolve) => requestAnimationFrame(resolve));
        checkLabels(canvasElement);
      }
      expect(eased).toEqual([]);
    } finally {
      cancelAnimationFrame(watching);
      root.style.fontSize = "";
    }
  },
};

export const Wide: Story = labelsAt(widths[0]!);
export const Medium: Story = labelsAt(widths[1]!);
export const Narrow: Story = labelsAt(widths[2]!);
export const Narrowest: Story = labelsAt(widths[3]!);
export const LongLabelsWide: Story = labelsAt(widths[0]!, (date) => long.format(date));
export const LongLabelsNarrow: Story = labelsAt(widths[2]!, (date) => long.format(date));
