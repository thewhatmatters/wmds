import { describe, expect, it } from "vitest";
import {
  chartReferenceSeriesEntry,
  chartResolveMissingLabel,
  chartSeriesConfigFromKeys,
  chartBarSeriesEntry,
  chartForcedDashed,
  chartForcedSeries,
  chartSeriesDisplayColor,
  chartTooltipItemsFromConfig,
  chartUiTokens,
  isChartReferenceSeries,
  type ChartSeriesConfig,
} from "../../../lib/chartTheme";
import type { ChartCartesianPoint } from "./chartCartesianContext";
import {
  chartCartesianDrawOrder,
  chartCartesianSeriesDate,
  chartCartesianTooltipItems,
  chartCartesianTooltipOrder,
  chartTooltipClampShift,
} from "./chartCartesianSeries";

const yAccessor = (point: ChartCartesianPoint, key: string): number => {
  const value = point[key];
  return typeof value === "number" ? value : Number.NaN;
};

const config: ChartSeriesConfig = {
  previous: chartReferenceSeriesEntry("Previous 30 days", {
    dateKey: "previousDate",
    missingLabel: "Not reported yet",
  }),
  ...chartSeriesConfigFromKeys([{ key: "reach", label: "Daily reach" }]),
};

describe("reference series entry", () => {
  it("draws in the muted text colour whatever its color says", () => {
    expect(config.previous!.color).toBe(chartUiTokens.reference);
    expect(chartSeriesDisplayColor({ ...config.previous!, color: "red" })).toBe("var(--color-text-placeholder)");
    expect(chartSeriesDisplayColor(config.reach)).toBe(config.reach!.color);
    expect(chartSeriesDisplayColor(undefined)).toBe(chartUiTokens.axis);
  });

  it("is only a reference with variant reference", () => {
    expect(isChartReferenceSeries(config.previous)).toBe(true);
    expect(isChartReferenceSeries(config.reach)).toBe(false);
    expect(isChartReferenceSeries({ label: "a", color: "b", variant: "default" })).toBe(false);
  });
});

describe("chartCartesianDrawOrder", () => {
  it("draws references first (under), keeping seriesKeys order otherwise", () => {
    expect(chartCartesianDrawOrder(["reach", "previous"], config)).toEqual(["previous", "reach"]);
    expect(chartCartesianDrawOrder(["a", "b", "c"], {})).toEqual(["a", "b", "c"]);
  });

  it("lists references last in the tooltip", () => {
    expect(chartCartesianTooltipOrder(["previous", "reach"], config)).toEqual(["reach", "previous"]);
  });
});

describe("chartCartesianSeriesDate", () => {
  it("reads a valid Date from dateKey only", () => {
    const date = new Date(2026, 10, 1);
    expect(chartCartesianSeriesDate({ date, previousDate: date }, config, "previous")).toBe(date);
    expect(chartCartesianSeriesDate({ date, previousDate: new Date(Number.NaN) }, config, "previous")).toBeNull();
    expect(chartCartesianSeriesDate({ date }, config, "previous")).toBeNull();
    expect(chartCartesianSeriesDate({ date, previousDate: date }, config, "reach")).toBeNull();
  });
});

describe("chartCartesianTooltipItems", () => {
  const date = new Date(2026, 11, 2);
  const previousDate = new Date(2026, 10, 2);

  it("lists the main value, then the reference with its own date and the dashed mark", () => {
    const items = chartCartesianTooltipItems({
      point: { date, previousDate, reach: 1200, previous: 900 },
      config,
      seriesKeys: ["reach", "previous"],
      yAccessor,
      periodKind: "month",
    });
    expect(items.map((item) => item.key)).toEqual(["reach", "previous"]);
    expect(items[0]).toEqual({ key: "reach", label: "Daily reach", color: config.reach!.color, value: "1,200", forcedSeries: "1" });
    expect(items[1]).not.toHaveProperty("forcedSeries");
    expect(items[1]).toMatchObject({
      key: "previous",
      label: "Previous 30 days",
      color: "var(--color-text-placeholder)",
      value: "900",
      indicator: "dashed",
    });
    expect(items[1]!.detail).toMatch(/Nov/);
    expect(items[1]!.missing).toBeUndefined();
  });

  it("shows missingLabel in place of a missing value, and drops a missing value without one", () => {
    const withLabel: ChartSeriesConfig = {
      ...config,
      reach: { ...config.reach!, missingLabel: "Not reported yet" },
    };
    const point = { date, previousDate, reach: null, previous: null };

    expect(
      chartCartesianTooltipItems({ point, config: withLabel, seriesKeys: ["reach", "previous"], yAccessor }),
    ).toMatchObject([
      { key: "reach", value: "Not reported yet", missing: true },
      { key: "previous", value: "Not reported yet", missing: true },
    ]);

    expect(
      chartCartesianTooltipItems({ point, config, seriesKeys: ["reach", "previous"], yAccessor }).map(
        (item) => item.key,
      ),
    ).toEqual(["previous"]);
  });

  it("takes missingLabel as a function of the point: its text per day, or no row for null", () => {
    const reportedThrough = new Date(2026, 10, 20);
    const byDay: ChartSeriesConfig = {
      reach: {
        ...config.reach!,
        missingLabel: (point, key) => {
          expect(key).toBe("reach");
          if (point.skip === 1) return null;
          return point.date > reportedThrough ? "Not reported yet" : "No data";
        },
      },
    };
    const rows = (point: ChartCartesianPoint) =>
      chartCartesianTooltipItems({ point, config: byDay, seriesKeys: ["reach"], yAccessor });

    expect(rows({ date: new Date(2026, 10, 19), reach: null })).toMatchObject([
      { key: "reach", value: "No data", missing: true },
    ]);
    expect(rows({ date: new Date(2026, 10, 21), reach: null })).toMatchObject([
      { key: "reach", value: "Not reported yet", missing: true },
    ]);
    expect(rows({ date: new Date(2026, 10, 19), reach: null, skip: 1 })).toEqual([]);
    // A defined value never asks for a label.
    expect(rows({ date: new Date(2026, 10, 21), reach: 12 })).toMatchObject([{ value: "12" }]);
    expect(rows({ date: new Date(2026, 10, 21), reach: 12 })[0]!.missing).toBeUndefined();
  });

  it("resolves a missing label from a string, a function, or nothing", () => {
    const point = { date, reach: null };
    expect(chartResolveMissingLabel("Pending", point, "reach")).toBe("Pending");
    expect(chartResolveMissingLabel(() => "No data", point, "reach")).toBe("No data");
    expect(chartResolveMissingLabel(() => undefined, point, "reach")).toBeNull();
    expect(chartResolveMissingLabel(() => null, point, "reach")).toBeNull();
    expect(chartResolveMissingLabel("", point, "reach")).toBeNull();
    expect(chartResolveMissingLabel(undefined, point, "reach")).toBeNull();
  });

  it("matches chartTooltipItemsFromConfig for charts without the new fields", () => {
    const plain = chartSeriesConfigFromKeys([
      { key: "a", label: "A" },
      { key: "b", label: "B" },
    ]);
    const point = { date, a: 1234.5, b: null };
    expect(chartCartesianTooltipItems({ point, config: plain, seriesKeys: ["a", "b"], yAccessor })).toEqual(
      chartTooltipItemsFromConfig(plain, { a: 1234.5 }, ["a"]),
    );
  });
});

describe("chartForcedSeries", () => {
  it("numbers the lines in the config's order, past bars and references", () => {
    const five = {
      ...config,
      bars: chartBarSeriesEntry("Bars"),
      ...chartSeriesConfigFromKeys(["b", "c", "d"].map((key) => ({ key, label: key }))),
    };
    const places = Object.keys(five).map((key) => chartForcedSeries(five, key));
    expect(places.filter((place) => place != null && place !== "bar")).toEqual(["1", "2", "3", "4"]);
    expect(chartForcedSeries(five, "bars")).toBe("bar");
    expect(chartForcedSeries(five, "previous")).toBeUndefined();
    expect(["bar", "1", "2", "3", undefined].map(chartForcedDashed)).toEqual([false, false, false, true, false]);
  });
});

describe("chartTooltipClampShift", () => {
  it("leaves a panel that fits where it is", () => {
    expect(chartTooltipClampShift(40, 120, 0, 300)).toBe(0);
  });

  it("pulls a panel back from either edge", () => {
    expect(chartTooltipClampShift(250, 120, 0, 300)).toBe(-70);
    expect(chartTooltipClampShift(-30, 120, 0, 300)).toBe(30);
  });

  it("aligns a panel wider than the range to its start", () => {
    expect(chartTooltipClampShift(100, 320, 0, 300)).toBe(-100);
  });
});
