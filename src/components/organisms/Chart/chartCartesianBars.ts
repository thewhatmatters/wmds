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

/**
 * SVG path for a bar with its top corners rounded by `radius` px (capped at half the width and at the height); the
 * baseline end stays square. `radius` 0 or less is a plain rectangle.
 */
export function chartCartesianBarPath(x: number, y: number, width: number, height: number, radius: number): string {
  const w = Math.max(0, width);
  const h = Math.max(0, height);
  const r = Math.max(0, Math.min(radius, w / 2, h));
  if (r <= 0) {
    return `M${x},${y}H${x + w}V${y + h}H${x}Z`;
  }
  return (
    `M${x},${y + h}V${y + r}A${r},${r} 0 0 1 ${x + r},${y}H${x + w - r}` +
    `A${r},${r} 0 0 1 ${x + w},${y + r}V${y + h}Z`
  );
}

/** A reference tick's height in px (`mark: "tick"`). */
export const chartCartesianReferenceTickHeight = 2;

/** How far a reference tick runs past each side of its bar group, in px. */
export const chartCartesianReferenceTickOverhang = 1;

/** One bar under a reference tick — its tone and its top and bottom in plot px. */
export type ChartCartesianTickBar = { tone: ChartCartesianBarTone; top: number; bottom: number };

/**
 * Where a reference tick draws on one slot, or `null` for none (a pending bar in the slot). `valueY` is the reference
 * value's y; the tick's bottom edge sits on it. The tick is the bar group's width plus 1px each side. `surface` is
 * true where it crosses an ink (`emphasis`) bar, so it draws in the surface colour there.
 */
export function chartCartesianReferenceTick({
  center,
  groupWidth,
  valueY,
  bars,
}: {
  center: number;
  groupWidth: number;
  valueY: number;
  bars: ChartCartesianTickBar[];
}): { x: number; y: number; width: number; height: number; surface: boolean } | null {
  if (bars.some((bar) => bar.tone === "pending")) {
    return null;
  }
  const height = chartCartesianReferenceTickHeight;
  const width = Math.max(height * 2, groupWidth + chartCartesianReferenceTickOverhang * 2);
  const y = valueY - height;
  const middle = y + height / 2;
  const surface = bars.some((bar) => bar.tone === "emphasis" && middle >= bar.top && middle <= bar.bottom);
  return { x: center - width / 2, y, width, height, surface };
}
