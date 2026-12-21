import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Chart } from "../components/organisms/Chart/Chart";
import { BarsWithoutAxesDemo, PreviousTicksDemo } from "../components/organisms/Chart/chartTicksStory";
import { chartBarSeriesEntry, chartReferenceSeriesEntry, type ChartSeriesConfig } from "../lib/chartTheme";

/**
 * Chart.Cartesian reference `mark: "tick"` — a 2px tick per bar at the previous value, the surface tick on an ink bar,
 * none on a pending bar or a missing value, the legend key, and `barRadius`. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Chart ticks",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const mobile = { viewport: { value: "mobile", isRotated: false } };

async function chartReady(root: HTMLElement, count = 1) {
  await waitFor(() => expect(root.querySelectorAll("svg[aria-label]").length).toBeGreaterThanOrEqual(count));
}

const config: ChartSeriesConfig = {
  reach: chartBarSeriesEntry("Reach"),
  previous: chartReferenceSeriesEntry("Previous period", { mark: "tick" }),
};

/** Previous equals reach on days 0–1, so each tick's bottom edge should sit on its bar's top. */
const data = [
  { date: new Date(2026, 7, 1), reach: 40, previous: 40 },
  { date: new Date(2026, 7, 2), reach: 80, previous: 80 },
  { date: new Date(2026, 7, 3), reach: 100, previous: 50 },
  { date: new Date(2026, 7, 4), reach: 60, previous: null },
  { date: new Date(2026, 7, 5), reach: 30, previous: 70 },
  { date: new Date(2026, 7, 6), reach: 20, previous: 0 },
];

/** Bottom edge on the value, bar width + 2 centred on the bar, surface on the ink bar, none pending or missing. */
export const TickGeometry: Story = {
  render: () => (
    <div className="w-[40rem]">
      <Chart.Cartesian
        data={data}
        config={config}
        animate="none"
        barTone={(point) => (point.reach === 100 ? "emphasis" : point.reach === 30 ? "pending" : "default")}
        aria-label="Ticks"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await chartReady(canvasElement);
    const ticks = [...canvasElement.querySelectorAll<SVGRectElement>("[data-reference-tick]")];
    await expect(ticks.map((tick) => tick.dataset.referenceTick)).toEqual(["0", "1", "2"]);
    await expect(canvasElement.querySelector("[data-series-mark='tick']")).toHaveAttribute("aria-hidden", "true");
    // No dashed line on a bar chart when the mark is a tick.
    await expect(canvasElement.querySelector("[data-reference-casing]")).toBeNull();

    for (const tick of ticks) {
      const index = tick.dataset.referenceTick!;
      const bar = canvasElement.querySelector<SVGRectElement>(`[data-chart-bars] [data-bar-index="${index}"]`)!;
      const tickX = Number(tick.getAttribute("x"));
      const tickWidth = Number(tick.getAttribute("width"));
      const barX = Number(bar.getAttribute("x"));
      const barWidth = Number(bar.getAttribute("width"));
      await expect(Number(tick.getAttribute("height"))).toBe(2);
      await expect(Number(tick.getAttribute("rx"))).toBe(1);
      await expect(tickWidth).toBeCloseTo(barWidth + 2, 5);
      await expect(tickX + tickWidth / 2).toBeCloseTo(barX + barWidth / 2, 5);
      if (index !== "2") {
        await expect(Number(tick.getAttribute("y")) + 2).toBeCloseTo(Number(bar.getAttribute("y")), 5);
      }
    }

    await expect(ticks[0]).toHaveAttribute("data-reference-tick-tone", "ink");
    await expect(ticks[2]).toHaveAttribute("data-reference-tick-tone", "surface");
    await expect(ticks[0]!.getAttribute("fill")).toBe("var(--color-text-primary)");
    await expect(ticks[2]!.getAttribute("fill")).toBe("var(--color-background-surface)");

    // A previous value of 0 draws no tick, but the tooltip still shows it.
    await expect(canvasElement.querySelector("[data-reference-tick='5']")).toBeNull();
    canvasElement.querySelector<SVGRectElement>("[data-bar-slot='5']")!.focus();
    await waitFor(() => {
      const row = [...document.querySelectorAll("[data-tooltip-name]")].find((name) =>
        name.textContent?.includes("Previous period"),
      );
      expect(row?.closest("li")?.textContent).toMatch(/0$/);
    });
  },
};

/** The story: 30 daily and 13 weekly bars — ticks, rounded bars, the tick legend key and 28px pins. */
export const PreviousTicks: Story = {
  render: () => <PreviousTicksDemo />,
  play: async ({ canvasElement }) => {
    await chartReady(canvasElement, 2);
    const [daily, weekly] = [...canvasElement.querySelectorAll<SVGSVGElement>("svg[role='group']")];
    // Daily: no tick on the first day (no previous value) or the last (pending).
    await expect(daily!.querySelectorAll("[data-reference-tick]")).toHaveLength(28);
    await expect(daily!.querySelector("[data-reference-tick='0']")).toBeNull();
    await expect(daily!.querySelector("[data-reference-tick='29']")).toBeNull();
    await expect(daily!.querySelector("[data-reference-tick='19']")).toHaveAttribute("data-reference-tick-tone", "surface");
    // Weekly: none on the pending last week.
    await expect(weekly!.querySelectorAll("[data-reference-tick]")).toHaveLength(12);
    await expect(weekly!.querySelector("[data-reference-tick='7']")).toHaveAttribute("data-reference-tick-tone", "surface");

    // barRadius 3: bars are paths with rounded top corners.
    const bar = daily!.querySelector<SVGPathElement>("[data-chart-bars] path[data-bar-index='3']")!;
    await expect(bar.getAttribute("d")).toContain("A3,3");

    // The legend key is the tick: 12 × 2px with round ends.
    const keys = [...canvasElement.querySelectorAll<HTMLElement>("[data-series-mark='tick']")].filter(
      (element) => element.tagName === "SPAN",
    );
    await expect(keys).toHaveLength(2);
    for (const key of keys) {
      const box = key.getBoundingClientRect();
      await expect([Math.round(box.width), Math.round(box.height)]).toEqual([12, 2]);
      await expect(getComputedStyle(key).borderRadius).not.toBe("0px");
    }

    // A missing previous value is no tick and no hatch.
    await expect(daily!.querySelector("[fill^='url(#wmds-no-data']")).toBeNull();

    // Each pin sits 4px over its column — the bar, or the tick when the tick is above the bar.
    for (const pinned of canvasElement.querySelectorAll<HTMLElement>("[data-chart-pins] [data-chart-pin]")) {
      const index = pinned.dataset.chartPin!;
      const column = [
        daily!.querySelector(`[data-chart-bars] [data-bar-index="${index}"]`),
        daily!.querySelector(`[data-reference-tick="${index}"]`),
      ].filter((element): element is Element => element != null);
      const top = Math.min(...column.map((element) => element.getBoundingClientRect().top));
      await expect(Math.round(top - pinned.getBoundingClientRect().bottom)).toBe(4);
    }

    // Picture pins are 28px with 7px corners and a shadow.
    const pin = canvasElement.querySelector<HTMLElement>("[data-chart-pins='picture'] [data-chart-pin]")!;
    const box = pin.getBoundingClientRect();
    await expect([Math.round(box.width), Math.round(box.height)]).toEqual([28, 28]);
    await expect(getComputedStyle(pin).borderTopLeftRadius).toBe("7px");
    await expect(getComputedStyle(pin).boxShadow).not.toBe("none");
  },
};

/** At 390px each tick still runs 1px past its (narrow) bar on both sides. */
export const PreviousTicksPhone: Story = {
  globals: mobile,
  render: () => <PreviousTicksDemo />,
  play: async ({ canvasElement }) => {
    await chartReady(canvasElement, 2);
    const daily = canvasElement.querySelector<SVGSVGElement>("svg[role='group']")!;
    const tick = daily.querySelector<SVGRectElement>("[data-reference-tick='5']")!;
    const bar = daily.querySelector<SVGPathElement>("[data-chart-bars] [data-bar-index='5']")!;
    const tickBox = tick.getBoundingClientRect();
    const barBox = bar.getBoundingClientRect();
    await expect(tickBox.width).toBeCloseTo(barBox.width + 2, 0);
    await expect(tickBox.left).toBeCloseTo(barBox.left - 1, 0);
    await expect(canvasElement.querySelector("[data-chart-pins]")).toHaveAttribute("data-chart-pins", "dot");
  },
};

/** `calloutTone="inverse"`: the callout is an ink panel; its text reads in the surface colour; ticks in the mono face. */
export const InverseCalloutMonoTicks: Story = {
  render: () => <PreviousTicksDemo inverseCallout monoTicks />,
  play: async ({ canvasElement }) => {
    await chartReady(canvasElement, 2);
    const panel = await waitFor(() => {
      const element = canvasElement.querySelector<HTMLElement>("[data-callout-content]");
      expect(element).not.toBeNull();
      return element!;
    });
    await expect(panel).toHaveAttribute("data-callout-tone", "inverse");
    const card = panel.closest("section")!;
    const ink = getComputedStyle(card.querySelector("h2")!).color;
    await expect(getComputedStyle(panel).backgroundColor).toBe(ink);
    await expect(getComputedStyle(panel.querySelector("p")!).color).not.toBe(ink);
    await expect(getComputedStyle(panel).borderTopLeftRadius).toBe("12px");
    await expect(getComputedStyle(panel).boxShadow).not.toBe("none");

    for (const chart of canvasElement.querySelectorAll<SVGSVGElement>("svg[role='group']")) {
      const labels = [...chart.querySelectorAll<SVGTextElement>(".visx-axis-tick text")];
      await expect(labels.length).toBeGreaterThan(4);
      for (const label of labels) {
        await expect(getComputedStyle(label).fontFamily.toLowerCase()).toMatch(/mono/);
      }
    }
    await expect(canvasElement.textContent).toContain("6K");
  },
};

/** Defaults unchanged: the callout keeps the tooltip panel and the ticks keep the sans caption face. */
export const DefaultCalloutAndTicks: Story = {
  render: () => <PreviousTicksDemo />,
  play: async ({ canvasElement }) => {
    await chartReady(canvasElement, 2);
    const label = canvasElement.querySelector<SVGTextElement>(".visx-axis-tick text")!;
    await expect(getComputedStyle(label).fontFamily.toLowerCase()).not.toMatch(/mono/);
    await expect(canvasElement.querySelector("[data-callout-tone='inverse']")).toBeNull();
  },
};

/** `axes="none"`: no grid or labels, a 1px baseline under the bars, bars from edge to edge of the plot. */
export const AxesNone: Story = {
  globals: mobile,
  render: () => <BarsWithoutAxesDemo />,
  play: async ({ canvasElement }) => {
    await chartReady(canvasElement);
    const chart = canvasElement.querySelector<SVGSVGElement>("svg[role='group']")!;
    await expect(chart.querySelectorAll(".visx-axis-tick, .visx-rows, .visx-columns")).toHaveLength(0);
    const baseline = chart.querySelector<SVGLineElement>("[data-chart-baseline]")!;
    await expect(baseline).toHaveAttribute("stroke", "var(--color-border)");
    const svgBox = chart.getBoundingClientRect();
    const bars = [...chart.querySelectorAll("[data-chart-bars] [data-bar-index]")].map((bar) => bar.getBoundingClientRect());
    await expect(bars).toHaveLength(30);
    // Edge to edge: the first bar starts and the last ends within one bar gap of the SVG's sides.
    await expect(bars[0]!.left - svgBox.left).toBeLessThanOrEqual(3);
    await expect(svgBox.right - bars[29]!.right).toBeLessThanOrEqual(3);
    // Bars stand on the baseline: its 1px stroke is centred half a pixel under their bottom edge.
    await expect(baseline.getBoundingClientRect().top - bars[3]!.bottom).toBeCloseTo(0.5, 1);
  },
};
