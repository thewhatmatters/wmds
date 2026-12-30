/** WMDS chart tokens — semantic CSS variables for visx-composed Chart patterns. */

import { backgroundPatternDotGridClasses } from "./backgroundPatterns";

export type ChartTone = "neutral" | "primary" | "success" | "destructive";
export type ChartVariant = "hero" | "compact" | "sparkline";

export type ChartMargins = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export type ChartGradientStops = {
  top: string;
  topOpacity: number;
  bottom: string;
  bottomOpacity: number;
};

export type ChartAreaPreset = {
  strokeWidth: number;
  fillOpacity: number;
  type: "monotone" | "linear" | "step";
  animation: boolean;
};

/** Token-backed stroke/fill colors per tone. */
export const chartColorTokens: Record<ChartTone, { stroke: string; fill: string }> = {
  neutral: {
    stroke: "var(--color-text-primary)",
    fill: "var(--color-text-primary)",
  },
  primary: {
    stroke: "var(--color-primary)",
    fill: "var(--color-primary)",
  },
  success: {
    stroke: "var(--color-success)",
    fill: "var(--color-success)",
  },
  destructive: {
    stroke: "var(--color-error)",
    fill: "var(--color-error)",
  },
};

export const chartUiTokens = {
  grid: "var(--color-border)",
  axis: "var(--color-text-secondary)",
  cursor: "var(--color-border)",
  placeholder: "var(--color-border)",
  tooltipBg: "var(--color-background-popover)",
  tooltipBorder: "var(--color-border)",
  tooltipFg: "var(--color-text-primary)",
  tooltipMuted: "var(--color-text-secondary)",
  /** Error state tick fill — soft error wash across the track. */
  errorSegment: "var(--color-error-muted)",
  /** In-series no-data hatch — skeleton wash + primary-mix stripe (ADR-0027). */
  noDataBand: "var(--color-skeleton)",
  noDataStripe: "var(--chart-no-data-stripe, color-mix(in srgb, var(--color-text-primary) 16%, transparent))",
  /**
   * Reference series (`variant: "reference"`) — the subtler text step (`--color-text-placeholder`), a step under
   * `text-muted` so the comparison never leads the main line; never a palette colour. Read on the element so a
   * nested theme or Band tone re-skins it.
   */
  reference: "var(--color-text-placeholder)",
  /**
   * Bar series (`variant: "bar"`) at rest — the control border step (`--color-border-control`), the lightest grey
   * that holds 3:1 on the plot in both themes; never a palette colour.
   */
  bar: "var(--color-border-control)",
  /** An emphasised bar (`barTone` → `"emphasis"`, the best day) — the text colour, ink in light and dark. */
  barEmphasis: "var(--color-text-primary)",
  /** A pending bar (`barTone` → `"pending"`, a day or week still coming in) — a dashed outline in `bar` over this wash. */
  barPendingFill: "color-mix(in srgb, var(--color-border-control) 24%, transparent)",
  /** The casing under a reference line drawn over bars, so its dashes read where they cross a bar. */
  referenceCasing: "var(--color-background-surface)",
  /**
   * A reference series drawn as ticks (`mark: "tick"`) — the text colour; on an ink bar the tick takes
   * `referenceCasing` (the surface) so it shows.
   */
  referenceTick: "var(--color-text-primary)",
} as const;

/** Dash on a pending bar's outline. */
export const chartBarPendingDashArray = "3 2";

/** Dash for a reference series — the plotted line, the legend swatch and the tooltip mark share it. */
export const chartReferenceDashArray = "4 3";

/** Dot-grid canvas — apply `backgroundPatternDotGridClasses` or Chart shell with grid. */
export const chartGrid = {
  className: backgroundPatternDotGridClasses,
  size: "14px",
  dot: "color-mix(in srgb, var(--color-text-primary) 8%, transparent)",
  dotDark: "color-mix(in srgb, var(--color-text-primary) 12%, transparent)",
} as const;

export const chartMargins: Record<ChartVariant, ChartMargins> = {
  hero: { top: 8, right: 8, bottom: 0, left: 8 },
  compact: { top: 6, right: 4, bottom: 0, left: 4 },
  sparkline: { top: 2, right: 0, bottom: 2, left: 0 },
};

/** Cartesian plots — room for axis ticks and labels (ADR-0015). */
export const chartCartesianMargins: Record<ChartVariant, ChartMargins> = {
  hero: { top: 12, right: 12, bottom: 32, left: 44 },
  compact: { top: 8, right: 8, bottom: 28, left: 36 },
  sparkline: { top: 4, right: 4, bottom: 4, left: 4 },
};

export const chartAreaPresets: Record<ChartVariant, ChartAreaPreset> = {
  hero: {
    strokeWidth: 1.5,
    fillOpacity: 0.08,
    type: "monotone",
    animation: true,
  },
  compact: {
    strokeWidth: 1.5,
    fillOpacity: 0.08,
    type: "monotone",
    animation: true,
  },
  sparkline: {
    strokeWidth: 1.25,
    fillOpacity: 0.18,
    type: "monotone",
    animation: false,
  },
};

/** Resolve stroke color for a tone. */
export function chartStroke(tone: ChartTone = "neutral"): string {
  return chartColorTokens[tone].stroke;
}

/** Resolve fill color for a tone. */
export function chartFill(tone: ChartTone = "neutral"): string {
  return chartColorTokens[tone].fill;
}

/** Vertical gradient stops for area fills (SVG linearGradient). */
export function chartGradientStops(
  tone: ChartTone = "neutral",
  variant: ChartVariant = "hero",
): ChartGradientStops {
  const color = chartFill(tone);
  const preset = chartAreaPresets[variant];
  return {
    top: color,
    topOpacity: preset.fillOpacity,
    bottom: color,
    bottomOpacity: 0,
  };
}

/** Infer success/destructive from first vs last numeric value. */
export function resolveChartTone(values: (number | null | undefined)[]): ChartTone {
  const nums = values.filter((value): value is number => value != null && !Number.isNaN(value));
  if (nums.length < 2) {
    return "neutral";
  }

  return nums[nums.length - 1]! >= nums[0]! ? "success" : "destructive";
}

/** Scalar / slot charts — segmented capacity bar (no Cartesian axes). */
export const chartSegmentTickSpec = {
  /** Fixed tick width (px) — never stretch or shrink; group when container is too narrow. */
  width: 5,
  gap: 1,
  segmentRadius: 2,
} as const;

export type ChartSegmentTickSpec = typeof chartSegmentTickSpec;

export const chartSegmentPresets = {
  default: {
    segments: 60,
    height: 32,
    segmentRadius: 2,
  },
  compact: {
    segments: 40,
    height: 24,
    segmentRadius: 2,
  },
  /** Period strip — display count from {@link resolveSegmentedBarLayout} + bucketing. */
  periodWeek: {
    height: 32,
    segmentRadius: 2,
  },
  periodMonth: {
    height: 32,
    segmentRadius: 2,
  },
  periodQuarter: {
    height: 32,
    segmentRadius: 2,
  },
  periodYear: {
    height: 32,
    segmentRadius: 2,
  },
} as const;

export type ChartSegmentPreset = keyof typeof chartSegmentPresets;

export type ChartSegmentPresetConfig = (typeof chartSegmentPresets)[ChartSegmentPreset];

/** Dashboard period filter — drives period-strip segment count (Card.Header Select). */
export type ChartPeriodKind = "week" | "month" | "quarter" | "year" | "rolling";

/** Trailing calendar days for dashboard period filters (occupancy history, etc.). */
export function resolveChartPeriodDayCount(kind: ChartPeriodKind): number {
  switch (kind) {
    case "week":
      return 7;
    case "month":
      return 30;
    case "quarter":
      return 90;
    case "year":
      return 365;
    case "rolling":
      return 30;
  }
}

export function chartPeriodKindFromValue(value: string): ChartPeriodKind {
  if (
    value === "week" ||
    value === "month" ||
    value === "quarter" ||
    value === "year" ||
    value === "rolling"
  ) {
    return value;
  }

  return "month";
}

export type ChartPeriod = {
  kind: ChartPeriodKind;
  /** Raw series length — e.g. 90 for last three months. */
  dayCount?: number;
  /** Display ticks when raw series is longer (e.g. 90 days → 30 ticks, 3 days each). */
  segments?: number;
};

export type ChartSegmentedBarMode = "capacity" | "period";

export type ChartPeriodAggregate = "avg" | "max" | "min";

export type ChartPeriodPoint = {
  label: string;
  rate: number;
};

/** One display tick — aggregate rate for bar height; `points` for tooltip drill-down. */
export type ChartPeriodBucket = {
  rate: number;
  label: string;
  points: ChartPeriodPoint[];
};

export type ChartBucketPeriodOptions = {
  aggregate?: ChartPeriodAggregate;
  pointLabel?: (dayIndex: number) => string;
  bucketLabel?: (startIndex: number, endIndex: number) => string;
};

/** Segment count for a period strip — display ticks (may be fewer than raw `dayCount`). */
export function resolvePeriodSegments(period: ChartPeriod): number {
  if (period.segments != null) {
    return period.segments;
  }

  switch (period.kind) {
    case "week":
      return 7;
    case "month":
      return period.dayCount ?? 30;
    case "quarter":
      return 13;
    case "year":
      return 12;
    case "rolling":
      return 30;
  }
}

/** Visual preset for a period kind — padding tuned for tick density. */
export function resolvePeriodSegmentPreset(period: ChartPeriod): ChartSegmentPreset {
  switch (period.kind) {
    case "week":
      return "periodWeek";
    case "month":
    case "rolling":
      return "periodMonth";
    case "quarter":
      return "periodQuarter";
    case "year":
      return "periodYear";
  }
}

function clampUnitRate(value: number): number {
  if (Number.isNaN(value)) {
    return 0;
  }

  return Math.min(1, Math.max(0, value));
}

/** Pad or truncate rates to the resolved segment count (1:1 — prefer {@link chartBucketPeriodData}). */
export function chartNormalizePeriodData(data: readonly number[], segmentCount: number): number[] {
  return Array.from({ length: segmentCount }, (_, index) => clampUnitRate(data[index] ?? 0));
}

function aggregateRates(rates: number[], aggregate: ChartPeriodAggregate): number {
  if (rates.length === 0) {
    return 0;
  }

  if (aggregate === "max") {
    return Math.max(...rates);
  }

  if (aggregate === "min") {
    return Math.min(...rates);
  }

  return rates.reduce((sum, rate) => sum + rate, 0) / rates.length;
}

/**
 * Map raw daily (or finer) rates to display buckets.
 * When `data.length` > `segmentCount`, groups points (e.g. 90 days → 30 ticks × 3 days).
 */
export function chartBucketPeriodData(
  data: readonly number[],
  segmentCount: number,
  options: ChartBucketPeriodOptions = {},
): ChartPeriodBucket[] {
  const aggregate = options.aggregate ?? "avg";
  const pointLabel = options.pointLabel ?? ((index: number) => `Day ${index + 1}`);
  const bucketLabel =
    options.bucketLabel ??
    ((startIndex: number, endIndex: number) =>
      startIndex === endIndex
        ? pointLabel(startIndex)
        : `${pointLabel(startIndex)} – ${pointLabel(endIndex)}`);

  if (segmentCount <= 0) {
    return [];
  }

  if (data.length === 0) {
    return Array.from({ length: segmentCount }, (_, index) => ({
      rate: 0,
      label: pointLabel(index),
      points: [],
    }));
  }

  if (data.length <= segmentCount) {
    return Array.from({ length: segmentCount }, (_, index) => {
      const rate = clampUnitRate(data[index] ?? 0);
      const label = pointLabel(index);

      return {
        rate,
        label,
        points: data[index] != null ? [{ label, rate }] : [],
      };
    });
  }

  return Array.from({ length: segmentCount }, (_, bucketIndex) => {
    const start = Math.floor((bucketIndex * data.length) / segmentCount);
    const end = Math.floor(((bucketIndex + 1) * data.length) / segmentCount);
    const sliceEnd = Math.max(end, start + 1);
    const points: ChartPeriodPoint[] = [];

    for (let index = start; index < sliceEnd; index += 1) {
      points.push({
        label: pointLabel(index),
        rate: clampUnitRate(data[index] ?? 0),
      });
    }

    return {
      rate: aggregateRates(
        points.map((point) => point.rate),
        aggregate,
      ),
      label: bucketLabel(start, sliceEnd - 1),
      points,
    };
  });
}

/** Center-to-center stride for fixed-width ticks. */
export function chartSegmentStride(
  tickSpec: Pick<ChartSegmentTickSpec, "width" | "gap"> = chartSegmentTickSpec,
): number {
  return tickSpec.width + tickSpec.gap;
}

/** Max equal-width ticks that fit in `containerWidth` without shrinking below spec. */
export function chartMaxTicksForWidth(
  containerWidth: number,
  tickSpec: Pick<ChartSegmentTickSpec, "width" | "gap"> = chartSegmentTickSpec,
): number {
  if (containerWidth <= 0) {
    return 0;
  }

  return Math.max(1, Math.floor((containerWidth + tickSpec.gap) / chartSegmentStride(tickSpec)));
}

/** Total SVG width for `tickCount` fixed-width ticks. */
export function chartSegmentBarWidth(
  tickCount: number,
  tickSpec: Pick<ChartSegmentTickSpec, "width" | "gap"> = chartSegmentTickSpec,
): number {
  if (tickCount <= 0) {
    return 0;
  }

  return tickCount * tickSpec.width + (tickCount - 1) * tickSpec.gap;
}

export function chartSegmentX(
  index: number,
  tickSpec: Pick<ChartSegmentTickSpec, "width" | "gap"> = chartSegmentTickSpec,
): number {
  return index * chartSegmentStride(tickSpec);
}

export function chartSegmentTickCenterX(
  index: number,
  tickSpec: Pick<ChartSegmentTickSpec, "width" | "gap"> = chartSegmentTickSpec,
): number {
  return chartSegmentX(index, tickSpec) + tickSpec.width / 2;
}

/** Resolve segment visual config — capacity presets include default tick count. */
export function resolveSegmentBarConfig(options: {
  mode: ChartSegmentedBarMode;
  preset?: ChartSegmentPreset;
  segments?: number;
  period?: ChartPeriod;
  dataLength?: number;
}): {
  preset: ChartSegmentPreset;
  config: ChartSegmentPresetConfig;
  segmentCount: number;
} {
  const { mode, preset, segments, period, dataLength = 0 } = options;

  if (mode === "period") {
    const resolvedPeriod = period ?? { kind: "month" as const, dayCount: dataLength || 30 };
    const resolvedPreset = preset ?? resolvePeriodSegmentPreset(resolvedPeriod);
    const segmentCount =
      segments ?? resolvedPeriod.segments ?? resolvePeriodSegments(resolvedPeriod);

    return {
      preset: resolvedPreset,
      config: chartSegmentPresets[resolvedPreset],
      segmentCount,
    };
  }

  const resolvedPreset = preset ?? "default";
  const config = chartSegmentPresets[resolvedPreset];
  const segmentCount =
    segments ??
    ("segments" in config ? config.segments : undefined) ??
    chartSegmentPresets.default.segments;

  return {
    preset: resolvedPreset,
    config,
    segmentCount,
  };
}

/**
 * Capacity meter layout — fixed 5px ticks, flex gap so the bar fills `containerWidth`.
 * Reduces tick count only when the card cannot fit the requested segments at min gap.
 */
export function resolveCapacityBarLayout(
  containerWidth: number,
  options: { segments?: number; preset?: ChartSegmentPreset } = {},
): {
  preset: ChartSegmentPreset;
  config: ChartSegmentPresetConfig;
  displayCount: number;
  tickWidth: number;
  gap: number;
  barWidth: number;
} {
  const tickSpec = chartSegmentTickSpec;
  const preset = options.preset ?? "default";
  const config = chartSegmentPresets[preset];
  const requestedSegments =
    options.segments ??
    ("segments" in config ? config.segments : undefined) ??
    chartSegmentPresets.default.segments;
  const maxFit = chartMaxTicksForWidth(containerWidth, tickSpec);
  const displayCount = Math.max(1, Math.min(requestedSegments, maxFit));
  const totalTickWidth = displayCount * tickSpec.width;
  const gap =
    displayCount > 1 ? Math.max(tickSpec.gap, (containerWidth - totalTickWidth) / (displayCount - 1)) : 0;

  return {
    preset,
    config,
    displayCount,
    tickWidth: tickSpec.width,
    gap,
    barWidth: containerWidth,
  };
}

export function chartSegmentPosition(
  index: number,
  tickWidth: number,
  gap: number,
): number {
  return index * (tickWidth + gap);
}

export function chartSegmentTickCenter(
  index: number,
  tickWidth: number,
  gap: number,
): number {
  return chartSegmentPosition(index, tickWidth, gap) + tickWidth / 2;
}

/** Segmented bar fill — `velocity` = single-tone fade; `semantic` = RAG (red → orange → yellow → green). */
export const chartSegmentFillVariants = {
  solid: {
    kind: "solid" as const,
  },
  velocity: {
    kind: "velocity" as const,
    startOpacity: 1,
    endOpacity: 0.22,
  },
  semantic: {
    kind: "semantic" as const,
    /** Full-bar RAG scale — each tick picks up hue by position (0 → capacity). */
    stops: [
      { offset: 0, color: "var(--color-chart-rag-1)" },
      { offset: 0.33, color: "var(--color-chart-rag-2)" },
      { offset: 0.66, color: "var(--color-chart-rag-3)" },
      { offset: 1, color: "var(--color-chart-rag-4)" },
    ],
  },
} as const;

export type ChartSegmentFillVariant = keyof typeof chartSegmentFillVariants;

/** v1 categorical series palette — 12 distinguishable hues, no semantic meaning (ADR-0013). */
export const chartCategoricalCount = 12 as const;

export const chartCategoricalPalette = [
  "var(--color-chart-categorical-1)",
  "var(--color-chart-categorical-2)",
  "var(--color-chart-categorical-3)",
  "var(--color-chart-categorical-4)",
  "var(--color-chart-categorical-5)",
  "var(--color-chart-categorical-6)",
  "var(--color-chart-categorical-7)",
  "var(--color-chart-categorical-8)",
  "var(--color-chart-categorical-9)",
  "var(--color-chart-categorical-10)",
  "var(--color-chart-categorical-11)",
  "var(--color-chart-categorical-12)",
] as const;

export type ChartCategoricalIndex = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

/** Resolve stroke/fill for series index — wraps modulo palette length. */
export function chartSeriesColor(index: number): string {
  const normalized =
    ((index % chartCategoricalPalette.length) + chartCategoricalPalette.length) %
    chartCategoricalPalette.length;
  return chartCategoricalPalette[normalized]!;
}

/** Format ratio as whole-percent display copy — e.g. 0.72 → "72%". */
export function chartFormatPercent(value: number, max: number): string {
  if (max <= 0) {
    return "0%";
  }

  return `${Math.round((value / max) * 100)}%`;
}

/** Indicator style for tooltip rows — shadcn Chart parity (ADR-0015). */
export const chartTooltipIndicators = ["dot", "line", "dashed", "square", "tick"] as const;

export type ChartTooltipIndicator = (typeof chartTooltipIndicators)[number];

/** Direction for a tabular legend delta. Omitted direction is flat. */
export type ChartSeriesConfigDelta = {
  label: string;
  direction?: "up" | "down" | "flat";
};

/**
 * How a series draws. `default` — solid line with an area fill in `color`. `reference` — a dashed line in the subtler
 * text colour (`color` is ignored), no fill, under every default series (over bars); legend and tooltip show the
 * dash. For a comparison line such as the previous period. `bar` — a bar per point in the bar grey (`color` is
 * ignored; `barTone` on **Chart.Cartesian** picks the ink or pending bars); a missing value draws no bar.
 */
export const chartSeriesVariants = ["default", "reference", "bar"] as const;

export type ChartSeriesVariant = (typeof chartSeriesVariants)[number];

/**
 * How a reference series draws — `line` (default, the dashed line) or `tick` (bar charts: a 2px ink tick across each
 * bar at that bar's reference value; legend and tooltip show the tick).
 */
export const chartSeriesReferenceMarks = ["line", "tick"] as const;

export type ChartSeriesReferenceMark = (typeof chartSeriesReferenceMarks)[number];

/** Bar series fill — `bar` (the bar grey, default) or `series` (the entry's `color`). */
export const chartSeriesBarFills = ["bar", "series"] as const;

export type ChartSeriesBarFill = (typeof chartSeriesBarFills)[number];

/** A Cartesian point as `missingLabel` sees it — the same shape as `ChartCartesianPoint`. */
export type ChartSeriesMissingLabelPoint = {
  date: Date;
  [seriesKey: string]: Date | number | null | undefined;
};

/**
 * Tooltip text for a missing value: one string for every missing point, or a function of the point and the series
 * key returning the text, or `null` / `undefined` for no row at that point.
 */
export type ChartSeriesMissingLabel =
  | string
  | ((point: ChartSeriesMissingLabelPoint, key: string) => string | null | undefined);

/** The tooltip text for a missing value at `point`, or `null` when the row drops. */
export function chartResolveMissingLabel(
  missingLabel: ChartSeriesMissingLabel | undefined,
  point: ChartSeriesMissingLabelPoint,
  key: string,
): string | null {
  const label = typeof missingLabel === "function" ? missingLabel(point, key) : missingLabel;
  return label == null || label === "" ? null : label;
}

/** One series entry — shared by tooltip, legend, and Area marks. */
export type ChartSeriesConfigEntry = {
  label: string;
  color: string;
  /**
   * `reference` — dashed muted line, no fill, drawn under the other series and over bars. `bar` — a bar per point
   * (Cartesian). Default `default`.
   */
  variant?: ChartSeriesVariant;
  /**
   * Key of a `Date` field on each point holding this series' own date — the tooltip shows it beside the value
   * (the previous period's day at the same x). Cartesian only.
   */
  dateKey?: string;
  /**
   * Tooltip text in place of a missing (`null`) value, such as "Not reported yet". Without it a missing value drops
   * the row. A function decides per point — "Not reported yet" on a pending day, "No data" on a real gap — and
   * returns `null` / `undefined` to drop the row at that point. Cartesian only.
   */
  missingLabel?: ChartSeriesMissingLabel;
  /**
   * Bar series — the bars' fill: `"bar"` (default, the bar grey; `color` is ignored) or `"series"` (`color`, the
   * way a line takes it — legend and tooltip marks follow). `barTone` `emphasis` stays the ink; `pending` outlines
   * in `color`. Cartesian only.
   */
  barFill?: ChartSeriesBarFill;
  /**
   * Tooltip value text for this series — `(value) => \`${value.toFixed(1)}%\`` reads a rate as "6.1%". Default:
   * locale digits, two decimals at most. Also used in each bar's accessible name. Missing values keep `missingLabel`.
   */
  valueFormat?: (value: number) => string;
  /**
   * Reference series — run the dashed line to both edges of the plot, level with its first and last values (a
   * median or a pooled rate across every bar; a single point draws a full-width line). Default: the line runs
   * between its first and last points only. Cartesian only.
   */
  extendToEdges?: boolean;
  /**
   * Reference series — `"line"` (default, the dashed line) or `"tick"`: on a bar chart, a 2px tick with round ends in
   * the text colour across each bar (1px past both sides), its bottom edge at the bar's reference value — the previous
   * period on each bar. On an ink (`emphasis`) bar the tick draws in the surface colour where it crosses the bar; a
   * `pending` bar and a missing value draw none. The legend and tooltip key is the tick. A chart without bars draws
   * the dashed line. Cartesian only.
   */
  mark?: ChartSeriesReferenceMark;
  /**
   * The entry is the legend key of the chart's pins ("Pins mark the day you posted"), not a series that draws. It changes
   * forced colours (Windows high contrast) only, where its colour is gone: the key is an 8px dot in the text colour, as
   * the pins are, in the same box, so it differs from the bars' square. **Chart.Legend** only.
   */
  pinsKey?: boolean;
  /** Tabular legend — mono value, already formatted ("1,569"). */
  value?: string;
  /** Tabular legend — whole percent ("46%"). */
  percent?: string;
  /** Tabular legend — signed change ("+8%"). */
  delta?: ChartSeriesConfigDelta;
};

/** Series labels and colors decoupled from data shape (shadcn ChartConfig). */
export type ChartSeriesConfig = Record<string, ChartSeriesConfigEntry>;

/** True for a `variant: "reference"` entry. */
export function isChartReferenceSeries(entry: ChartSeriesConfigEntry | undefined): boolean {
  return entry?.variant === "reference";
}

/** True for a reference entry drawn as ticks (`mark: "tick"`). */
export function isChartReferenceTickSeries(entry: ChartSeriesConfigEntry | undefined): boolean {
  return isChartReferenceSeries(entry) && entry?.mark === "tick";
}

/** True for a `variant: "bar"` entry. */
export function isChartBarSeries(entry: ChartSeriesConfigEntry | undefined): boolean {
  return entry?.variant === "bar";
}

/**
 * The colour a series draws in — the placeholder text colour (`chartUiTokens.reference`) for a reference series,
 * the bar grey (`chartUiTokens.bar`) for a bar series, else `entry.color`.
 */
export function chartSeriesDisplayColor(entry: ChartSeriesConfigEntry | undefined): string {
  if (entry == null) {
    return chartUiTokens.axis;
  }
  if (isChartReferenceSeries(entry)) {
    return entry.mark === "tick" ? chartUiTokens.referenceTick : chartUiTokens.reference;
  }
  return isChartBarSeries(entry) && entry.barFill !== "series" ? chartUiTokens.bar : entry.color;
}

/** Places with a look of their own in forced colours; after these they start again. */
const forcedSeriesPlaces = 12;

/**
 * A series' look in forced colours (Windows high contrast), where its colour is gone: `"bar"` for a bar series, else its
 * place among the config's lines or parts, from `"1"`. The theme's `forced-chart-series` turns it into an ink and a dash.
 * The plot, the legend and the tooltip read the same config, so they agree. `undefined` for a reference series, which has
 * its own dash or tick, and `"pins"` for the key of the pins, which takes no place.
 */
export function chartForcedSeries(config: ChartSeriesConfig, key: string): string | undefined {
  const entry = config[key];
  if (entry == null || isChartReferenceSeries(entry)) {
    return undefined;
  }
  if (entry.pinsKey) {
    return "pins";
  }
  if (isChartBarSeries(entry)) {
    return "bar";
  }
  const lines = Object.keys(config).filter(
    (name) => !isChartReferenceSeries(config[name]) && !isChartBarSeries(config[name]) && !config[name]?.pinsKey,
  );
  return String((lines.indexOf(key) % forcedSeriesPlaces) + 1);
}

/** From the third line on, a dash tells the lines apart in forced colours. */
export function chartForcedDashed(series: string | undefined): boolean {
  return Number(series) > 2;
}

/** The tooltip and legend key of a reference series — the tick it draws, else the dash. */
export function chartReferenceIndicator(entry: ChartSeriesConfigEntry | undefined): "dashed" | "tick" {
  return isChartReferenceTickSeries(entry) ? "tick" : "dashed";
}

/** Tooltip text for a series value — the entry's `valueFormat`, else `chartFormatTooltipValue`. */
export function chartFormatSeriesValue(entry: ChartSeriesConfigEntry | undefined, value: number): string {
  return entry?.valueFormat != null ? entry.valueFormat(value) : chartFormatTooltipValue(value);
}

/**
 * A bar series entry — `{ label, color: the bar grey, variant: "bar" }` plus optional `missingLabel`, `valueFormat`,
 * `barFill: "series"` with a `color` (bars in a series colour), and `pinsKey` for the legend key of the pins.
 */
export function chartBarSeriesEntry(
  label: string,
  options?: Pick<ChartSeriesConfigEntry, "missingLabel" | "barFill" | "valueFormat" | "pinsKey"> &
    Partial<Pick<ChartSeriesConfigEntry, "color">>,
): ChartSeriesConfigEntry {
  return { label, color: chartUiTokens.bar, variant: "bar", ...options };
}

/**
 * A reference series entry — `{ label, color: muted, variant: "reference" }` plus optional `dateKey` / `missingLabel`,
 * `valueFormat`, `extendToEdges` and `mark: "tick"` (a tick on each bar).
 */
export function chartReferenceSeriesEntry(
  label: string,
  options?: Pick<ChartSeriesConfigEntry, "dateKey" | "missingLabel" | "valueFormat" | "extendToEdges" | "mark">,
): ChartSeriesConfigEntry {
  return { label, color: chartUiTokens.reference, variant: "reference", ...options };
}

/** Build categorical series config from keys + labels. */
export function chartSeriesConfigFromKeys(
  entries: ReadonlyArray<{ key: string; label: string }>,
  options?: { colorStartIndex?: number },
): ChartSeriesConfig {
  const start = options?.colorStartIndex ?? 0;
  return Object.fromEntries(
    entries.map(({ key, label }, index) => [
      key,
      { label, color: chartSeriesColor(start + index) },
    ]),
  );
}

/** Single semantic series — uses **ChartTone** stroke token, not categorical. */
export function chartSeriesConfigFromTone(
  key: string,
  label: string,
  tone: ChartTone = "primary",
): ChartSeriesConfig {
  const color = chartStroke(tone);
  return { [key]: { label, color } };
}

/** Tabular tooltip value — locale-aware grouping, no currency assumptions. */
export function chartFormatTooltipValue(value: number): string {
  return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

/** From here an axis value is short: "10K". */
const CHART_AXIS_COMPACT_FROM = 10_000;

const chartCompactFormat = (decimals: number) =>
  new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: decimals });

/** Default y-axis tick — integer grouping; compact notation from 10k+. */
export function chartFormatAxisValue(value: number): string {
  if (!Number.isFinite(value)) {
    return "";
  }

  if (Math.abs(value) >= CHART_AXIS_COMPACT_FROM) {
    return chartCompactFormat(1).format(value);
  }

  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(value);
}

/** Past this many decimals two short numbers are left the same (a billion, by ones, needs nine). */
const CHART_AXIS_MAX_DECIMALS = 9;

/**
 * {@link chartFormatAxisValue} for all the ticks of one axis: where two short numbers would read the same ("10K" for
 * 10,010 and 10,020), every short one takes just enough decimals to differ ("10.01K", "10.02K").
 */
export function chartAxisValueFormatter(ticks: readonly number[]): (value: number) => string {
  const short = [...new Set(ticks)].filter((tick) => Number.isFinite(tick) && Math.abs(tick) >= CHART_AXIS_COMPACT_FROM);
  for (let decimals = 1; decimals <= CHART_AXIS_MAX_DECIMALS; decimals += 1) {
    const format = chartCompactFormat(decimals);
    if (new Set(short.map((tick) => format.format(tick))).size < short.length) continue;
    return (value) => (Math.abs(value) >= CHART_AXIS_COMPACT_FROM && Number.isFinite(value) ? format.format(value) : chartFormatAxisValue(value));
  }
  return chartFormatAxisValue;
}

/** Compact x-axis date — context carries the year; ticks prioritize scanability. */
export function chartFormatAxisDateLabel(
  date: Date,
  periodKind?: ChartPeriodKind,
): string {
  if (periodKind === "year") {
    return new Intl.DateTimeFormat(undefined, { month: "short" }).format(date);
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(date);
}

/** Full tooltip date — period-aware precision without compact-axis constraints. */
export function chartFormatTooltipLabel(date: Date, periodKind?: ChartPeriodKind): string {
  if (periodKind === "year") {
    return new Intl.DateTimeFormat(undefined, { month: "short", year: "numeric" }).format(date);
  }

  if (periodKind === "quarter") {
    return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date);
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export type ChartTooltipItem = {
  /** Config key — matches ChartSeriesConfig. */
  key: string;
  label: string;
  value: string | number;
  color: string;
  /** Mark for this row — `dashed` draws the reference series' dashed line, `tick` its tick; overrides the panel's `indicator`. */
  indicator?: ChartTooltipIndicator;
  /** Secondary text after the label — the series' own date. */
  detail?: string;
  /** The value is the series' `missingLabel`, not a number — shown in the muted colour. */
  missing?: boolean;
  /** Set by **Chart.Cartesian**: the series' look in forced colours, where its `color` is not used. */
  forcedSeries?: string;
};

/** Map active series values + config to tooltip rows. */
export function chartTooltipItemsFromConfig(
  config: ChartSeriesConfig,
  values: Record<string, number | string | null | undefined>,
  keys?: string[],
): ChartTooltipItem[] {
  const order = keys ?? Object.keys(config);
  return order
    .filter((key) => {
      if (config[key] == null) {
        return false;
      }
      const raw = values[key];
      if (raw == null) {
        return false;
      }
      if (typeof raw === "number" && !Number.isFinite(raw)) {
        return false;
      }
      return true;
    })
    .map((key) => {
      const entry = config[key]!;
      const raw = values[key]!;
      return {
        key,
        label: entry.label,
        forcedSeries: chartForcedSeries(config, key),
      color: chartSeriesDisplayColor(entry),
        value: typeof raw === "number" ? chartFormatSeriesValue(entry, raw) : raw,
        ...(isChartReferenceSeries(entry) ? { indicator: chartReferenceIndicator(entry) } : {}),
        ...(isChartBarSeries(entry) ? { indicator: "square" as const } : {}),
      };
    });
}

/** Bundled theme for Chart patterns and custom visx compositions in consumer apps. */
export const chartTheme = {
  colors: chartColorTokens,
  ui: chartUiTokens,
  margins: chartMargins,
  cartesianMargins: chartCartesianMargins,
  area: chartAreaPresets,
  segments: chartSegmentPresets,
  segmentFill: chartSegmentFillVariants,
  segmentTick: chartSegmentTickSpec,
  categorical: chartCategoricalPalette,
  chartBucketPeriodData,
  chartMaxTicksForWidth,
  chartNormalizePeriodData,
  chartSegmentBarWidth,
  chartSegmentTickCenterX,
  chartSegmentX,
  chartSeriesColor,
  resolveChartPeriodDayCount,
  chartPeriodKindFromValue,
  resolvePeriodSegmentPreset,
  resolvePeriodSegments,
  resolveSegmentBarConfig,
  resolveCapacityBarLayout,
  chartStroke,
  chartFill,
  chartGradientStops,
  chartFormatPercent,
  chartFormatTooltipLabel,
  chartFormatTooltipValue,
  chartFormatSeriesValue,
  chartSeriesConfigFromKeys,
  chartSeriesConfigFromTone,
  chartTooltipItemsFromConfig,
  chartReferenceSeriesEntry,
  chartSeriesDisplayColor,
  isChartReferenceSeries,
  chartGrid,
  resolveChartTone,
} as const;
