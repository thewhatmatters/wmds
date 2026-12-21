import { isChartBarSeries, type ChartSeriesConfig } from "../../../lib/chartTheme";
import type { ChartCartesianPoint } from "./chartCartesianContext";

/** How one bar draws: `default` (the bar grey), `emphasis` (ink — the best day), `pending` (dashed outline — still coming in). */
export const chartCartesianBarTones = ["default", "emphasis", "pending"] as const;

export type ChartCartesianBarTone = (typeof chartCartesianBarTones)[number];

const DAY_MS = 24 * 60 * 60 * 1000;

/** The `variant: "bar"` keys among `seriesKeys`, in order. */
export function chartCartesianBarKeys(seriesKeys: string[], config: ChartSeriesConfig): string[] {
  return seriesKeys.filter((key) => isChartBarSeries(config[key]));
}

/** Time between two points in ms — the even spacing of the data (a day, a week); one day for a single point. */
export function chartCartesianBarStep(
  data: ChartCartesianPoint[],
  xAccessor: (point: ChartCartesianPoint) => Date,
): number {
  if (data.length < 2) {
    return DAY_MS;
  }
  const first = xAccessor(data[0]!).getTime();
  const last = xAccessor(data[data.length - 1]!).getTime();
  const step = (last - first) / (data.length - 1);
  return step > 0 ? step : DAY_MS;
}

/** X domain for a chart with bars: half a step before the first point and after the last, so each bar has a whole slot. */
export function chartCartesianBarDomain(
  data: ChartCartesianPoint[],
  xAccessor: (point: ChartCartesianPoint) => Date,
): [Date, Date] {
  const half = chartCartesianBarStep(data, xAccessor) / 2;
  const first = data.length > 0 ? xAccessor(data[0]!).getTime() : Date.now();
  const last = data.length > 0 ? xAccessor(data[data.length - 1]!).getTime() : first;
  return [new Date(first - half), new Date(last + half)];
}

/** One point's share of the plot width, in px. */
export function chartCartesianBarSlotWidth(innerWidth: number, pointCount: number): number {
  return pointCount > 0 ? innerWidth / pointCount : 0;
}

/**
 * The space between two bars: 15% of the slot, 1px at least and 8px at most — or `fixedGap` px when given (never
 * below 0, and never more than leaves the bar 1px).
 */
export function chartCartesianBarGap(slotWidth: number, fixedGap?: number): number {
  if (fixedGap != null && Number.isFinite(fixedGap)) {
    return Math.min(Math.max(0, slotWidth - 1), Math.max(0, fixedGap));
  }
  return Math.min(8, Math.max(1, slotWidth * 0.15));
}

/**
 * Width of one bar when `barCount` bar series share a slot (side by side), 1px at least. `maxWidth` caps each bar
 * (the group stays centred on its slot); `gap` is a fixed gap in px in place of the default.
 */
export function chartCartesianBarWidth(
  slotWidth: number,
  barCount = 1,
  options?: { maxWidth?: number; gap?: number },
): number {
  const room = Math.max(1, slotWidth - chartCartesianBarGap(slotWidth, options?.gap));
  const width = Math.max(1, room / Math.max(1, barCount));
  const maxWidth = options?.maxWidth;
  return maxWidth != null && Number.isFinite(maxWidth) && maxWidth > 0 ? Math.max(1, Math.min(width, maxWidth)) : width;
}
