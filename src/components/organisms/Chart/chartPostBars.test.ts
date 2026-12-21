import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import {
  chartBarSeriesEntry,
  chartFormatSeriesValue,
  chartReferenceSeriesEntry,
  chartSeriesDisplayColor,
  chartTooltipItemsFromConfig,
  chartUiTokens,
} from "../../../lib/chartTheme";
import { chartCartesianBarGap, chartCartesianBarWidth } from "./chartCartesianBars";
import {
  chartCartesianReferencePoints,
  chartCartesianSplitTooltipLines,
  chartCartesianTooltipItems,
  chartCartesianTooltipLineTexts,
} from "./chartCartesianSeries";

const yAccessor = (point: Record<string, unknown>, key: string) =>
  typeof point[key] === "number" ? (point[key] as number) : Number.NaN;

describe("bar width options", () => {
  it("keeps the default gap and width without options", () => {
    expect(chartCartesianBarGap(30)).toBeCloseTo(4.5);
    expect(chartCartesianBarWidth(30)).toBeCloseTo(25.5);
    expect(chartCartesianBarWidth(30, 2, {})).toBeCloseTo(12.75);
  });

  it("caps each bar at maxWidth", () => {
    expect(chartCartesianBarWidth(800, 1, { maxWidth: 48 })).toBe(48);
    expect(chartCartesianBarWidth(800, 2, { maxWidth: 48 })).toBe(48);
    expect(chartCartesianBarWidth(30, 1, { maxWidth: 48 })).toBeCloseTo(25.5);
    // A zero, negative or non-finite cap is ignored.
    expect(chartCartesianBarWidth(30, 1, { maxWidth: 0 })).toBeCloseTo(25.5);
    expect(chartCartesianBarWidth(30, 1, { maxWidth: Number.NaN })).toBeCloseTo(25.5);
  });

  it("takes a fixed gap, never below 0 and always leaving the bar 1px", () => {
    expect(chartCartesianBarGap(30, 2)).toBe(2);
    expect(chartCartesianBarWidth(30, 1, { gap: 2 })).toBe(28);
    expect(chartCartesianBarGap(30, 0)).toBe(0);
    expect(chartCartesianBarGap(30, -4)).toBe(0);
    expect(chartCartesianBarGap(2.5, 2)).toBe(1.5);
    expect(chartCartesianBarWidth(2.5, 1, { gap: 2 })).toBe(1);
    expect(chartCartesianBarWidth(7.5, 1, { gap: 2, maxWidth: 48 })).toBe(5.5);
  });
});

describe("barFill", () => {
  it("draws a bar series in the bar grey by default and in its colour with barFill series", () => {
    expect(chartSeriesDisplayColor(chartBarSeriesEntry("Reach"))).toBe(chartUiTokens.bar);
    expect(chartSeriesDisplayColor({ ...chartBarSeriesEntry("Reach"), color: "red" })).toBe(chartUiTokens.bar);
    const series = chartBarSeriesEntry("Reach", { barFill: "series", color: "var(--color-chart-categorical-1)" });
    expect(series).toMatchObject({ variant: "bar", barFill: "series", color: "var(--color-chart-categorical-1)" });
    expect(chartSeriesDisplayColor(series)).toBe("var(--color-chart-categorical-1)");
  });

  it("leaves a reference series on the muted colour", () => {
    expect(chartSeriesDisplayColor({ ...chartReferenceSeriesEntry("Median"), barFill: "series" })).toBe(
      chartUiTokens.reference,
    );
  });
});

describe("valueFormat", () => {
  const percent = (value: number) => `${value.toFixed(1)}%`;
  const config = {
    rate: chartBarSeriesEntry("Engagement rate", { valueFormat: percent, missingLabel: "No reach" }),
    pooled: chartReferenceSeriesEntry("All posts together", { valueFormat: percent }),
    count: { label: "Posts", color: "red" },
  };

  it("formats each series' tooltip value, and keeps the default elsewhere", () => {
    const items = chartCartesianTooltipItems({
      point: { date: new Date(2026, 0, 1), rate: 6.0912, pooled: 6.14, count: 1234.567 },
      config,
      seriesKeys: ["rate", "pooled", "count"],
      yAccessor,
    });
    expect(items.map((item) => [item.key, item.value])).toEqual([
      ["rate", "6.1%"],
      ["count", (1234.567).toLocaleString(undefined, { maximumFractionDigits: 2 })],
      ["pooled", "6.1%"],
    ]);
  });

  it("keeps missingLabel for a missing value", () => {
    const items = chartCartesianTooltipItems({
      point: { date: new Date(2026, 0, 1), rate: null },
      config,
      seriesKeys: ["rate"],
      yAccessor,
    });
    expect(items[0]).toMatchObject({ value: "No reach", missing: true });
  });

  it("applies to chartTooltipItemsFromConfig and chartFormatSeriesValue", () => {
    expect(chartTooltipItemsFromConfig(config, { rate: 4.25 }, ["rate"])[0]!.value).toBe("4.3%");
    expect(chartFormatSeriesValue(undefined, 1200)).toBe((1200).toLocaleString(undefined, { maximumFractionDigits: 2 }));
  });
});

describe("tooltipLines", () => {
  it("puts plain lines under the rows and splits { start, end }", () => {
    expect(chartCartesianSplitTooltipLines("1.2x typical")).toEqual({ start: null, end: "1.2x typical" });
    expect(chartCartesianSplitTooltipLines(["a", "b"])).toEqual({ start: null, end: ["a", "b"] });
    expect(chartCartesianSplitTooltipLines(null)).toEqual({ start: null, end: null });
    expect(chartCartesianSplitTooltipLines({ start: ["Reel"], end: "1.2x" })).toEqual({ start: ["Reel"], end: "1.2x" });
    expect(chartCartesianSplitTooltipLines({ end: "x" })).toEqual({ start: null, end: "x" });
    const element = createElement("span", null, "custom");
    expect(chartCartesianSplitTooltipLines(element)).toEqual({ start: null, end: element });
  });

  it("reads the text lines for the bar's name, skipping elements and empty strings", () => {
    expect(chartCartesianTooltipLineTexts("Reel")).toEqual(["Reel"]);
    expect(chartCartesianTooltipLineTexts(["Reel", "", "Caption"])).toEqual(["Reel", "Caption"]);
    expect(chartCartesianTooltipLineTexts("")).toEqual([]);
    expect(chartCartesianTooltipLineTexts(null)).toEqual([]);
    expect(chartCartesianTooltipLineTexts(createElement("span", null, "x"))).toEqual([]);
  });
});

describe("reference extendToEdges", () => {
  const data = [0, 1, 2].map((index) => ({ date: new Date(2026, 0, 1 + index), value: index === 0 ? null : 10 }));
  const args = {
    data,
    innerWidth: 300,
    x: (point: { date: Date }) => 50 + point.date.getDate() * 50,
    y: () => 40,
    defined: (point: Record<string, unknown>) => typeof point.value === "number",
  };

  it("returns one point per data point by default (y null where missing)", () => {
    expect(chartCartesianReferencePoints({ ...args, extendToEdges: false })).toEqual([
      { x: 100, y: null },
      { x: 150, y: 40 },
      { x: 200, y: 40 },
    ]);
  });

  it("runs from the left edge to the right edge level with the first and last values", () => {
    expect(chartCartesianReferencePoints({ ...args, extendToEdges: true })).toEqual([
      { x: 0, y: 40 },
      { x: 150, y: 40 },
      { x: 200, y: 40 },
      { x: 300, y: 40 },
    ]);
  });

  it("spans the plot from a single value", () => {
    const one = chartCartesianReferencePoints({ ...args, data: [data[1]!], extendToEdges: true });
    expect(one).toEqual([
      { x: 0, y: 40 },
      { x: 150, y: 40 },
      { x: 300, y: 40 },
    ]);
  });

  it("adds no edge point on top of a point already at the edge, and nothing without values", () => {
    const atEdges = chartCartesianReferencePoints({
      ...args,
      data: [data[1]!, data[2]!],
      x: (point) => (point.date.getDate() === 2 ? 0 : 300),
      extendToEdges: true,
    });
    expect(atEdges).toEqual([
      { x: 0, y: 40 },
      { x: 300, y: 40 },
    ]);
    expect(chartCartesianReferencePoints({ ...args, data: [data[0]!], extendToEdges: true })).toEqual([
      { x: 100, y: null },
    ]);
  });
});

describe("Pattern — bars per post / rate per post Show code", () => {
  const stories = readFileSync(join(import.meta.dirname, "Chart.stories.tsx"), "utf8");
  const demo = readFileSync(join(import.meta.dirname, "chartPostBarsStory.tsx"), "utf8");
  const slice = (name: string, end: string) => {
    const start = stories.indexOf(`name: "${name}"`);
    expect(start).toBeGreaterThan(-1);
    return stories.slice(stories.indexOf("import {\n  Card,", start), stories.indexOf(end, start));
  };
  const reach = slice("Pattern — bars per post", "export const PostRateBars");
  const rate = slice("Pattern — rate per post", "export const BarMaxWidth");

  it("are whole modules with package imports and an exported component", () => {
    expect(reach).toContain('from "@thewhatmatters/wmds"');
    expect(reach).toContain("export function PostReachBars()");
    expect(rate).toContain("export function PostRateBars()");
  });

  it("mirror the live canvas", () => {
    for (const [code, lines] of [
      [
        reach,
        [
          'reach: chartBarSeriesEntry("Reach per post", { barFill: "series", color: chartSeriesColor(0) }),',
          "barMaxWidth={48}",
          "barGap={2}",
          "tooltipLabel={postedAt}",
          "extendToEdges: true,",
          "end: `${(postAt(point).reach / typical).toFixed(1)}x typical`,",
        ],
      ],
      [
        rate,
        [
          "valueFormat: percent,",
          'yTickFormat={(value) => `${value}%`}',
          "`${postAt(point).interactions.toLocaleString(\"en-US\")} interactions`,",
        ],
      ],
    ] as const) {
      for (const line of lines) {
        const unescaped = code.replace(/\\`/g, "`").replace(/\\\$\{/g, "${");
        expect(unescaped).toContain(line);
        expect(demo).toContain(line);
      }
    }
  });
});
