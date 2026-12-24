import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import {
  BarMaxWidthReference,
  PostRateBarsDemo,
  PostReachBarsDemo,
} from "../components/organisms/Chart/chartPostBarsStory";
import { DailyBarsDemo } from "../components/organisms/Chart/chartBarsStory";
import { Chart } from "../components/organisms/Chart/Chart";
import {
  chartBarSeriesEntry,
  chartReferenceSeriesEntry,
  chartSeriesColor,
  type ChartSeriesConfig,
} from "../lib/chartTheme";

/**
 * Chart.Cartesian bar options — `barFill: "series"`, `barMaxWidth`, `barGap`, `tooltipLabel`, `tooltipLines`,
 * `valueFormat`, a reference with `extendToEdges`. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Chart post bars",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

async function chartReady(root: HTMLElement, count = 1) {
  await waitFor(() => expect(root.querySelectorAll("svg[aria-label]").length).toBeGreaterThanOrEqual(count));
}

function tooltipPanel(): HTMLElement | null {
  return (document.querySelector("[data-tooltip-name]")?.closest("ul")?.parentElement as HTMLElement | null) ?? null;
}

/** Plot x of a bar slot's centre and the bar's own centre and width. */
function barGeometry(chart: SVGSVGElement, index: number) {
  const slot = chart.querySelector<SVGRectElement>(`[data-bar-slot="${index}"]`)!;
  const bar = chart.querySelector<SVGRectElement>(`[data-bar-index="${index}"]`);
  const slotCentre = Number(slot.getAttribute("x")) - 1 + (Number(slot.getAttribute("width")) + 2) / 2;
  const barWidth = bar != null ? Number(bar.getAttribute("width")) : 0;
  const barCentre = bar != null ? Number(bar.getAttribute("x")) + barWidth / 2 : Number.NaN;
  return { slotCentre, barCentre, barWidth, slotWidth: Number(slot.getAttribute("width")) + 2 };
}

/** Series colour, a 48px cap with 2px gaps, the post's own date, extra lines, and the keyboard as before. */
export const PostBarsTooltipAndKeyboard: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <button type="button">Before</button>
      <PostReachBarsDemo />
      <button type="button">After</button>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await chartReady(canvasElement);
    const chart = canvasElement.querySelector<SVGSVGElement>("svg[role='group']")!;
    const bars = [...chart.querySelectorAll<SVGRectElement>("[data-chart-bars] rect")];
    await expect(bars).toHaveLength(12);
    for (const bar of bars) {
      await expect(bar).toHaveAttribute("fill", "var(--color-chart-categorical-1)");
      await expect(Number(bar.getAttribute("width"))).toBeLessThanOrEqual(48);
    }
    for (const index of [0, 5, 11]) {
      const { slotCentre, barCentre } = barGeometry(chart, index);
      await expect(Math.abs(slotCentre - barCentre)).toBeLessThan(0.01);
    }
    // The legend's key is the series colour too.
    const legendSwatch = canvasElement.querySelector<HTMLElement>("[style*='chart-categorical-1']");
    await expect(legendSwatch).not.toBeNull();

    // The median runs edge to edge.
    const plotWidth = Number(chart.getAttribute("width"));
    const line = chart.querySelector<SVGPathElement>("[data-series-variant='reference']")!;
    const box = line.getBBox();
    await expect(box.x).toBeLessThan(1);
    await expect(box.width).toBeGreaterThan(plotWidth - 100);

    // Keyboard: one stop, the name opens with the post's date and carries the text lines.
    await userEvent.click(canvas.getByRole("button", { name: "Before" }));
    await userEvent.tab();
    const first = canvas.getByRole("img", {
      name: "Jul 2, Reel, Morning light on the new studio, Reach per post 9,800, Typical (median), 11.6K 11.6K, 0.8x typical",
    });
    await expect(first).toHaveFocus();
    await waitFor(() => expect(tooltipPanel()).not.toBeNull());
    const panel = tooltipPanel()!;
    await expect(panel.querySelector("p")).toHaveTextContent("Jul 2");
    await expect(panel.querySelector("[data-tooltip-lines='start']")).toHaveTextContent("ReelMorning light on the new studio");
    await expect(panel.querySelector("[data-tooltip-lines='end']")).toHaveTextContent("0.8x typical");

    await userEvent.keyboard("{End}");
    await expect(canvas.getByRole("img", { name: /^Sep 3, Carousel, / })).toHaveFocus();
    await waitFor(() => expect(tooltipPanel()?.querySelector("p")).toHaveTextContent("Sep 3"));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(tooltipPanel()).toBeNull());
    await expect(canvas.getByRole("img", { name: /^Sep 3, / })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();
  },
};

/** `valueFormat` reads a rate as a percent in the tooltip and the bar's name; lists give one line each. */
export const RateValueFormat: Story = {
  render: () => <PostRateBarsDemo />,
  play: async ({ canvas, canvasElement }) => {
    await chartReady(canvasElement);
    const slot = canvas.getByRole("img", { name: /^Jul 20, Reel, / });
    await expect(slot.getAttribute("aria-label")).toContain("Engagement rate per post 6.9%");
    await expect(slot.getAttribute("aria-label")).toContain("1,480 interactions, 21,400 reach");
    slot.focus();
    await waitFor(() => expect(tooltipPanel()).not.toBeNull());
    const panel = tooltipPanel()!;
    await expect(panel).toHaveTextContent("6.9%");
    await expect(panel.querySelectorAll("[data-tooltip-lines='end'] > span")).toHaveLength(2);
  },
};

/** 1, 2, 12 and 120 bars at barMaxWidth 48: few bars stay 48px and centred; padded slots draw no bar or label. */
export const MaxWidthCentredAndPadded: Story = {
  render: () => <BarMaxWidthReference />,
  play: async ({ canvasElement }) => {
    await chartReady(canvasElement, 4);
    const figures = [...canvasElement.querySelectorAll<HTMLElement>("figure[data-bar-count]")];
    const charts = figures.map((figure) => figure.querySelector<SVGSVGElement>("svg[role='group']")!);
    const [one, two, twelve, many] = charts;

    // One post in the middle of seven slots: a 48px bar centred on the plot, one label, the line edge to edge.
    const plotCentre = (chart: SVGSVGElement) => {
      const slots = chart.querySelectorAll<SVGRectElement>("[data-bar-slot]");
      const first = barGeometry(chart, 0);
      const last = barGeometry(chart, slots.length - 1);
      return (first.slotCentre - first.slotWidth / 2 + last.slotCentre + last.slotWidth / 2) / 2;
    };
    const oneBar = barGeometry(one!, 3);
    await expect(oneBar.barWidth).toBe(Math.min(48, oneBar.slotWidth - 2));
    await expect(Math.abs(oneBar.barCentre - plotCentre(one!))).toBeLessThan(0.01);
    await expect(one!.querySelectorAll("[data-chart-bars] rect")).toHaveLength(1);
    await expect(one!.querySelector("pattern")).toBeNull();
    const oneLabels = [...one!.querySelectorAll(".visx-axis-bottom text")].map((text) => text.textContent);
    await expect(oneLabels).toEqual(["#1"]);

    // Two posts in six slots: both bars centred on their slots, the pair centred on the plot, two labels centred.
    const a = barGeometry(two!, 2);
    const b = barGeometry(two!, 3);
    await expect(Math.abs(a.barCentre - a.slotCentre)).toBeLessThan(0.01);
    await expect(Math.abs((a.barCentre + b.barCentre) / 2 - plotCentre(two!))).toBeLessThan(0.01);
    const twoLabels = [...two!.querySelectorAll<SVGTextElement>(".visx-axis-bottom text")];
    await expect(twoLabels.map((text) => text.textContent)).toEqual(["#1", "#2"]);
    for (const text of twoLabels) {
      await expect(text.getAttribute("text-anchor")).toBe("middle");
    }

    // Twelve and 120: a 2px gap between bars (the slot sets the width), never over 48px.
    const twelveBar = barGeometry(twelve!, 4);
    await expect(twelveBar.barWidth).toBe(Math.min(48, twelveBar.slotWidth - 2));
    const manyBar = barGeometry(many!, 60);
    await expect(manyBar.barWidth).toBeCloseTo(Math.max(1, manyBar.slotWidth - 2), 5);
    await expect(many!.querySelectorAll("[data-chart-bars] rect")).toHaveLength(120);
  },
};

/** A bar chart without the new options draws as before: grey bars, the default gap, the last label centred on its bar. */
export const DefaultsUnchanged: Story = {
  render: () => <DailyBarsDemo />,
  play: async ({ canvasElement }) => {
    await chartReady(canvasElement);
    const chart = canvasElement.querySelector<SVGSVGElement>("svg[role='group']")!;
    const bar = chart.querySelector<SVGRectElement>("[data-bar-tone='default']")!;
    await expect(bar).toHaveAttribute("fill", "var(--color-border-control)");
    const { barWidth, slotWidth } = barGeometry(chart, Number(bar.getAttribute("data-bar-index")));
    await expect(barWidth).toBeCloseTo(slotWidth - Math.min(8, Math.max(1, slotWidth * 0.15)), 5);
    const labels = [...chart.querySelectorAll<SVGTextElement>(".visx-axis-bottom text")];
    await expect(labels.at(-1)!.getAttribute("text-anchor")).toBe("middle");
  },
};

const unpaddedConfig: ChartSeriesConfig = {
  reach: chartBarSeriesEntry("Reach per post", { barFill: "series", color: chartSeriesColor(0) }),
  typical: chartReferenceSeriesEntry("Typical (median)", { extendToEdges: true }),
};

/** One and two posts with no padding: 48px bars centred on their slots, the median edge to edge, no extra stops. */
export const UnpaddedFewPostsFullWidthReference: Story = {
  render: () => (
    <div className="flex w-[720px] flex-col gap-6">
      {[1, 2].map((count) => (
        <div key={count} data-count={count}>
          <button type="button">{`Before ${count}`}</button>
          <Chart.Cartesian
            data={Array.from({ length: count }, (_, index) => ({
              date: new Date(2026, 0, 1 + index),
              reach: 9000 + index * 3000,
              typical: 10500,
            }))}
            config={unpaddedConfig}
            seriesKeys={["reach", "typical"]}
            minHeight={180}
            animate="none"
            barMaxWidth={48}
            barGap={2}
            aria-label={`Reach for ${count} posts`}
          />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await chartReady(canvasElement, 2);
    for (const count of [1, 2]) {
      const chart = canvasElement.querySelector<SVGSVGElement>(`[data-count="${count}"] svg[role='group']`)!;
      await expect(chart.querySelectorAll("[data-bar-slot]")).toHaveLength(count);
      await expect(chart.querySelectorAll("[tabindex]")).toHaveLength(count);
      const slotRects = [...chart.querySelectorAll<SVGRectElement>("[data-bar-slot]")];
      const plotLeft = Number(slotRects[0]!.getAttribute("x")) - 1;
      const last = slotRects.at(-1)!;
      const plotRight = Number(last.getAttribute("x")) - 1 + Number(last.getAttribute("width")) + 2;
      for (let index = 0; index < count; index++) {
        const { slotCentre, barCentre, barWidth } = barGeometry(chart, index);
        await expect(barWidth).toBe(48);
        await expect(Math.abs(slotCentre - barCentre)).toBeLessThan(0.01);
      }
      const line = chart.querySelector<SVGPathElement>("[data-series-variant='reference']")!.getBBox();
      await expect(Math.abs(line.x - plotLeft)).toBeLessThan(0.5);
      await expect(Math.abs(line.x + line.width - plotRight)).toBeLessThan(0.5);

      // The keyboard reaches the posts only; Tab leaves after them.
      await userEvent.click(canvas.getByRole("button", { name: `Before ${count}` }));
      await userEvent.tab();
      await expect(document.activeElement?.getAttribute("data-bar-slot")).toBe("0");
      await userEvent.keyboard("{End}");
      await expect(document.activeElement?.getAttribute("data-bar-slot")).toBe(String(count - 1));
      await userEvent.keyboard("{Escape}");
    }
  },
};
