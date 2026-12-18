import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { DailyCountsDemo } from "../components/organisms/Chart/chartDailyCountsStory";
import { Chart } from "../components/organisms/Chart/Chart";
import { chartSeriesConfigFromTone } from "../lib/chartTheme";

/**
 * Browser interaction tests for **Chart.Cartesian** — missing labels per point, touch, and `curve`.
 * Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/ChartCartesian",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

type Plot = { chart: SVGSVGElement; hitRect: SVGRectElement; gutterLeft: number; plotWidth: number };

async function findPlot(canvasElement: HTMLElement): Promise<Plot> {
  const chart = await waitFor(() => {
    const svg = canvasElement.querySelector<SVGSVGElement>("svg[role='img']");
    if (svg == null) throw new Error("Chart not measured yet");
    return svg;
  });
  const hitRect = [...chart.querySelectorAll("rect")].find((rect) => rect.getAttribute("fill") === "transparent");
  if (hitRect == null) throw new Error("Hit area is missing");
  const gutterLeft = -Number(hitRect.getAttribute("x"));
  const plotWidth = Number(hitRect.getAttribute("width")) - gutterLeft - 12;
  return { chart, hitRect, gutterLeft, plotWidth };
}

/** Fire a pointer event over the plot at a fraction of its width (0 = first point, 1 = last). */
function pointerAt(
  { hitRect, gutterLeft, plotWidth }: Plot,
  type: "pointerdown" | "pointermove" | "pointerup" | "pointerleave" | "pointercancel",
  fraction: number,
  pointerType: "mouse" | "touch",
) {
  const box = hitRect.getBoundingClientRect();
  // React derives onPointerLeave from `pointerout` with the element left for, as a browser fires it.
  hitRect.dispatchEvent(
    new PointerEvent(type === "pointerleave" ? "pointerout" : type, {
      bubbles: true,
      relatedTarget: type === "pointerleave" ? document.body : null,
      clientX: box.left + gutterLeft + plotWidth * fraction,
      clientY: box.top + box.height / 2,
      pointerType,
      pointerId: pointerType === "touch" ? 7 : 1,
      isPrimary: true,
    }),
  );
}

const tooltipLabel = () => document.querySelector<HTMLElement>("[data-tooltip-name]")?.closest("ul")?.previousElementSibling;
const tooltipText = () => tooltipLabel()?.parentElement?.textContent ?? "";
const tooltipOpen = () => tooltipLabel() != null;

/** Day `index` of the 14 daily points as a plot fraction. */
const day = (index: number) => index / 13;

export const MissingLabelPerPoint: Story = {
  name: "missingLabel per point — a gap day and a pending day keep the series row with their own text",
  render: () => <DailyCountsDemo />,
  play: async ({ canvasElement }) => {
    const plot = await findPlot(canvasElement);

    pointerAt(plot, "pointermove", day(0), "mouse");
    await waitFor(() => expect(tooltipText()).toContain("New followers3"));

    // Dec 5: nothing plotted at all — the tooltip still opens with the series row and its text.
    pointerAt(plot, "pointermove", day(4), "mouse");
    await waitFor(() => expect(tooltipText()).toContain("Dec 5, 2026"));
    expect(tooltipText()).toContain("New followersNo data");

    // Dec 14: after the last reported day.
    pointerAt(plot, "pointermove", day(13), "mouse");
    await waitFor(() => expect(tooltipText()).toContain("Dec 14, 2026"));
    expect(tooltipText()).toContain("New followersNot reported yet");

    pointerAt(plot, "pointerleave", day(13), "mouse");
    await waitFor(() => expect(tooltipOpen()).toBe(false));
  },
};

export const TouchOpensAndPins: Story = {
  name: "touch — a tap opens at the nearest day, a drag moves it, it stays after lifting, a tap outside or a scroll closes it",
  render: () => (
    <div className="w-[358px]">
      <DailyCountsDemo />
      <button type="button" className="mt-4">
        Outside
      </button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const plot = await findPlot(canvasElement);
    // Vertical swipes stay with the page, sideways drags with the plot: the host carries the touch-action (SVG shapes
    // can't), and nothing between the plot and the host turns it back off.
    // The nearest element above the plot that sets one is the chart's host; touch-action is not inherited, the
    // browser intersects it along the path, so every element in between must leave it at auto.
    let host: Element | null = plot.hitRect;
    while (host != null && getComputedStyle(host).touchAction === "auto") host = host.parentElement;
    expect(host).not.toBeNull();
    expect(getComputedStyle(host!).touchAction).toBe("pan-y pinch-zoom");
    expect(host!.contains(plot.chart)).toBe(true);
    expect(canvasElement.contains(host)).toBe(true);

    // A tap: down then up then leave, no move in between.
    pointerAt(plot, "pointerdown", day(2), "touch");
    pointerAt(plot, "pointerup", day(2), "touch");
    pointerAt(plot, "pointerleave", day(2), "touch");
    await waitFor(() => expect(tooltipText()).toContain("Dec 3, 2026"));
    // Still open a moment later — lifting the finger does not close it.
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(tooltipText()).toContain("Dec 3, 2026");

    // A drag along the plot moves it.
    pointerAt(plot, "pointerdown", day(6), "touch");
    pointerAt(plot, "pointermove", day(7), "touch");
    await waitFor(() => expect(tooltipText()).toContain("Dec 8, 2026"));
    pointerAt(plot, "pointerup", day(7), "touch");
    pointerAt(plot, "pointerleave", day(7), "touch");

    // A tap outside closes it.
    const outside = canvasElement.querySelector("button")!;
    outside.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "touch" }));
    await waitFor(() => expect(tooltipOpen()).toBe(false));

    // A scroll closes it.
    pointerAt(plot, "pointerdown", day(1), "touch");
    await waitFor(() => expect(tooltipText()).toContain("Dec 2, 2026"));
    window.dispatchEvent(new Event("scroll"));
    await waitFor(() => expect(tooltipOpen()).toBe(false));

    // The browser taking a vertical pan cancels the pointer — that closes it too.
    pointerAt(plot, "pointerdown", day(1), "touch");
    await waitFor(() => expect(tooltipOpen()).toBe(true));
    pointerAt(plot, "pointercancel", day(1), "touch");
    await waitFor(() => expect(tooltipOpen()).toBe(false));
  },
};

const curveConfig = chartSeriesConfigFromTone("count", "Count", "primary");
const curveData = [2, 5, 1, 4].map((count, index) => ({ date: new Date(2026, 11, 1 + index), count }));

export const Curve: Story = {
  name: "curve — monotone (default) draws cubic segments, linear draws straight ones",
  render: () => (
    <div className="flex w-[480px] flex-col gap-4">
      <div data-curve="default">
        <Chart.Cartesian data={curveData} config={curveConfig} seriesKeys={["count"]} animate="none" minHeight={160} />
      </div>
      <div data-curve="linear">
        <Chart.Cartesian
          data={curveData}
          config={curveConfig}
          seriesKeys={["count"]}
          curve="linear"
          animate="none"
          minHeight={160}
        />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const linePath = async (selector: string) =>
      waitFor(() => {
        const path = [...canvasElement.querySelectorAll(`${selector} svg path`)].find(
          (node) => node.getAttribute("fill") === "none" || node.getAttribute("stroke") !== "transparent",
        );
        const d = path?.getAttribute("d");
        if (d == null || d === "") throw new Error("Line not drawn yet");
        return d;
      });
    expect(await linePath("[data-curve='default']")).toMatch(/C/);
    const linear = await linePath("[data-curve='linear']");
    expect(linear).not.toMatch(/C/);
    expect(linear.match(/L/g)?.length).toBe(3);
  },
};
