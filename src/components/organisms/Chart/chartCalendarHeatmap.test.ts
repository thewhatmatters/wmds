import { describe, expect, it } from "vitest";
import {
  buildCalendarHeatmap,
  calendarDate,
  calendarDayNumber,
  calendarHeatmapLevel,
  calendarHeatmapNextDate,
} from "./chartCalendarHeatmapModel";

describe("calendar heatmap model", () => {
  it("round-trips calendar dates without a time zone", () => {
    expect(calendarDate(calendarDayNumber("2026-03-08"))).toBe("2026-03-08");
    expect(calendarDayNumber("1970-01-02")).toBe(1);
  });

  it("steps values into five levels from the thresholds", () => {
    expect([0, 1, 2, 3, 4, 9].map((value) => calendarHeatmapLevel(value))).toEqual([0, 1, 2, 3, 4, 4]);
    expect(calendarHeatmapLevel(5, [2, 4, 6, 8])).toBe(2);
  });

  it("puts weeks in columns and weekdays in rows, Sunday first by default", () => {
    // 2026-08-20 is a Thursday.
    const model = buildCalendarHeatmap({ days: [{ date: "2026-08-20", value: 3 }], start: "2026-08-16", end: "2026-08-29" });
    const thursday = model.cells.find((cell) => cell.date === "2026-08-20")!;
    expect(thursday).toMatchObject({ week: 0, weekday: 4, level: 3 });
    expect(model.cells.find((cell) => cell.date === "2026-08-23")).toMatchObject({ week: 1, weekday: 0, value: 0 });
    expect(model.weeks.map((week) => [week.start, week.total])).toEqual([["2026-08-16", 3], ["2026-08-23", 0]]);
  });

  it("starts weeks on Monday when asked, and keeps a partial first week", () => {
    const model = buildCalendarHeatmap({ days: [], start: "2026-08-20", end: "2026-08-24", weekStartsOn: 1 });
    expect(model.weeks[0]).toMatchObject({ start: "2026-08-17", end: "2026-08-23" });
    expect(model.weeks[0]!.days.map((day) => day.date)).toEqual(["2026-08-20", "2026-08-21", "2026-08-22", "2026-08-23"]);
    expect(model.cells.find((cell) => cell.date === "2026-08-24")).toMatchObject({ week: 1, weekday: 0 });
  });

  it("labels months over the week holding the 1st, and drops a crowded opening label", () => {
    const model = buildCalendarHeatmap({ days: [], start: "2026-01-28", end: "2026-04-30" });
    expect(model.months.map((month) => month.month)).toEqual(["2026-02-01", "2026-03-01", "2026-04-01"]);
    const roomy = buildCalendarHeatmap({ days: [], start: "2026-01-04", end: "2026-02-28" });
    expect(roomy.months.map((month) => [month.month, month.week])).toEqual([["2026-01-01", 0], ["2026-02-01", 4]]);
  });

  it("sums repeated days", () => {
    const model = buildCalendarHeatmap({ days: [{ date: "2026-08-20", value: 1 }, { date: "2026-08-20", value: 2 }] });
    expect(model.cells).toHaveLength(1);
    expect(model.cells[0]).toMatchObject({ value: 3, level: 3 });
  });

  it("moves focus by day and week and stays in range", () => {
    const [start, end] = ["2026-08-02", "2026-08-29"];
    expect(calendarHeatmapNextDate("ArrowRight", "2026-08-20", start, end)).toBe("2026-08-27");
    expect(calendarHeatmapNextDate("ArrowRight", "2026-08-27", start, end)).toBe("2026-08-29");
    expect(calendarHeatmapNextDate("ArrowUp", "2026-08-02", start, end)).toBe("2026-08-02");
    expect(calendarHeatmapNextDate("Home", "2026-08-20", start, end)).toBe("2026-08-06");
    expect(calendarHeatmapNextDate("End", "2026-08-06", start, end)).toBe("2026-08-27");
    expect(calendarHeatmapNextDate("Home", "2026-08-20", start, end, true)).toBe(start);
    expect(calendarHeatmapNextDate("a", "2026-08-20", start, end)).toBeNull();
  });
});
