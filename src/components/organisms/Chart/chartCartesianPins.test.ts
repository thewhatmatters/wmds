import { describe, expect, it } from "vitest";
import {
  chartCartesianCalloutIndex,
  chartCartesianCalloutPlacement,
  chartCartesianPinBadgeCount,
  chartCartesianPinMode,
  chartCartesianPinReserve,
} from "./chartCartesianPins";

const plot = { left: 40, top: 0, width: 800, height: 260 };
const panel = { width: 200, height: 100 };

describe("chartCartesianPinMode", () => {
  it("takes a picture from 28px slots and a dot below", () => {
    expect(chartCartesianPinMode(28)).toBe("picture");
    expect(chartCartesianPinMode(33)).toBe("picture");
    expect(chartCartesianPinMode(27.9)).toBe("dot");
  });

  it("draws dots at any width with pinMode dot", () => {
    expect(chartCartesianPinMode(75, "dot")).toBe("dot");
    expect(chartCartesianPinMode(75, "auto")).toBe("picture");
  });

  it("reserves the gap, the pin and the badge's rise", () => {
    expect(chartCartesianPinReserve("picture")).toBe(38);
    expect(chartCartesianPinReserve("dot")).toBe(10);
  });

  it("badges a count from 2", () => {
    expect(chartCartesianPinBadgeCount({ count: 1 })).toBeNull();
    expect(chartCartesianPinBadgeCount({})).toBeNull();
    expect(chartCartesianPinBadgeCount({ count: 3 })).toBe(3);
  });
});

describe("chartCartesianCalloutPlacement", () => {
  it("goes on the side with more room, never over the bar", () => {
    const nearStart = chartCartesianCalloutPlacement({ plot, bar: { left: 80, top: 40, width: 24, height: 220 }, panel });
    expect(nearStart).toEqual({ left: 112, top: 40, side: "end" });
    const nearEnd = chartCartesianCalloutPlacement({ plot, bar: { left: 780, top: 40, width: 24, height: 220 }, panel });
    expect(nearEnd?.side).toBe("start");
    expect(nearEnd!.left + panel.width).toBeLessThanOrEqual(780 - 8);
  });

  it("moves off pins when it can, and stays inside the plot", () => {
    const pin = { left: 130, top: 40, width: 24, height: 24 };
    const placed = chartCartesianCalloutPlacement({
      plot,
      bar: { left: 80, top: 40, width: 24, height: 220 },
      panel,
      obstacles: [pin],
    });
    expect(placed?.side).toBe("end");
    expect(placed!.top).toBeGreaterThanOrEqual(pin.top + pin.height);
    expect(placed!.top + panel.height).toBeLessThanOrEqual(plot.top + plot.height);
  });

  it("covers a pin only when every height does", () => {
    const tall = { left: 130, top: 0, width: 24, height: 260 };
    const placed = chartCartesianCalloutPlacement({
      plot,
      bar: { left: 80, top: 60, width: 24, height: 200 },
      panel,
      obstacles: [tall],
    });
    expect(placed).toEqual({ left: 112, top: 60, side: "end" });
  });

  it("goes above the bar when neither side fits, shifted inside the plot", () => {
    const narrow = { left: 40, top: 0, width: 240, height: 260 };
    const placed = chartCartesianCalloutPlacement({ plot: narrow, bar: { left: 60, top: 150, width: 24, height: 110 }, panel });
    expect(placed).toEqual({ left: 40, top: 42, side: "above" });
  });

  it("gives no place when above would cover another bar", () => {
    const narrow = { left: 40, top: 0, width: 240, height: 260 };
    const tallNeighbour = { left: 100, top: 20, width: 24, height: 240 };
    expect(
      chartCartesianCalloutPlacement({
        plot: narrow,
        bar: { left: 60, top: 150, width: 24, height: 110 },
        panel,
        bars: [tallNeighbour],
      }),
    ).toBeNull();
  });

  it("gives no place when above would cover the bar", () => {
    const narrow = { left: 40, top: 0, width: 240, height: 260 };
    expect(
      chartCartesianCalloutPlacement({ plot: narrow, bar: { left: 150, top: 30, width: 24, height: 230 }, panel }),
    ).toBeNull();
  });
});

describe("chartCartesianCalloutIndex", () => {
  const data = Array.from({ length: 5 }, (_, index) => ({ date: new Date(2026, 0, index + 1) }));
  it("is off below the minimum width and out of range", () => {
    expect(chartCartesianCalloutIndex(data, 2, 700, 640)).toBe(2);
    expect(chartCartesianCalloutIndex(data, 2, 600, 640)).toBeNull();
    expect(chartCartesianCalloutIndex(data, 5, 700, 640)).toBeNull();
    expect(chartCartesianCalloutIndex(data, null, 700, 640)).toBeNull();
  });
});
