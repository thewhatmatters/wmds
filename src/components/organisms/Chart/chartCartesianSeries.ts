import {
  chartFormatTooltipLabel,
  chartResolveMissingLabel,
  chartFormatTooltipValue,
  chartSeriesDisplayColor,
  isChartBarSeries,
  isChartReferenceSeries,
  type ChartPeriodKind,
  type ChartSeriesConfig,
  type ChartTooltipItem,
} from "../../../lib/chartTheme";
import type { ChartCartesianPoint } from "./chartCartesianContext";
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
 * the string, or what the function returns for this point (row marked `missing`) — or drops the row without one. A `dateKey` adds the series' own date as `detail`.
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
      value: defined ? chartFormatTooltipValue(yAccessor(point, key)) : missingLabel!,
      ...(reference ? { indicator: "dashed" as const } : {}),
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

