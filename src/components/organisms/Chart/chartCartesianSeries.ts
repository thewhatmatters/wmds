import {
  chartFormatSeriesValue,
  chartFormatTooltipLabel,
  chartReferenceIndicator,
  chartResolveMissingLabel,
  chartSeriesDisplayColor,
  isChartBarSeries,
  isChartReferenceSeries,
  type ChartPeriodKind,
  type ChartSeriesConfig,
  type ChartTooltipItem,
  chartForcedSeries,
} from "../../../lib/chartTheme";
import { isValidElement } from "react";
import type {
  ChartCartesianPoint,
  ChartCartesianTooltipLines,
  ChartCartesianTooltipLinesResult,
} from "./chartCartesianContext";
import { isChartCartesianSeriesDefined } from "./chartCartesianGaps";

/**
 * Draw order for Cartesian marks — every `reference` series first (under), then the rest, each group in
 * `seriesKeys` order. Keys without a config entry keep their place among the default series.
 */
export function chartCartesianDrawOrder(seriesKeys: string[], config: ChartSeriesConfig): string[] {
  const reference = seriesKeys.filter((key) => isChartReferenceSeries(config[key]));
  const rest = seriesKeys.filter((key) => !isChartReferenceSeries(config[key]));
  return [...reference, ...rest];
}

/**
 * Tooltip order — the default series first, then every `reference` series (the comparison reads after the value
 * it compares to).
 */
export function chartCartesianTooltipOrder(seriesKeys: string[], config: ChartSeriesConfig): string[] {
  const rest = seriesKeys.filter((key) => !isChartReferenceSeries(config[key]));
  const reference = seriesKeys.filter((key) => isChartReferenceSeries(config[key]));
  return [...rest, ...reference];
}

/** The series' own date on a point (`entry.dateKey`), when it holds a valid `Date`. */
export function chartCartesianSeriesDate(
  point: ChartCartesianPoint,
  config: ChartSeriesConfig,
  key: string,
): Date | null {
  const dateKey = config[key]?.dateKey;
  if (dateKey == null) {
    return null;
  }
  const raw = point[dateKey];
  return raw instanceof Date && Number.isFinite(raw.getTime()) ? raw : null;
}

/**
 * Tooltip rows at one point. A defined value shows formatted; a missing value shows the entry's `missingLabel` —
 * the string, or what the function returns for this point (row marked `missing`) — or drops the row without one. A
 * defined value reads through the entry's `valueFormat` when it has one. A `dateKey` adds the series' own date as `detail`.
 * Reference rows come last, with the dashed mark and the muted colour.
 */
export function chartCartesianTooltipItems({
  point,
  config,
  seriesKeys,
  yAccessor,
  periodKind,
}: {
  point: ChartCartesianPoint;
  config: ChartSeriesConfig;
  seriesKeys: string[];
  yAccessor: (point: ChartCartesianPoint, key: string) => number;
  periodKind?: ChartPeriodKind;
}): ChartTooltipItem[] {
  const items: ChartTooltipItem[] = [];

  for (const key of chartCartesianTooltipOrder(seriesKeys, config)) {
    const entry = config[key];
    if (entry == null) {
      continue;
    }

    const defined = isChartCartesianSeriesDefined(point, key, yAccessor);
    const missingLabel = defined ? null : chartResolveMissingLabel(entry.missingLabel, point, key);
    if (!defined && missingLabel == null) {
      continue;
    }

    const date = chartCartesianSeriesDate(point, config, key);
    const reference = isChartReferenceSeries(entry);

    items.push({
      key,
      label: entry.label,
      color: chartSeriesDisplayColor(entry),
      ...(reference ? {} : { forcedSeries: chartForcedSeries(config, key) }),
      value: defined ? chartFormatSeriesValue(entry, yAccessor(point, key)) : missingLabel!,
      ...(reference ? { indicator: chartReferenceIndicator(entry) } : {}),
      ...(isChartBarSeries(entry) ? { indicator: "square" as const } : {}),
      ...(date != null ? { detail: chartFormatTooltipLabel(date, periodKind) } : {}),
      ...(defined ? {} : { missing: true }),
    });
  }

  return items;
}

/**
 * Horizontal shift that keeps a panel `[start, start + width]` inside `[min, max]` — 0 when it already fits; a
 * panel wider than the range aligns to `min`.
 */
export function chartTooltipClampShift(start: number, width: number, min: number, max: number): number {
  if (width >= max - min) {
    return min - start;
  }
  if (start < min) {
    return min - start;
  }
  if (start + width > max) {
    return max - (start + width);
  }
  return 0;
}


/** `tooltipLines`' result split into the block above the rows (`start`) and the block under them (`end`). */
export function chartCartesianSplitTooltipLines(result: ChartCartesianTooltipLinesResult): {
  start: ChartCartesianTooltipLines;
  end: ChartCartesianTooltipLines;
} {
  if (result == null || typeof result === "string" || Array.isArray(result) || isValidElement(result)) {
    return { start: null, end: result as ChartCartesianTooltipLines };
  }
  const blocks = result as { start?: ChartCartesianTooltipLines; end?: ChartCartesianTooltipLines };
  return { start: blocks.start ?? null, end: blocks.end ?? null };
}

/** The text lines in a block, empty strings dropped — an element block has none (name it with `pointLabel`). */
export function chartCartesianTooltipLineTexts(lines: ChartCartesianTooltipLines): string[] {
  if (typeof lines === "string") {
    return lines === "" ? [] : [lines];
  }
  if (Array.isArray(lines)) {
    return (lines as readonly string[]).filter((line) => typeof line === "string" && line !== "");
  }
  return [];
}

/**
 * A reference line's plotted points in px: one per data point (`y` null where the value is missing). With
 * `extendToEdges`, the line also starts at the plot's left edge level with its first value and ends at the right
 * edge level with its last — so a single value, or a line between bar centres, spans the whole plot.
 */
export function chartCartesianReferencePoints({
  data,
  extendToEdges,
  innerWidth,
  x,
  y,
  defined,
}: {
  data: ChartCartesianPoint[];
  extendToEdges: boolean;
  innerWidth: number;
  x: (point: ChartCartesianPoint) => number;
  y: (point: ChartCartesianPoint) => number;
  defined: (point: ChartCartesianPoint) => boolean;
}): { x: number; y: number | null }[] {
  const points = data.map((point) => ({ x: x(point), y: defined(point) ? y(point) : null }));
  if (!extendToEdges) {
    return points;
  }
  const plotted = points.filter((point) => point.y != null);
  if (plotted.length === 0) {
    return points;
  }
  const first = plotted[0]!;
  const last = plotted[plotted.length - 1]!;
  // Only defined points, so a gap inside the line doesn't break it — a reference that spans the plot is one line.
  const line = [...plotted];
  // Skip an edge point that would sit on the first / last point (a curve can't take two points at one x).
  if (first.x > 0.5) {
    line.unshift({ x: 0, y: first.y });
  }
  if (last.x < innerWidth - 0.5) {
    line.push({ x: innerWidth, y: last.y });
  }
  return line;
}

/** Space the tooltip keeps from the top and bottom of the viewport, in px. */
export const chartTooltipViewportPad = 8;

/**
 * The tooltip's side of its anchor and a vertical nudge, so it stays inside the viewport. `preferred` is the side the
 * chart picks (below near the plot's top, above elsewhere); when the panel would run past that edge of the viewport and
 * fits on the other side it flips there, and when it fits on neither it stays and is shifted back inside (pinned to
 * the top when taller than the viewport). `anchorY` is the anchor's y in the viewport, `height` the panel's height.
 *
 * `frameTop` (a bar chart's focus frame top, in the viewport) moves a flip from below to above: the panel then ends
 * `frameGap` above the frame, not `gap` above the anchor, so the selected bar's frame stays whole. With no room for both,
 * the viewport pad wins and the panel is pinned inside the top edge. `shiftY` is measured from the side's own place.
 */
export function chartTooltipVerticalPlacement({
  preferred,
  anchorY,
  height,
  viewportTop = 0,
  viewportHeight,
  gap,
  pad = chartTooltipViewportPad,
  frameTop,
  frameGap = chartTooltipViewportPad,
}: {
  preferred: "above" | "below";
  anchorY: number;
  height: number;
  viewportTop?: number;
  viewportHeight: number;
  gap: number;
  pad?: number;
  frameTop?: number;
  frameGap?: number;
}): { side: "above" | "below"; shiftY: number } {
  const min = viewportTop + pad;
  const max = viewportTop + viewportHeight - pad;
  const placed = (side: "above" | "below") => (side === "above" ? anchorY - gap - height : anchorY + gap);
  const fits = (top: number) => top >= min && top + height <= max;
  if (fits(placed(preferred))) {
    return { side: preferred, shiftY: 0 };
  }
  const other = preferred === "above" ? "below" : "above";
  if (other === "above" && frameTop != null) {
    // Flipped above a bar: clear its focus frame, or pin inside the top edge when both do not fit.
    const top = Math.min(placed("above"), frameTop - frameGap - height);
    const shiftY = top - placed("above") + chartTooltipClampShift(top, height, min, max);
    return { side: "above", shiftY };
  }
  if (fits(placed(other))) {
    return { side: other, shiftY: 0 };
  }
  return { side: preferred, shiftY: chartTooltipClampShift(placed(preferred), height, min, max) };
}
