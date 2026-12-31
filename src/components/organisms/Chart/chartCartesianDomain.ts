import type { ChartCartesianContextValue, ChartCartesianPoint, ChartCartesianYTicks } from "./chartCartesianContext";
import { isChartCartesianNumber } from "./chartCartesianGaps";

/**
 * Y-axis range for **Chart.Cartesian**.
 * - `"zero"` (default): from 0 to just above the largest value — totals, counts that start from nothing.
 * - `"data"`: from just below the smallest value to just above the largest — a level that never nears 0, such as
 *   followers (14K → 18K), so the change fills the plot instead of a flat line at the top.
 * - `[min, max]`: fixed ends, for plots that must line up with another.
 */
export type ChartCartesianYDomain = "zero" | "data" | readonly [number, number];

/** Padding above (and, for `"data"`, below) the values, as a share of their range. */
const CHART_CARTESIAN_Y_PADDING = 0.08;

export function resolveChartCartesianYDomain(
  data: ChartCartesianPoint[],
  seriesKeys: string[],
  yAccessor: (point: ChartCartesianPoint, key: string) => number,
  domain: ChartCartesianYDomain = "zero",
): [number, number] {
  if (Array.isArray(domain)) {
    const [min, max] = domain as readonly [number, number];
    return max > min ? [min, max] : [min, min + 1];
  }

  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  for (const point of data) {
    for (const key of seriesKeys) {
      const value = yAccessor(point, key);
      if (isChartCartesianNumber(value) && Number.isFinite(value)) {
        min = Math.min(min, value);
        max = Math.max(max, value);
      }
    }
  }

  if (domain === "zero") {
    return max > 0 ? [0, max * (1 + CHART_CARTESIAN_Y_PADDING)] : [0, 1];
  }

  if (!Number.isFinite(min)) return [0, 1];
  // One value (or a flat line): give it room on both sides so it sits mid-plot.
  const span = max - min || Math.abs(max) || 1;
  const low = min - span * CHART_CARTESIAN_Y_PADDING;
  // A positive series never dips below 0 on the axis.
  return [min >= 0 ? Math.max(0, low) : low, max + span * CHART_CARTESIAN_Y_PADDING];
}

const CARTESIAN_Y_LABEL_COUNT = 5;
/** About one line more between two labels. */
const CARTESIAN_Y_LINE_COUNT = 10;

/**
 * Where the left labels and the grid lines stand. Whole values (every series drawn, references too) get no label
 * between two whole numbers; where the scale would put one there, the lines keep to the whole numbers as well, so none
 * stands for half a post. An app's own `yTickFormat` keeps every label and line.
 */
export function chartCartesianYTicks({
  scale,
  data,
  seriesKeys,
  yAccessor,
  ownFormat,
}: Pick<ChartCartesianContextValue, "data" | "seriesKeys" | "yAccessor"> & {
  scale: ChartCartesianContextValue["yScale"];
  ownFormat: boolean;
}): ChartCartesianYTicks {
  const labels = scale.ticks(CARTESIAN_Y_LABEL_COUNT);
  const lines = scale.ticks(CARTESIAN_Y_LINE_COUNT);
  const whole = labels.filter(Number.isInteger);
  // Nothing to repair, or a fixed range between two whole numbers: it keeps its labels.
  if (ownFormat || whole.length === labels.length || whole.length === 0) return { labels, lines };
  const hasDecimals = data.some((point) =>
    seriesKeys.some((key) => {
      const value = yAccessor(point, key);
      return isChartCartesianNumber(value) && !Number.isInteger(value);
    }),
  );
  return hasDecimals ? { labels, lines } : { labels: whole, lines: lines.filter(Number.isInteger) };
}
