import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { chartBarSeriesEntry, chartReferenceSeriesEntry, chartSeriesDisplayColor, chartUiTokens } from "../../../lib/chartTheme";
import {
  chartCartesianBarDomain,
  chartCartesianBarGap,
  chartCartesianBarKeys,
  chartCartesianBarSlotWidth,
  chartCartesianBarStep,
  chartCartesianBarWidth,
} from "./chartCartesianBars";
import { chartCartesianTooltipItems } from "./chartCartesianSeries";

const day = (n: number) => new Date(2026, 7, 5 + n);
const data = Array.from({ length: 30 }, (_, index) => ({ date: day(index), reach: index < 3 ? null : 100 + index }));
const x = (point: { date: Date }) => point.date;

describe("bar geometry", () => {
  it("steps by the data's spacing, daily or weekly", () => {
    expect(chartCartesianBarStep(data, x)).toBe(24 * 60 * 60 * 1000);
    const weeks = Array.from({ length: 4 }, (_, index) => ({ date: new Date(2026, 8, 7 + index * 7) }));
    expect(chartCartesianBarStep(weeks, x)).toBe(7 * 24 * 60 * 60 * 1000);
    expect(chartCartesianBarStep([data[0]!], x)).toBe(24 * 60 * 60 * 1000);
  });

  it("pads the domain by half a step at each end", () => {
    const [start, end] = chartCartesianBarDomain(data, x);
    expect(start.getTime()).toBe(day(0).getTime() - 12 * 60 * 60 * 1000);
    expect(end.getTime()).toBe(day(29).getTime() + 12 * 60 * 60 * 1000);
  });

  it("gives each point an equal slot and leaves a gap between bars", () => {
    expect(chartCartesianBarSlotWidth(900, 30)).toBe(30);
    expect(chartCartesianBarGap(30)).toBeCloseTo(4.5);
    expect(chartCartesianBarGap(4)).toBe(1);
    expect(chartCartesianBarGap(200)).toBe(8);
    expect(chartCartesianBarWidth(30)).toBeCloseTo(25.5);
    expect(chartCartesianBarWidth(30, 2)).toBeCloseTo(12.75);
    expect(chartCartesianBarWidth(0.5)).toBe(1);
  });
});

describe("bar series", () => {
  const config = {
    reach: chartBarSeriesEntry("Reach per day", { missingLabel: "No numbers yet" }),
    previous: chartReferenceSeriesEntry("Previous 30 days"),
  };

  it("finds the bar keys in order", () => {
    expect(chartCartesianBarKeys(["previous", "reach"], config)).toEqual(["reach"]);
  });

  it("draws in the bar grey and keys as a square in the tooltip", () => {
    expect(chartSeriesDisplayColor(config.reach)).toBe(chartUiTokens.bar);
    const items = chartCartesianTooltipItems({
      point: { date: day(4), reach: 104, previous: 90 },
      config,
      seriesKeys: ["reach", "previous"],
      yAccessor: (point, key) => (typeof point[key] === "number" ? (point[key] as number) : Number.NaN),
    });
    expect(items.map((item) => item.indicator)).toEqual(["square", "dashed"]);
  });
});

describe("Pattern — daily bars Show code", () => {
  const stories = readFileSync(join(import.meta.dirname, "Chart.stories.tsx"), "utf8");
  const demo = readFileSync(join(import.meta.dirname, "chartBarsStory.tsx"), "utf8");
  const start = stories.indexOf('name: "Pattern — daily bars"');
  const showCode = stories.slice(stories.indexOf("import {\n  Card,", start), stories.indexOf("export const WeeklyBars"));

  it("is a whole module with package imports and an exported component", () => {
    expect(start).toBeGreaterThan(-1);
    expect(showCode).toContain('from "@thewhatmatters/wmds"');
    expect(showCode).toContain("export function DailyBars()");
  });

  it("mirrors the live canvas", () => {
    for (const line of [
      'reach: chartBarSeriesEntry("Reach per day", { missingLabel: "No numbers yet" }),',
      "const postsByDay: Record<number, number> = { 6: 1, 10: 1, 14: 2, 19: 1, 23: 1 };",
      "barTone={barTone}",
      "pointLabel={pointLabel}",
      '<Chart.Legend config={config} keys={["reach", "previous"]} />',
    ]) {
      expect(showCode).toContain(line);
      expect(demo).toContain(line);
    }
  });
});
