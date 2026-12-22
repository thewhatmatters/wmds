import { describe, expect, it } from "vitest";
import {
  chartBarSeriesEntry,
  chartReferenceIndicator,
  chartReferenceSeriesEntry,
  chartSeriesDisplayColor,
  chartTooltipItemsFromConfig,
  chartUiTokens,
  isChartReferenceTickSeries,
} from "../../../lib/chartTheme";
import { chartCartesianBarPath, chartCartesianReferenceTick } from "./chartCartesianBars";
import { chartCartesianTooltipItems, chartTooltipVerticalPlacement } from "./chartCartesianSeries";

describe("chartCartesianReferenceTick", () => {
  const bar = { tone: "default" as const, top: 40, bottom: 200 };

  it("is 2px tall, the bar group's width plus 1px each side, centred, its bottom edge on the value", () => {
    expect(chartCartesianReferenceTick({ center: 100, groupWidth: 20, valueY: 80, bars: [bar] })).toEqual({
      x: 89,
      y: 78,
      width: 22,
      height: 2,
      surface: false,
    });
  });

  it("scales with a narrow bar and never drops below a round dot", () => {
    expect(chartCartesianReferenceTick({ center: 10, groupWidth: 8, valueY: 50, bars: [bar] })?.width).toBe(10);
    expect(chartCartesianReferenceTick({ center: 10, groupWidth: 1, valueY: 50, bars: [bar] })?.width).toBe(4);
  });

  it("takes the surface colour where it crosses an ink bar, and the ink above it", () => {
    const ink = { tone: "emphasis" as const, top: 40, bottom: 200 };
    expect(chartCartesianReferenceTick({ center: 0, groupWidth: 20, valueY: 120, bars: [ink] })?.surface).toBe(true);
    expect(chartCartesianReferenceTick({ center: 0, groupWidth: 20, valueY: 30, bars: [ink] })?.surface).toBe(false);
  });

  it("draws none on a pending bar", () => {
    const pending = { tone: "pending" as const, top: 40, bottom: 200 };
    expect(chartCartesianReferenceTick({ center: 0, groupWidth: 20, valueY: 120, bars: [pending] })).toBeNull();
  });

  it("draws over a slot with no bar", () => {
    expect(chartCartesianReferenceTick({ center: 0, groupWidth: 20, valueY: 120, bars: [] })).not.toBeNull();
  });
});

describe("chartCartesianBarPath", () => {
  it("is a plain rectangle without a radius", () => {
    expect(chartCartesianBarPath(0, 10, 20, 50, 0)).toBe("M0,10H20V60H0Z");
  });

  it("rounds the top corners only, capped at half the width and the height", () => {
    expect(chartCartesianBarPath(0, 10, 20, 50, 3)).toBe("M0,60V13A3,3 0 0 1 3,10H17A3,3 0 0 1 20,13V60Z");
    expect(chartCartesianBarPath(0, 10, 4, 50, 3)).toContain("A2,2");
    expect(chartCartesianBarPath(0, 10, 20, 1, 3)).toContain("A1,1");
  });
});

describe("reference mark tick", () => {
  const tick = chartReferenceSeriesEntry("Previous period", { mark: "tick" });
  const line = chartReferenceSeriesEntry("Previous period");

  it("marks the entry and keys it with the tick in the text colour", () => {
    expect(isChartReferenceTickSeries(tick)).toBe(true);
    expect(isChartReferenceTickSeries(line)).toBe(false);
    expect(chartReferenceIndicator(tick)).toBe("tick");
    expect(chartReferenceIndicator(line)).toBe("dashed");
    expect(chartSeriesDisplayColor(tick)).toBe(chartUiTokens.referenceTick);
    expect(chartSeriesDisplayColor(line)).toBe(chartUiTokens.reference);
  });

  it("gives tooltip rows the tick indicator", () => {
    const config = { reach: chartBarSeriesEntry("Reach"), previous: tick };
    const items = chartCartesianTooltipItems({
      point: { date: new Date(2026, 7, 5), reach: 104, previous: 90 },
      config,
      seriesKeys: ["reach", "previous"],
      yAccessor: (point, key) => (typeof point[key] === "number" ? (point[key] as number) : Number.NaN),
    });
    expect(items.map((item) => item.indicator)).toEqual(["square", "tick"]);
    expect(chartTooltipItemsFromConfig(config, { reach: 1, previous: 2 }).map((item) => item.indicator)).toEqual([
      "square",
      "tick",
    ]);
  });
});

describe("chartTooltipVerticalPlacement", () => {
  const base = { viewportHeight: 844, gap: 4, height: 100 };

  it("keeps the preferred side when it fits", () => {
    expect(chartTooltipVerticalPlacement({ ...base, preferred: "below", anchorY: 300 })).toEqual({ side: "below", shiftY: 0 });
    expect(chartTooltipVerticalPlacement({ ...base, preferred: "above", anchorY: 300 })).toEqual({ side: "above", shiftY: 0 });
  });

  it("flips above when the panel would run past the bottom", () => {
    expect(chartTooltipVerticalPlacement({ ...base, preferred: "below", anchorY: 760 })).toEqual({ side: "above", shiftY: 0 });
  });

  it("flips below when the panel would run past the top", () => {
    expect(chartTooltipVerticalPlacement({ ...base, preferred: "above", anchorY: 60 })).toEqual({ side: "below", shiftY: 0 });
  });

  it("nudges back inside when neither side fits", () => {
    const tall = { viewportHeight: 200, gap: 4, height: 150 };
    expect(chartTooltipVerticalPlacement({ ...tall, preferred: "below", anchorY: 100 })).toEqual({ side: "below", shiftY: -62 });
  });

  it("flips above a bar's focus frame with an 8px gap", () => {
    // Anchor 760, panel 100: above the anchor it would end at 756, over a frame whose top is 700; it ends at 692.
    const next = chartTooltipVerticalPlacement({ ...base, preferred: "below", anchorY: 760, frameTop: 700 });
    expect(next).toEqual({ side: "above", shiftY: -64 });
    expect(760 - 4 - 100 + next.shiftY + 100).toBe(692);
  });

  it("pins inside the top edge when the frame leaves no room above", () => {
    const next = chartTooltipVerticalPlacement({ ...base, preferred: "below", anchorY: 760, frameTop: 100 });
    expect(next.side).toBe("above");
    expect(760 - 4 - 100 + next.shiftY).toBe(8);
  });

  it("ignores the frame when the preferred side fits", () => {
    expect(chartTooltipVerticalPlacement({ ...base, preferred: "below", anchorY: 100, frameTop: 90 })).toEqual({ side: "below", shiftY: 0 });
  });
});
