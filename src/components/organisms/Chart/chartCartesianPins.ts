import type { ChartCartesianPoint } from "./chartCartesianContext";

/** What a pin shows when its picture is missing or fails — the post type's glyph on a grey square. */
export const chartCartesianPinTypes = ["image", "video", "carousel", "text"] as const;

export type ChartCartesianPinType = (typeof chartCartesianPinTypes)[number];

/**
 * One day's pin — what `pin(point)` returns on a bar chart (`null` for a day without one). `src` is the top post's
 * picture; `count` the posts that day (a badge from 2); `type` picks the glyph shown when the picture is missing or
 * fails (default `"image"`). Pins are decorative: say the posts in `pointLabel`.
 */
export type ChartCartesianPin = {
  src?: string | null;
  alt?: string;
  count?: number;
  type?: ChartCartesianPinType;
};

/** `picture` (a 28px thumbnail) on slots of 28px and wider; `dot` (6px) on narrower ones. */
export type ChartCartesianPinMode = "picture" | "dot";

/** `pinMode` on **Chart.Cartesian**: `auto` (a picture from 28px slots, a dot below) or `dot` (always a dot). */
export const chartCartesianPinModes = ["auto", "dot"] as const;

export type ChartCartesianPinModeOption = (typeof chartCartesianPinModes)[number];

/** The narrowest bar slot, in px, that takes a picture pin — narrower slots take a dot. */
export const chartCartesianPinPictureMinSlot = 28;

/** A picture pin's outer size in px — the 2px surface ring included. */
export const chartCartesianPinPictureSize = 28;

/** A dot pin's size in px. */
export const chartCartesianPinDotSize = 6;

/** Space between a bar's top and its pin, in px. */
export const chartCartesianPinGap = 4;

/** How far a picture pin's count badge rises above the picture, in px. */
export const chartCartesianPinBadgeRise = 6;

/** How pins draw at a slot width — `option` `"dot"` always draws dots. */
export function chartCartesianPinMode(slotWidth: number, option: ChartCartesianPinModeOption = "auto"): ChartCartesianPinMode {
  return option === "dot" ? "dot" : slotWidth >= chartCartesianPinPictureMinSlot ? "picture" : "dot";
}

export function chartCartesianPinSize(mode: ChartCartesianPinMode): number {
  return mode === "picture" ? chartCartesianPinPictureSize : chartCartesianPinDotSize;
}

/**
 * Height the plot keeps free above its top value for the pin row, in px — the gap, the pin and (pictures) the count
 * badge's rise — so the tallest bar's pin fits and nothing moves when pins or pictures arrive.
 */
export function chartCartesianPinReserve(mode: ChartCartesianPinMode): number {
  return chartCartesianPinGap + chartCartesianPinSize(mode) + (mode === "picture" ? chartCartesianPinBadgeRise : 0);
}

/** A pin's count when it shows a badge (2 and up, whole numbers), else `null`. */
export function chartCartesianPinBadgeCount(pin: ChartCartesianPin): number | null {
  const count = pin.count;
  return count != null && Number.isFinite(count) && count > 1 ? Math.floor(count) : null;
}

export type ChartCartesianRect = { left: number; top: number; width: number; height: number };

/** Where `chartCartesianCalloutPlacement` put the panel: beside the bar (`start` / `end`) or `above` it. */
export type ChartCartesianCalloutSide = "start" | "end" | "above";

export type ChartCartesianCalloutPlacement = { left: number; top: number; side: ChartCartesianCalloutSide };

/** Space between the callout and its bar, in px. */
export const chartCartesianCalloutGap = 8;

function overlaps(a: ChartCartesianRect, b: ChartCartesianRect): boolean {
  return a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;
}

function clamp(value: number, min: number, max: number): number {
  return max < min ? min : Math.min(max, Math.max(min, value));
}

/**
 * Where a callout panel goes: beside its bar on the side with more room, never over that bar, at the height that
 * covers the fewest pins (closest to the bar's top among equals) — pins sit under it only when there is no other
 * place. When neither side fits it goes above the bar, centred and shifted to stay inside `plot`, entirely clear of
 * every bar in `bars`. When that does not fit either, `null`: no place leaves the bars uncovered, so no callout. `bar` is the column the panel
 * must not cover (its pin included).
 */
export function chartCartesianCalloutPlacement({
  plot,
  bar,
  panel,
  obstacles = [],
  bars = [],
  gap = chartCartesianCalloutGap,
}: {
  plot: ChartCartesianRect;
  bar: ChartCartesianRect;
  panel: { width: number; height: number };
  obstacles?: ChartCartesianRect[];
  /** Every bar's box — above a bar, the panel must clear all of them, not only its own. */
  bars?: ChartCartesianRect[];
  gap?: number;
}): ChartCartesianCalloutPlacement | null {
  const plotRight = plot.left + plot.width;
  const plotBottom = plot.top + plot.height;
  const roomStart = bar.left - gap - plot.left;
  const roomEnd = plotRight - (bar.left + bar.width) - gap;
  const side: "start" | "end" = roomEnd >= roomStart ? "end" : "start";
  const room = side === "end" ? roomEnd : roomStart;

  if (room >= panel.width) {
    const left = side === "end" ? bar.left + bar.width + gap : bar.left - gap - panel.width;
    const minTop = plot.top;
    const maxTop = plotBottom - panel.height;
    const preferred = clamp(bar.top, minTop, maxTop);
    const candidates = new Set<number>([preferred]);
    for (const obstacle of obstacles) {
      candidates.add(clamp(obstacle.top + obstacle.height + 2, minTop, maxTop));
      candidates.add(clamp(obstacle.top - 2 - panel.height, minTop, maxTop));
    }
    let best = preferred;
    let bestCovered = Number.POSITIVE_INFINITY;
    for (const top of candidates) {
      const box = { left, top, width: panel.width, height: panel.height };
      const covered = obstacles.filter((obstacle) => overlaps(box, obstacle)).length;
      if (
        covered < bestCovered ||
        (covered === bestCovered && Math.abs(top - preferred) < Math.abs(best - preferred))
      ) {
        best = top;
        bestCovered = covered;
      }
    }
    return { left, top: best, side };
  }

  const left = clamp(bar.left + bar.width / 2 - panel.width / 2, plot.left, plotRight - panel.width);
  const top = bar.top - gap - panel.height;
  // Above only when it fits under the plot's top and clears every bar; anywhere else it would cover one — none.
  const box = { left, top, width: panel.width, height: panel.height };
  const clear = top >= plot.top && !overlaps(box, bar) && !bars.some((other) => overlaps(box, other));
  return clear ? { left, top, side: "above" } : null;
}

/** The index of the point a `calloutIndex` names, or `null` when it is out of range or the chart is too narrow. */
export function chartCartesianCalloutIndex(
  data: ChartCartesianPoint[],
  calloutIndex: number | null | undefined,
  width: number,
  minWidth: number,
): number | null {
  if (calloutIndex == null || !Number.isInteger(calloutIndex) || calloutIndex < 0 || calloutIndex >= data.length) {
    return null;
  }
  return width >= minWidth ? calloutIndex : null;
}
