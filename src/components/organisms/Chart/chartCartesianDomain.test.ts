import { scaleLinear } from "@visx/scale";
import { describe, expect, it } from "vitest";
import { chartCartesianYTicks, resolveChartCartesianYDomain } from "./chartCartesianDomain";
import { chartFormatAxisTick } from "../../../lib/chartTheme";
import type { ChartCartesianPoint } from "./chartCartesianContext";

const followers: ChartCartesianPoint[] = [
  { date: new Date(2026, 6, 1), followers: 14_100 },
  { date: new Date(2026, 8, 1), followers: 15_600 },
  { date: new Date(2026, 11, 1), followers: 18_400 },
];
const y = (point: ChartCartesianPoint, key: string) => Number(point[key]);

describe("Chart.Cartesian y domain", () => {
  it("starts at 0 by default, with room above the top value", () => {
    const [min, max] = resolveChartCartesianYDomain(followers, ["followers"], y);
    expect(min).toBe(0);
    expect(max).toBeCloseTo(18_400 * 1.08);
  });

  it('"data" fits the values, so a followers line is not flat against the top', () => {
    const [min, max] = resolveChartCartesianYDomain(followers, ["followers"], y, "data");
    expect(min).toBeGreaterThan(13_000);
    expect(min).toBeLessThan(14_100);
    expect(max).toBeGreaterThan(18_400);
    expect(max).toBeLessThan(19_000);
  });

  it('"data" never puts a positive series below 0, and gives one value room', () => {
    const small = [{ date: new Date(), n: 1 }, { date: new Date(), n: 2 }];
    expect(resolveChartCartesianYDomain(small, ["n"], y, "data")[0]).toBeGreaterThanOrEqual(0);
    const flat = [{ date: new Date(), n: 500 }];
    const [low, high] = resolveChartCartesianYDomain(flat, ["n"], y, "data");
    expect(low).toBeLessThan(500);
    expect(high).toBeGreaterThan(500);
  });

  it("takes fixed ends, and skips missing points", () => {
    expect(resolveChartCartesianYDomain(followers, ["followers"], y, [10_000, 20_000])).toEqual([10_000, 20_000]);
    const gaps = [{ date: new Date(), n: null }, { date: new Date(), n: 40 }];
    expect(resolveChartCartesianYDomain(gaps, ["n"], (p, k) => (p[k] == null ? Number.NaN : Number(p[k])), "data")[1]).toBeGreaterThan(40);
    expect(resolveChartCartesianYDomain([], ["n"], y, "data")).toEqual([0, 1]);
  });
});

describe("Chart.Cartesian left labels and their lines", () => {
  /** The labels and lines a chart of these series draws, on its own scale. */
  function drawn(series: Record<string, (number | null)[]>, { yDomain, ownFormat = false }: { yDomain?: "data" | [number, number]; ownFormat?: boolean } = {}) {
    const keys = Object.keys(series);
    const data = series[keys[0]!]!.map((_, index) => ({
      date: new Date(2026, 6, 1 + index),
      ...Object.fromEntries(keys.map((key) => [key, series[key]![index]])),
    })) as ChartCartesianPoint[];
    const read = (point: ChartCartesianPoint, key: string) => (typeof point[key] === "number" ? (point[key] as number) : Number.NaN);
    const scale = scaleLinear<number>({ domain: resolveChartCartesianYDomain(data, keys, read, yDomain), range: [200, 0], nice: true });
    const ticks = chartCartesianYTicks({ scale, data, seriesKeys: keys, yAccessor: read, ownFormat });
    return { labels: ticks.labels.map(chartFormatAxisTick).join(" "), lines: ticks.lines, all: scale.ticks(10), usual: scale.ticks(5) };
  }

  it.each([
    [[0, 1, 0], "0 1", [0, 1]],
    [[1, 2, 0], "0 1 2", [0, 1, 2]],
    [[3, 1, null], "0 1 2 3", [0, 1, 2, 3]],
    [[0, 0, 0], "0 1", [0, 1]],
    [[null, null], "0 1", [0, 1]],
  ])("whole values %j: a whole number once each, a line only at each", (values, labels, lines) => {
    const chart = drawn({ posts: values });
    expect(chart.labels).toBe(labels);
    expect(chart.lines).toEqual(lines);
  });

  it("whole values on their own range, also below 0 and from 10,000", () => {
    expect(drawn({ posts: [2, 3, 4] }, { yDomain: "data" }).labels).toBe("2 3 4");
    expect(drawn({ change: [-1, 0, 1] }, { yDomain: "data" }).labels).toBe("-1 0 1");
    expect(drawn({ followers: [10_001, 10_002] }, { yDomain: "data" }).labels).toBe("10.001K 10.002K");
  });

  it.each([[[4, 2]], [[5, 1]], [[7, 3]], [[8, 0]], [[12, 5]], [[4_200, 900]]])("whole values %j had right labels: nothing changes, the half lines too", (values) => {
    const chart = drawn({ posts: values });
    expect(chart.labels).toBe(chart.usual.map(chartFormatAxisTick).join(" "));
    expect(chart.lines).toEqual(chart.all);
  });

  it.each([
    [[0.4, 0.92], "0 0.2 0.4 0.6 0.8 1"],
    [[0.1, 0.35], "0 0.1 0.2 0.3 0.4"],
    [[0.01, 0.055], "0 0.01 0.02 0.03 0.04 0.05 0.06"],
    [[1.5, 2.3], "0 0.5 1 1.5 2 2.5"],
  ])("values with decimals %j: each label says its line, and every line stays", (values, labels) => {
    const chart = drawn({ rate: values });
    expect(chart.labels).toBe(labels);
    expect(chart.lines).toEqual(chart.all);
  });

  it("one series with decimals is enough: a comparison or an average line counts too", () => {
    const chart = drawn({ posts: [1, 0, 1], typical: [0.7, 0.7, 0.7] });
    expect(chart.labels).toBe("0 0.2 0.4 0.6 0.8 1");
    expect(chart.lines).toEqual(chart.all);
  });

  it("an app's own yTickFormat keeps its labels and lines", () => {
    const chart = drawn({ posts: [0, 1] }, { ownFormat: true });
    expect(chart.labels).toBe("0 0.2 0.4 0.6 0.8 1");
    expect(chart.lines).toEqual(chart.all);
  });

  it("a fixed range with no whole number in it keeps its labels, so the chart isn't left without any", () => {
    expect(drawn({ posts: [0, 1] }, { yDomain: [0.2, 0.8] }).labels).toBe("0.2 0.3 0.4 0.5 0.6 0.7 0.8");
  });
});
