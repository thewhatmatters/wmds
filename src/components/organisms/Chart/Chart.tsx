import { useId, useLayoutEffect, useMemo, useRef, useState, useEffect, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { Group } from "@visx/group";
import { useMotionValueEvent, useReducedMotion, useSpring } from "motion/react";
import { cn } from "../../../lib/cn";
import {
  chartSegmentFillVariants,
  chartSegmentPresets,
  chartSegmentPosition,
  chartStroke,
  chartUiTokens,
  resolveCapacityBarLayout,
  type ChartSegmentFillVariant,
  type ChartSegmentPreset,
  type ChartTone,
} from "../../../lib/chartTheme";
import { chartFrameClasses, chartSegmentBarFadeStopClasses, chartSegmentBarFallbackClasses, chartSegmentBarFallbackTickClasses, chartSegmentBarHostClasses } from "./chartStyles";
import { ChartSegmentedRing } from "./ChartSegmentedRing";
import { ChartLegend } from "./ChartLegend";
import { ChartTooltipContent } from "./ChartTooltipContent";
import { ChartLoading } from "./ChartLoading";
import { ChartRankedBars } from "./ChartRankedBars";
import { ChartUnitGrid } from "./ChartUnitGrid";
import { ChartDistributionStrip } from "./ChartDistributionStrip";
import { ChartHeatmap } from "./ChartHeatmap";
import { ChartCalendarHeatmap } from "./ChartCalendarHeatmap";
import {
  chartSegmentedBarSpringConfig,
  type ChartSegmentedBarAnimate,
} from "./chartSegmentedBarMotion";
import {
  ChartCartesian,
  ChartCartesianAreaSeries,
  ChartCartesianAxisBottom,
  ChartCartesianAxisLeft,
  ChartCartesianBarSeries,
  ChartCartesianGrid,
  ChartCartesianNoData,
  ChartCartesianTooltipLayer,
} from "./ChartCartesian";

export {
  chartKpiHeroRowClasses,
  chartKpiHeroValueClasses,
  chartKpiTrendLabelClasses,
  chartKpiTrendRowClasses,
  chartKpiTrendValueClasses,
} from "./chartStyles";

export type { ChartSegmentFillVariant, ChartSegmentPreset, ChartTone } from "../../../lib/chartTheme";
export type { ChartSegmentedBarAnimate } from "./chartSegmentedBarMotion";
export type {
  ChartSegmentedRingProps,
  ChartSegmentedRingSize,
  ChartSegmentedRingUnavailable,
} from "./ChartSegmentedRing";
export { chartSegmentedRingSegmentDefault, chartSegmentedRingSizes } from "./ChartSegmentedRing";
export {
  chartCategoricalCount,
  chartCategoricalPalette,
  chartFormatPercent,
  chartMaxTicksForWidth,
  chartSegmentBarWidth,
  chartSegmentFillVariants,
  chartSegmentPresets,
  chartSegmentTickSpec,
  resolveCapacityBarLayout,
  resolveSegmentBarConfig,
} from "../../../lib/chartTheme";

/** Layout-only — width, margin in dashboard grids. */
export type ChartLayoutClassName = string;

export interface ChartSegmentedBarProps {
  /** Filled amount — e.g. occupied units. */
  value: number;
  /** Capacity — e.g. total units. */
  max: number;
  /** Semantic fill for filled segments. */
  tone?: ChartTone;
  /** `solid` | `velocity` (tone fade) | `semantic` (RAG red → orange → yellow → green). */
  fill?: ChartSegmentFillVariant;
  /** Tick count target — defaults to 60; bar fills card width with fixed 5px ticks + flex gap (min 1px). */
  segments?: number;
  preset?: ChartSegmentPreset;
  /** Accessible name — defaults to percent of max. */
  label?: string;
  /** Spring fill on mount — `initial` when data replaces **Chart.Loading**; not for retrieving UI. */
  animate?: ChartSegmentedBarAnimate;
  className?: ChartLayoutClassName;
}

export interface ChartFrameProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** CSS length for segment marks — defaults to preset height via inline var. */
  segmentHeight?: number;
  className?: ChartLayoutClassName;
}

function ChartFrameRoot({
  children,
  segmentHeight = chartSegmentPresets.default.height,
  className,
  style,
  ...props
}: ChartFrameProps) {
  return (
    <div
      className={cn(chartFrameClasses, className)}
      style={
        {
          ...style,
          "--chart-segment-height": `${segmentHeight}px`,
        } as CSSProperties
      }
      {...props}
    >
      {children}
    </div>
  );
}

function resolveSegmentFill({
  isFilled,
  usesBarGradient,
  gradientId,
  fillColor,
  trackColor,
}: {
  isFilled: boolean;
  usesBarGradient: boolean;
  gradientId: string;
  fillColor: string;
  trackColor: string;
}): string {
  if (isFilled && usesBarGradient) {
    return `url(#${gradientId})`;
  }
  if (isFilled) {
    return fillColor;
  }
  return trackColor;
}

function ChartSegmentedBarInner({
  width,
  value,
  max,
  tone = "primary",
  fill = "solid",
  segments: segmentsProp,
  preset = "default",
  label,
  gradientId,
  fillProgress,
}: Omit<ChartSegmentedBarProps, "className" | "animate"> & {
  width: number;
  gradientId: string;
  /** Normalized fill 0–1 — spring-animated when `animate="initial"`. */
  fillProgress: number;
}) {
  const layout = resolveCapacityBarLayout(width, { preset, segments: segmentsProp });
  const { config: presetConfig, displayCount, tickWidth, gap, barWidth } = layout;
  const height = presetConfig.height;
  const radius = presetConfig.segmentRadius;
  const safeMax = max > 0 ? max : 1;
  const clampedValue = Math.min(Math.max(value, 0), safeMax);
  const percentLabel = `${Math.round((clampedValue / safeMax) * 100)}%`;
  const ariaLabel = label ?? `${percentLabel} of capacity`;
  const filledSegments = Math.min(
    displayCount,
    Math.max(0, Math.round(fillProgress * displayCount)),
  );
  const ariaValueNow = Math.round(fillProgress * clampedValue);

  const segmentIndexes = useMemo(
    () => Array.from({ length: displayCount }, (_, index) => index),
    [displayCount],
  );

  const fillColor = chartStroke(tone);
  const trackColor = chartUiTokens.placeholder;
  const usesBarGradient = fill === "velocity" || fill === "semantic";
  const usesGradientDefs = usesBarGradient;

  if (width <= 0) {
    return null;
  }

  return (
    <svg
      width={barWidth}
      height={height}
      role="meter"
      aria-label={ariaLabel}
      aria-valuenow={ariaValueNow}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      className="block w-full max-w-full"
    >
      {usesGradientDefs ? (
        <defs>
          <linearGradient
            id={gradientId}
            x1={0}
            x2={barWidth}
            y1={0}
            y2={0}
            gradientUnits="userSpaceOnUse"
          >
            {fill === "velocity" ? (
              <>
                <stop
                  offset="0%"
                  stopColor={fillColor}
                  stopOpacity={chartSegmentFillVariants.velocity.startOpacity}
                  className={chartSegmentBarFadeStopClasses}
                />
                <stop
                  offset="100%"
                  stopColor={fillColor}
                  stopOpacity={chartSegmentFillVariants.velocity.endOpacity}
                  className={chartSegmentBarFadeStopClasses}
                />
              </>
            ) : (
              chartSegmentFillVariants.semantic.stops.map((stop) => (
                <stop key={stop.offset} offset={`${stop.offset * 100}%`} stopColor={stop.color} />
              ))
            )}
          </linearGradient>
        </defs>
      ) : null}
      <Group>
        {segmentIndexes.map((index) => {
          const x = chartSegmentPosition(index, tickWidth, gap);
          const isFilled = index < filledSegments;

          return (
            <rect
              key={index}
              x={x}
              y={0}
              width={tickWidth}
              height={height}
              rx={radius}
              ry={radius}
              fill={resolveSegmentFill({
                isFilled,
                usesBarGradient,
                gradientId,
                fillColor,
                trackColor,
              })}
            />
          );
        })}
      </Group>
    </svg>
  );
}

function chartSegmentFallbackCount(segments: number | undefined, preset: ChartSegmentPreset): number {
  const config = chartSegmentPresets[preset];
  return (
    segments ??
    ("segments" in config ? config.segments : undefined) ??
    chartSegmentPresets.default.segments
  );
}

function chartSegmentFallbackColor(
  index: number,
  count: number,
  filled: number,
  tone: ChartTone,
  fill: ChartSegmentFillVariant,
): { color: string; opacity: number } {
  if (index >= filled) {
    return { color: chartUiTokens.placeholder, opacity: 1 };
  }
  if (fill === "semantic") {
    const t = count <= 1 ? 1 : index / (count - 1);
    const stops = chartSegmentFillVariants.semantic.stops;
    let color: string = stops[0].color;
    for (const stop of stops) {
      if (t + 0.001 >= stop.offset) {
        color = stop.color;
      }
    }
    return { color, opacity: 1 };
  }
  if (fill === "velocity") {
    const t = count <= 1 ? 0 : index / (count - 1);
    const { startOpacity, endOpacity } = chartSegmentFillVariants.velocity;
    return { color: chartStroke(tone), opacity: startOpacity + (endOpacity - startOpacity) * t };
  }
  return { color: chartStroke(tone), opacity: 1 };
}

/** CSS ticks for the server render and the frame before ResizeObserver reports a width. */
function ChartSegmentedBarFallback({
  value,
  max,
  tone = "primary",
  fill = "solid",
  segments,
  preset = "default",
  label,
}: Omit<ChartSegmentedBarProps, "className" | "animate">) {
  const count = chartSegmentFallbackCount(segments, preset);
  const safeMax = max > 0 ? max : 1;
  const clamped = Math.min(Math.max(Number.isFinite(value) ? value : 0, 0), safeMax);
  const filled = Math.round((clamped / safeMax) * count);
  const percentLabel = `${Math.round((clamped / safeMax) * 100)}%`;
  const ariaLabel = label ?? `${percentLabel} of capacity`;

  return (
    <div
      role="meter"
      aria-label={ariaLabel}
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuetext={percentLabel}
      data-chart-segment-fallback=""
      className={chartSegmentBarFallbackClasses}
    >
      {Array.from({ length: count }, (_, index) => {
        const swatch = chartSegmentFallbackColor(index, count, filled, tone, fill);
        return (
          <span
            key={index}
            data-segment=""
            data-filled={index < filled ? "true" : "false"}
            className={chartSegmentBarFallbackTickClasses}
            style={{ backgroundColor: swatch.color, opacity: swatch.opacity }}
          />
        );
      })}
    </div>
  );
}

function useChartHostWidth<T extends HTMLElement>() {
  const hostRef = useRef<T>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const node = hostRef.current;
    if (!node) {
      return;
    }

    const measure = () => {
      setWidth(node.getBoundingClientRect().width);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return { hostRef, width };
}

function ChartSegmentedBar({
  value,
  max,
  tone = "primary",
  fill = "solid",
  segments,
  preset = "default",
  label,
  animate = "initial",
  className,
}: ChartSegmentedBarProps) {
  const { hostRef, width } = useChartHostWidth<HTMLDivElement>();
  const gradientId = useId().replace(/:/g, "");
  const layout = resolveCapacityBarLayout(width, { preset, segments });
  const height = layout.config.height;
  const shouldReduceMotion = useReducedMotion();
  const shouldEnter = animate === "initial" && !shouldReduceMotion;
  const safeMax = max > 0 ? max : 1;
  const targetProgress = Math.min(Math.max(value, 0), safeMax) / safeMax;
  const springProgress = useSpring(shouldEnter ? 0 : targetProgress, chartSegmentedBarSpringConfig);
  const [fillProgress, setFillProgress] = useState(shouldEnter ? 0 : targetProgress);

  useEffect(() => {
    springProgress.set(targetProgress);
  }, [springProgress, targetProgress]);

  useMotionValueEvent(springProgress, "change", (latest) => {
    setFillProgress(latest);
  });

  const resolvedProgress = shouldReduceMotion ? targetProgress : fillProgress;

  return (
    <div
      ref={hostRef}
      className={cn(chartSegmentBarHostClasses, className)}
      style={{ "--chart-segment-height": `${height}px` } as CSSProperties}
    >
      {width > 0 ? (
        <ChartSegmentedBarInner
          width={width}
          value={value}
          max={max}
          tone={tone}
          fill={fill}
          segments={segments}
          preset={preset}
          label={label}
          gradientId={gradientId}
          fillProgress={resolvedProgress}
        />
      ) : (
        <ChartSegmentedBarFallback
          value={value}
          max={max}
          tone={tone}
          fill={fill}
          segments={segments}
          preset={preset}
          label={label}
        />
      )}
    </div>
  );
}

/** Dashboard charts — axis-agnostic shell + scalar / Cartesian patterns. See ADR-0012, ADR-0015, ADR-0027. */
export const Chart = Object.assign(ChartFrameRoot, {
  Frame: ChartFrameRoot,
  SegmentedBar: ChartSegmentedBar,
  SegmentedRing: ChartSegmentedRing,
  RankedBars: ChartRankedBars,
  UnitGrid: ChartUnitGrid,
  DistributionStrip: ChartDistributionStrip,
  Heatmap: ChartHeatmap,
  CalendarHeatmap: ChartCalendarHeatmap,
  Loading: ChartLoading,
  Cartesian: Object.assign(ChartCartesian, {
    Grid: ChartCartesianGrid,
    AxisBottom: ChartCartesianAxisBottom,
    AxisLeft: ChartCartesianAxisLeft,
    NoData: ChartCartesianNoData,
    Area: ChartCartesianAreaSeries,
    Bars: ChartCartesianBarSeries,
    Tooltip: ChartCartesianTooltipLayer,
  }),
  Legend: ChartLegend,
  Tooltip: {
    Content: ChartTooltipContent,
  },
});

export {
  ChartCartesian,
  ChartCartesianAreaSeries,
  ChartCartesianAxisBottom,
  ChartCartesianAxisLeft,
  ChartCartesianBarSeries,
  ChartCartesianGrid,
  ChartCartesianNoData,
  ChartCartesianTooltipLayer,
  chartCartesianBarTones,
  chartCartesianCurves,
  chartCartesianDefinedSegments,
  chartCartesianGapBands,
  chartCartesianGapRuns,
  chartCartesianHasPlottableValues,
  chartCartesianNoDataLabelDefault,
  isChartCartesianNumber,
  isChartCartesianSeriesDefined,
  resolveChartCartesianGapKeys,
  resolveChartCartesianNoData,
  resolveChartCartesianYDomain,
} from "./ChartCartesian";
export type {
  ChartCartesianBarTone,
  ChartCartesianCurve,
  ChartCartesianDefinedSegment,
  ChartCartesianGapBand,
  ChartCartesianGapMode,
  ChartCartesianGapRange,
  ChartCartesianGapRun,
  ChartCartesianNoDataOptions,
  ChartCartesianNoDataProp,
  ChartCartesianPoint,
  ChartCartesianProps,
  ChartCartesianYDomain,
} from "./ChartCartesian";
export { ChartLoading, ChartLegend, ChartRankedBars, ChartUnitGrid, ChartDistributionStrip, ChartHeatmap, ChartCalendarHeatmap, ChartTooltipContent };
export { buildCalendarHeatmap, calendarHeatmapLevel, chartCalendarHeatmapDefaultThresholds } from "./ChartCalendarHeatmap";
export type {
  ChartCalendarHeatmapDay,
  ChartCalendarHeatmapLabels,
  ChartCalendarHeatmapLayoutClassName,
  ChartCalendarHeatmapLevel,
  ChartCalendarHeatmapProps,
  ChartCalendarHeatmapThresholds,
  ChartCalendarHeatmapWeek,
} from "./ChartCalendarHeatmap";
export type { ChartLoadingLayoutClassName, ChartLoadingProps } from "./ChartLoading";
export type { ChartLegendProps, ChartLegendLayoutClassName, ChartLegendVariant } from "./ChartLegend";
export type {
  ChartRankedBarItem,
  ChartRankedBarsAnimate,
  ChartRankedBarsLayoutClassName,
  ChartRankedBarsProps,
} from "./ChartRankedBars";
export type {
  ChartUnitGridLayoutClassName,
  ChartUnitGridPart,
  ChartUnitGridProps,
} from "./ChartUnitGrid";
export type {
  ChartDistributionItem,
  ChartDistributionReference,
  ChartDistributionStripLayoutClassName,
  ChartDistributionStripProps,
} from "./ChartDistributionStrip";
export type {
  ChartHeatmapAxisItem,
  ChartHeatmapCell,
  ChartHeatmapLayoutClassName,
  ChartHeatmapProps,
} from "./ChartHeatmap";
export type {
  ChartTooltipContentProps,
  ChartTooltipContentLayoutClassName,
} from "./ChartTooltipContent";
