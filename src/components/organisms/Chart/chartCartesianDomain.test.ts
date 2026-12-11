import { describe, expect, it } from "vitest";
import { resolveChartCartesianYDomain } from "./chartCartesianDomain";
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
