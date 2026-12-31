import { AxisBottom, AxisLeft } from "@visx/axis";
import { hideOverlappingLabels, keepLabelsInside } from "./chartLabelFit";
import { curveLinear, curveMonotoneX } from "@visx/curve";
import { localPoint } from "@visx/event";
import { GridColumns, GridRows } from "@visx/grid";
import { LinearGradient } from "@visx/gradient";
import { Group } from "@visx/group";
import { ParentSize } from "@visx/responsive";
import { scaleLinear, scaleTime } from "@visx/scale";
import { chartCartesianYTicks, resolveChartCartesianYDomain, type ChartCartesianYDomain } from "./chartCartesianDomain";
import { AreaClosed, LinePath } from "@visx/shape";
import { line } from "@visx/vendor/d3-shape";
import { useTooltip } from "@visx/tooltip";
import { Clapperboard, GalleryHorizontalEnd, Image as ImageIcon, Type, type LucideIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { Badge } from "../../atoms/Badge/Badge";
import { cn } from "../../../lib/cn";
import {
  chartAreaPresets,
  chartCartesianMargins,
  chartFormatAxisDateLabel,
  chartFormatAxisTick,
  chartFormatTooltipLabel,
  chartBarPendingDashArray,
  chartReferenceDashArray,
  chartSeriesDisplayColor,
  chartUiTokens,
  isChartBarSeries,
  isChartReferenceSeries,
  isChartReferenceTickSeries,
  type ChartPeriodKind,
  type ChartSeriesConfig,
  type ChartVariant,
  chartForcedDashed,
  chartForcedSeries,
} from "../../../lib/chartTheme";
import {
  chartCartesianBarDomain,
  chartCartesianBarKeys,
  chartCartesianBarPath,
  chartCartesianBarSlotWidth,
  chartCartesianBarWidth,
  chartCartesianReferenceTick,
  chartCartesianReferenceTickHeight,
  type ChartCartesianBarTone,
} from "./chartCartesianBars";
import {
  ChartCartesianProvider,
  useChartCartesian,
  type ChartCartesianCurve,
  type ChartCartesianLabelsRoom,
  type ChartCartesianPoint,
  type ChartCartesianTooltipDatum,
  type ChartCartesianTooltipLines,
  type ChartCartesianTooltipLinesResult,
} from "./chartCartesianContext";
import {
  chartCartesianGapBands,
  chartCartesianNoDataMinPillWidth,
  isChartCartesianNumber,
  isChartCartesianSeriesDefined,
  resolveChartCartesianGapKeys,
  resolveChartCartesianNoData,
  type ChartCartesianNoDataProp,
} from "./chartCartesianGaps";
import {
  chartCartesianDrawOrder,
  chartCartesianReferencePoints,
  chartCartesianSplitTooltipLines,
  chartCartesianTooltipItems,
  chartCartesianTooltipLineTexts,
  chartTooltipClampShift,
  chartTooltipVerticalPlacement,
} from "./chartCartesianSeries";
import {
  chartCartesianCalloutIndex,
  chartCartesianCalloutPlacement,
  chartCartesianPinBadgeCount,
  chartCartesianPinBadgeRise,
  chartCartesianPinGap,
  chartCartesianPinMode,
  chartCartesianPinReserve,
  chartCartesianPinSize,
  type ChartCartesianPin,
  type ChartCartesianPinMode,
  type ChartCartesianPinModeOption,
  type ChartCartesianPinType,
  type ChartCartesianRect,
} from "./chartCartesianPins";
import { ChartTooltipPortal } from "./ChartTooltipPortal";
import { ChartTooltipContent } from "./ChartTooltipContent";
import {
  chartCartesianHostClasses,
  chartCartesianDashedLineClasses,
  chartCartesianLineClasses,
  chartForcedDashHiddenClasses,
  chartForcedSeriesFillClasses,
  chartForcedSeriesStopsClasses,
  chartCartesianNoDataOverlayClasses,
  chartCartesianNoDataPillSlotClasses,
  chartCartesianSvgClasses,
  chartCartesianAxisTickLabelClasses,
  chartCartesianAxisTickLabelMonoClasses,
  chartCartesianBarSlotClasses,
  chartCartesianCalloutClasses,
  chartCartesianCalloutInverseClasses,
  chartCartesianCalloutInversePanelClasses,
  chartCartesianPinBadgeClasses,
  chartCartesianPinDotClasses,
  chartCartesianPinFallbackClasses,
  chartCartesianPinImageClasses,
  chartCartesianPinPictureClasses,
  chartCartesianPinsOverlayClasses,
  chartTooltipActiveDotClasses,
  chartTooltipAnchorAboveLeftClasses,
  chartTooltipAnchorAboveRightClasses,
  chartTooltipAnchorBelowLeftClasses,
  chartTooltipAnchorBelowRightClasses,
  chartTooltipCrosshairLineClasses,
  chartTooltipAnchorClasses,
  chartTooltipPlacementWidthClasses,
  chartTooltipPanelClasses,
  chartTooltipPortalClasses,
} from "./chartStyles";
import {
  chartCartesianAreaEnterTransition,
  chartCartesianEnterTransition,
  chartCartesianEnterVariants,
  chartCartesianLineEnterTransition,
  type ChartCartesianAnimate,
} from "./chartCartesianMotion";

export type { ChartCartesianAnimate } from "./chartCartesianMotion";

/** Every `curve` value — `monotone` (default) and `linear`. */
export const chartCartesianCurves = ["monotone", "linear"] as const satisfies readonly ChartCartesianCurve[];

const cartesianCurveFactories = {
  monotone: curveMonotoneX,
  linear: curveLinear,
} as const;

export type {
  ChartCartesianCurve,
  ChartCartesianPoint,
  ChartCartesianTooltipLines,
  ChartCartesianTooltipLinesResult,
} from "./chartCartesianContext";
export type {
  ChartCartesianDefinedSegment,
  ChartCartesianGapBand,
  ChartCartesianGapMode,
  ChartCartesianGapRange,
  ChartCartesianGapRun,
  ChartCartesianNoDataOptions,
  ChartCartesianNoDataProp,
} from "./chartCartesianGaps";
export {
  chartCartesianDefinedSegments,
  chartCartesianGapBands,
  chartCartesianGapRuns,
  chartCartesianHasPlottableValues,
  chartCartesianNoDataLabelDefault,
  isChartCartesianNumber,
  isChartCartesianSeriesDefined,
  resolveChartCartesianGapKeys,
  resolveChartCartesianNoData,
} from "./chartCartesianGaps";

export {
  chartCartesianDrawOrder,
  chartCartesianReferencePoints,
  chartCartesianSeriesDate,
  chartCartesianSplitTooltipLines,
  chartCartesianTooltipItems,
  chartCartesianTooltipLineTexts,
  chartCartesianTooltipOrder,
} from "./chartCartesianSeries";

export type { ChartCartesianBarTone } from "./chartCartesianBars";

/** `calloutTone` on **Chart.Cartesian**: `default` (the tooltip's panel) or `inverse` (an ink panel). */
export const chartCartesianCalloutTones = ["default", "inverse"] as const;

export type ChartCartesianCalloutTone = (typeof chartCartesianCalloutTones)[number];

/** `axes` on **Chart.Cartesian**: `default` (grid and both axes' labels) or `none` (a 1px baseline only). */
export const chartCartesianAxesModes = ["default", "none"] as const;

export type ChartCartesianAxes = (typeof chartCartesianAxesModes)[number];

/** Plot margins with `axes="none"` — the bars run edge to edge, the 1px baseline sits in the bottom margin. */
const CARTESIAN_NO_AXES_MARGIN = { top: 0, right: 0, bottom: 1, left: 0 };

/** The left tick labels end this far from the plot (the axis' tick length and the label's own offset). */
const CARTESIAN_LEFT_LABEL_GAP = 12;
/** The share of a tick label's line that sits above its gridline. */
const CARTESIAN_TOP_LABEL_SHARE = 0.75;
/** No label asks for more room than the default margins give. */
const CARTESIAN_NO_LABELS_ROOM: ChartCartesianLabelsRoom = { left: 0, top: 0 };
/** However long the labels, the plot keeps two fifths of the chart. */
const CARTESIAN_LEFT_MARGIN_MAX_SHARE = 0.6;

/** `tickFont` on **Chart.Cartesian**: `sans` (the caption face) or `mono` (the mono face at 11px). */
export const chartCartesianTickFonts = ["sans", "mono"] as const;

export type ChartCartesianTickFont = (typeof chartCartesianTickFonts)[number];
export {
  chartCartesianBarGap,
  chartCartesianBarTones,
  chartCartesianBarWidth,
} from "./chartCartesianBars";

export type {
  ChartCartesianCalloutPlacement,
  ChartCartesianCalloutSide,
  ChartCartesianPin,
  ChartCartesianPinMode,
  ChartCartesianPinModeOption,
  ChartCartesianPinType,
  ChartCartesianRect,
} from "./chartCartesianPins";
export {
  chartCartesianCalloutPlacement,
  chartCartesianPinMode,
  chartCartesianPinModes,
  chartCartesianPinPictureMinSlot,
  chartCartesianPinReserve,
  chartCartesianPinTypes,
} from "./chartCartesianPins";

export type { ChartCartesianYDomain } from "./chartCartesianDomain";
export { resolveChartCartesianYDomain } from "./chartCartesianDomain";

/** Layout-only — width, min-height in dashboard grids. */
export type ChartCartesianLayoutClassName = string;

export interface ChartCartesianProps {
  data: ChartCartesianPoint[];
  config: ChartSeriesConfig;
  /**
   * Subset and z-order — defaults to Object.keys(config). A `variant: "reference"` series (dashed, muted, no fill)
   * always draws under the others and lists after them in the tooltip.
   */
  seriesKeys?: string[];
  variant?: ChartVariant;
  /** Minimum host height — ParentSize fills width. */
  minHeight?: number;
  periodKind?: ChartPeriodKind;
  xAccessor?: (point: ChartCartesianPoint) => Date;
  yAccessor?: (point: ChartCartesianPoint, key: string) => number;
  /**
   * In-series no-data hatch. Default **on** — contiguous `null` / `undefined`
   * runs get a hatched band + centered **Badge**. `false` disables.
   */
  noData?: ChartCartesianNoDataProp;
  /** Accessible chart summary. */
  "aria-label"?: string;
  /** Mount enter — `initial` fades the plot in once; `none` for static Storybook layouts. Period changes do not re-run. */
  animate?: ChartCartesianAnimate;
  /** Horizontal grid always; vertical dashed columns at x-axis ticks when true (default). */
  verticalGrid?: boolean;
  /**
   * Y-axis tick labels — by default each says exactly the value of its line, short from 10,000 ("10.05K"). When every
   * value drawn is a whole number, only whole numbers get a label: 0 and 1 for counts up to 1, and lines there only.
   * Your own format gets every label and line. The plot starts far enough in for the widest label.
   */
  yTickFormat?: (value: number) => string;
  /**
   * Y-axis range: `"zero"` (default, 0 to the top value), `"data"` (the values' own range, padded — followers, a
   * level that never nears 0), or fixed `[min, max]`.
   */
  yDomain?: ChartCartesianYDomain;
  /** X-axis tick labels — default `Jul 1` (month and day; month only when `periodKind="year"`). Monthly points: `(date) => format(date, { month: "short" })`. */
  xTickFormat?: (date: Date) => string;
  /**
   * X-axis tick dates. Default: about six evenly spaced dates chosen by the scale, which may skip the last point.
   * Pass the points' own dates (`data.map((point) => point.date)`) to label every point, first and last included.
   */
  xTickValues?: Date[];
  /**
   * How every line and area joins its points: `"monotone"` (default — a smooth curve that never overshoots a value)
   * or `"linear"` (straight segments — small whole-number counts, where a curve would suggest values in between).
   */
  curve?: ChartCartesianCurve;
  /**
   * Bar series (`variant: "bar"`) — how each bar draws: `"default"` (the bar grey), `"emphasis"` (ink — the best
   * day) or `"pending"` (a dashed outline — a day or week still coming in). Default: every bar `"default"`.
   */
  barTone?: (point: ChartCartesianPoint, key: string) => ChartCartesianBarTone;
  /**
   * Bar charts — each bar's accessible name ("Aug 24, 6,400 reached, 2 posts"). Default: the date, then each
   * tooltip row's label and value. Everything a pin or a callout shows about the day belongs in it.
   */
  pointLabel?: (point: ChartCartesianPoint) => string;
  /**
   * Bar charts — the widest a bar draws, in px. A bar narrower than its slot stays centred on it, so one or two points
   * don't draw as bars hundreds of px wide. Default: no cap (each bar fills its slot less the gap).
   */
  barMaxWidth?: number;
  /** Bar charts — a fixed gap between bars, in px. Default: 15% of the slot, 1 to 8px. */
  barGap?: number;
  /**
   * Bar charts — the radius of each bar's top corners, in px (`3` rounds them; the baseline end stays square). Never
   * more than half the bar's width or its height. Default: square corners.
   */
  barRadius?: number;
  /**
   * Tooltip header — default the point's date (`periodKind`'s format). Return a post's own date, or a category, when
   * the x position is only a slot. Also opens each bar's accessible name.
   */
  tooltipLabel?: (point: ChartCartesianPoint) => string;
  /**
   * Extra tooltip lines for a point, in the muted caption: a string, a list of strings (one line each) or a small
   * element — under the series rows; or `{ start, end }` to put lines above the rows (a post's type, its caption) and
   * under them ("1.2x typical"). Text lines join each bar's default accessible name; an element does not (say it in
   * `pointLabel`). Return `null` for none.
   */
  tooltipLines?: (point: ChartCartesianPoint) => ChartCartesianTooltipLinesResult;
  /**
   * Bar charts — a pin over a day's bar (a post that day): return `{ src, alt, count, type }`, or `null` for none. On
   * slots 28px and wider a 28px picture in a 2px surface ring (7px corners, a soft shadow), 4px above the bar, with a count badge from 2; narrower
   * slots a 6px dot. A missing or failed picture shows the `type` glyph on a grey square. Pins are not tab stops and
   * screen readers skip them — say the posts in `pointLabel`. The plot keeps the pin row's height free whenever `pin`
   * is set, so nothing moves when pins or pictures arrive.
   */
  pin?: (point: ChartCartesianPoint) => ChartCartesianPin | null;
  /**
   * How pins draw: `"auto"` (default — a picture on slots 28px and wider, a dot below) or `"dot"` (always the 6px dot,
   * whatever the width — weekly bars over 90 days or a year), which also keeps only the dot's pin row free.
   */
  pinMode?: ChartCartesianPinModeOption;
  /**
   * Bar charts — the index in `data` of a point whose tooltip stays open as a callout (the standout day). It sits
   * beside that bar on the side with more room (above it when neither side fits), inside the plot, over as few pins as
   * it can, and never over that bar; above a bar it clears every bar. Where no place leaves the bars clear (a narrow
   * chart, a tall bar) there is none. Hovering or focusing another bar replaces it; it comes back when that tooltip closes. Screen readers skip
   * it — repeat what it says in text by the chart.
   */
  calloutIndex?: number | null;
  /** The narrowest chart, in px, that shows the callout — below it there is none (phones). Default 640. */
  calloutMinWidth?: number;
  /**
   * The callout's own content — replaces the whole panel body (no date header, no series rows) inside the tooltip's
   * panel; a thumbnail, a caption and a line. Placement uses its measured size. Hovering or focusing any bar, the
   * callout's included, still shows the full tooltip. Return `null` for no callout. Hidden from screen readers like
   * the default callout: put what it says in text by the chart.
   */
  calloutContent?: (point: ChartCartesianPoint) => ReactNode;
  /**
   * The callout's panel when `calloutContent` is set: `"default"` (the tooltip's panel) or `"inverse"` — an ink panel
   * with 12px corners and a soft shadow (`--shadow-chart-callout`), where `text-fg` is the surface colour and
   * `text-muted` the surface at 80%, so the content needs no colours of its own (a bold caption, a thumbnail and one
   * line). Without `calloutContent` the callout keeps the tooltip's panel. Default `"default"`.
   */
  calloutTone?: ChartCartesianCalloutTone;
  /**
   * Axis tick labels' face: `"sans"` (default, the caption face) or `"mono"` — the mono face at 11px, tabular, in the
   * same muted ink ("6K", "Aug 5"). Both axes.
   */
  tickFont?: ChartCartesianTickFont;
  /**
   * `"default"` — the grid and both axes' labels. `"none"` — no grid and no labels, only a 1px baseline in the border
   * colour under the plot, and no side margins, so bars run edge to edge (a phone card where the figures sit in text
   * beside the chart). Tooltips, keyboard and pins are unchanged. Only the default composition (no `children`).
   */
  axes?: ChartCartesianAxes;
  className?: ChartCartesianLayoutClassName;
  children?: ReactNode;
}

function defaultYAccessor(point: ChartCartesianPoint, key: string): number {
  const value = point[key];
  return isChartCartesianNumber(value) ? value : Number.NaN;
}

function ChartCartesianInner({
  width,
  height,
  data,
  config,
  seriesKeys,
  variant,
  periodKind,
  xAccessor,
  yAccessor,
  noData,
  "aria-label": ariaLabel,
  animateEnter,
  verticalGrid,
  yTickFormat,
  yDomain,
  xTickFormat,
  xTickValues,
  curve,
  barTone,
  pointLabel,
  barMaxWidth,
  barGap,
  barRadius,
  tooltipLabel,
  tooltipLines,
  pin,
  pinMode: pinModeOption = "auto",
  calloutIndex,
  calloutMinWidth = 640,
  calloutContent,
  calloutTone = "default",
  tickFont = "sans",
  axes = "default",
  children,
  tooltipHost,
}: ChartCartesianProps & {
  width: number;
  height: number;
  animateEnter: boolean;
  verticalGrid: boolean;
  tooltipHost: HTMLElement | null;
}) {
  const keys = seriesKeys ?? Object.keys(config);
  // What the left tick labels ask for; the plot gives up the room.
  const [leftLabelsRoom, setRoom] = useState(CARTESIAN_NO_LABELS_ROOM);
  const setLeftLabelsRoom = useCallback((next: ChartCartesianLabelsRoom) => {
    setRoom((room) => (room.left === next.left && room.top === next.top ? room : next));
  }, []);
  const margin = useMemo(() => {
    if (axes === "none") return CARTESIAN_NO_AXES_MARGIN;
    const base = chartCartesianMargins[variant ?? "hero"];
    const left = Math.max(base.left, Math.min(leftLabelsRoom.left, Math.floor(width * CARTESIAN_LEFT_MARGIN_MAX_SHARE)));
    const top = Math.max(base.top, leftLabelsRoom.top);
    return left === base.left && top === base.top ? base : { ...base, left, top };
  }, [axes, leftLabelsRoom, variant, width]);
  const innerWidth = Math.max(0, width - margin.left - margin.right);
  const innerHeight = Math.max(0, height - margin.top - margin.bottom);
  const noDataResolved = resolveChartCartesianNoData(noData);
  const barKeys = chartCartesianBarKeys(keys, config);
  const hasBars = barKeys.length > 0;
  // A missing bar is blank, never hatched: bar series leave the automatic gap runs (noData.ranges still hatch), and so
  // does a tick series over bars (a missing previous value is no tick).
  const gapKeys = resolveChartCartesianGapKeys({
    mode: noDataResolved.mode,
    seriesKeys: keys,
    configKeys: Object.keys(config),
  }).filter((key) => !isChartBarSeries(config[key]) && !(hasBars && isChartReferenceTickSeries(config[key])));
  const barSlotWidth = hasBars ? chartCartesianBarSlotWidth(innerWidth, data.length) : 0;
  const pinMode: ChartCartesianPinMode | null = hasBars && pin != null ? chartCartesianPinMode(barSlotWidth, pinModeOption) : null;
  // The pin row's height stays free above the top value whenever `pin` is set — not only once pins arrive.
  const pinReserve = pinMode != null ? Math.min(innerHeight / 2, chartCartesianPinReserve(pinMode)) : 0;
  /** The point whose tooltip the chart's tooltip layer has open, if any — the callout gives way to it. */
  const [activeTooltipIndex, setActiveTooltipIndex] = useState<number | null>(null);

  const xScale = useMemo(
    () =>
      scaleTime<number>({
        domain: hasBars
          ? chartCartesianBarDomain(data, xAccessor!)
          : data.length > 0
            ? [xAccessor!(data[0]!), xAccessor!(data[data.length - 1]!)]
            : [new Date(), new Date()],
        range: [0, innerWidth],
      }),
    [data, hasBars, innerWidth, xAccessor],
  );

  const yScale = useMemo(
    () =>
      scaleLinear<number>({
        domain: resolveChartCartesianYDomain(data, keys, yAccessor!, yDomain),
        range: [innerHeight, pinReserve],
        nice: true,
      }),
    [data, innerHeight, keys, pinReserve, yAccessor, yDomain],
  );
  const yTicks = useMemo(
    () => chartCartesianYTicks({ scale: yScale, data, seriesKeys: keys, yAccessor: yAccessor!, ownFormat: yTickFormat != null }),
    [data, keys, yAccessor, yScale, yTickFormat],
  );

  const gapBands = useMemo(
    () =>
      noDataResolved.enabled && (gapKeys.length > 0 || noDataResolved.ranges != null)
        ? chartCartesianGapBands({
            data,
            keys: gapKeys,
            xAccessor: xAccessor!,
            xScale: (date) => xScale(date),
            innerWidth,
            yAccessor: yAccessor!,
            ranges: noDataResolved.ranges,
          }).map((band) =>
            // On a bar chart a range covers whole slots: half a slot out from its first and last day.
            hasBars && noDataResolved.ranges != null
              ? (() => {
                  const x = Math.max(0, band.x - barSlotWidth / 2);
                  const right = Math.min(innerWidth, band.x + band.width + barSlotWidth / 2);
                  return { ...band, x, width: Math.max(0, right - x) };
                })()
              : band,
          )
        : [],
    [
      barSlotWidth,
      data,
      gapKeys,
      hasBars,
      innerWidth,
      noDataResolved.enabled,
      noDataResolved.ranges,
      xAccessor,
      xScale,
      yAccessor,
    ],
  );

  const contextValue = useMemo(
    () => ({
      data,
      config,
      seriesKeys: keys,
      variant: variant ?? "hero",
      periodKind,
      width,
      height,
      margin,
      setLeftLabelsRoom,
      innerWidth,
      innerHeight,
      xScale,
      yScale,
      yTicks,
      xAccessor: xAccessor!,
      yAccessor: yAccessor!,
      tooltipHost,
      animateEnter,
      verticalGrid,
      yTickFormat,
      xTickFormat,
      xTickValues,
      curve: curve ?? "monotone",
      noDataLabel: noDataResolved.label,
      gapBands,
      hasBars,
      barKeys,
      barSlotWidth,
      barTone,
      pointLabel,
      barMaxWidth,
      barGap,
      barRadius,
      tickFont,
      tooltipLabel,
      tooltipLines,
      pin: pinMode != null ? pin : undefined,
      pinMode,
      onTooltipIndexChange: setActiveTooltipIndex,
    }),
    [
      pin,
      pinMode,
      barGap,
      barMaxWidth,
      barRadius,
      tickFont,
      tooltipLabel,
      tooltipLines,
      barKeys,
      barSlotWidth,
      barTone,
      hasBars,
      pointLabel,
      curve,
      tooltipHost,
      animateEnter,
      verticalGrid,
      yTickFormat,
      xTickFormat,
      xTickValues,
      config,
      data,
      gapBands,
      height,
      innerHeight,
      innerWidth,
      keys,
      margin,
      setLeftLabelsRoom,
      noDataResolved.label,
      periodKind,
      variant,
      width,
      xAccessor,
      yAccessor,
      xScale,
      yScale,
      yTicks,
    ],
  );

  if (innerWidth <= 0 || innerHeight <= 0 || data.length === 0) {
    return null;
  }

  return (
    <ChartCartesianProvider value={contextValue}>
      <motion.svg
        width={width}
        height={height}
        className={chartCartesianSvgClasses}
        // A bar chart is a group of labelled bars, each reachable from the keyboard; other charts stay one picture.
        role={hasBars ? "group" : "img"}
        aria-label={ariaLabel}
        variants={chartCartesianEnterVariants}
        initial={animateEnter ? "hidden" : false}
        animate="visible"
        transition={chartCartesianEnterTransition}
      >
        <Group left={margin.left} top={margin.top}>
          {children ?? (
            <>
              {axes === "none" ? null : <ChartCartesianGrid />}
              <ChartCartesianNoData />
              <ChartCartesianBarSeries />
              <ChartCartesianAreaSeries />
              {axes === "none" ? (
                <line
                  x1={0}
                  x2={innerWidth}
                  y1={innerHeight + 0.5}
                  y2={innerHeight + 0.5}
                  stroke={chartUiTokens.grid}
                  strokeWidth={1}
                  shapeRendering="crispEdges"
                  aria-hidden
                  data-chart-baseline=""
                />
              ) : (
                <>
                  <ChartCartesianAxisLeft />
                  <ChartCartesianAxisBottom />
                </>
              )}
              <ChartCartesianTooltipLayer />
            </>
          )}
        </Group>
      </motion.svg>
      <ChartCartesianNoDataPills />
      <ChartCartesianPins />
      <ChartCartesianCallout
        index={chartCartesianCalloutIndex(data, hasBars ? calloutIndex : null, width, calloutMinWidth)}
        hidden={activeTooltipIndex != null}
        content={calloutContent}
        tone={calloutTone}
      />
    </ChartCartesianProvider>
  );
}

export function ChartCartesian({
  data,
  config,
  seriesKeys,
  variant = "hero",
  minHeight = 240,
  periodKind,
  xAccessor = (point) => point.date,
  yAccessor = defaultYAccessor,
  noData,
  animate = "initial",
  verticalGrid = true,
  yTickFormat,
  yDomain,
  xTickFormat,
  xTickValues,
  curve = "monotone",
  barTone,
  pointLabel,
  barMaxWidth,
  barGap,
  barRadius,
  tooltipLabel,
  tooltipLines,
  pin,
  pinMode,
  calloutIndex,
  calloutMinWidth,
  calloutContent,
  calloutTone,
  tickFont,
  axes,
  className,
  children,
  "aria-label": ariaLabel = "Time series chart",
}: ChartCartesianProps) {
  const [tooltipHost, setTooltipHost] = useState<HTMLElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const shouldEnter = animate === "initial" && !shouldReduceMotion;

  return (
    <div
      ref={setTooltipHost}
      className={cn(chartCartesianHostClasses, className)}
      style={{ minHeight, height: minHeight }}
    >
      <ParentSize>
        {({ width, height }) =>
          width > 0 && height > 0 ? (
            <ChartCartesianInner
              width={width}
              height={height}
              data={data}
              config={config}
              seriesKeys={seriesKeys}
              variant={variant}
              periodKind={periodKind}
              xAccessor={xAccessor}
              yAccessor={yAccessor}
              noData={noData}
              aria-label={ariaLabel}
              animateEnter={shouldEnter}
              verticalGrid={verticalGrid}
              yTickFormat={yTickFormat}
              yDomain={yDomain}
              xTickFormat={xTickFormat}
              xTickValues={xTickValues}
              curve={curve}
              barTone={barTone}
              pointLabel={pointLabel}
              barMaxWidth={barMaxWidth}
              barGap={barGap}
              barRadius={barRadius}
              tooltipLabel={tooltipLabel}
              tooltipLines={tooltipLines}
              pin={pin}
              pinMode={pinMode}
              calloutIndex={calloutIndex}
              calloutMinWidth={calloutMinWidth}
              calloutContent={calloutContent}
              calloutTone={calloutTone}
              tickFont={tickFont}
              axes={axes}
              tooltipHost={tooltipHost}
            >
              {children}
            </ChartCartesianInner>
          ) : null
        }
      </ParentSize>
    </div>
  );
}

const CARTESIAN_X_TICK_COUNT = 6;

const cartesianGridRowProps = {
  stroke: chartUiTokens.grid,
  strokeOpacity: 0.4,
  strokeWidth: 1,
  pointerEvents: "none" as const,
};

const cartesianGridColumnProps = {
  ...cartesianGridRowProps,
  strokeDasharray: "2 6",
};

export function ChartCartesianGrid() {
  const { data, xAccessor, yScale, yTicks, innerWidth, innerHeight, verticalGrid, xScale, xTickValues, hasBars } =
    useChartCartesian();

  return (
    <>
      <GridRows scale={yScale} tickValues={yTicks.lines} width={innerWidth} {...cartesianGridRowProps} />
      {verticalGrid ? (
        <GridColumns
          scale={xScale}
          height={innerHeight}
          numTicks={CARTESIAN_X_TICK_COUNT}
          tickValues={xTickValues ?? (hasBars ? barChartXTickValues(data, xAccessor, innerWidth) : undefined)}
          {...cartesianGridColumnProps}
        />
      ) : null}
    </>
  );
}

/**
 * Bar charts' default x ticks: the points' own dates at an even stride counted back from the last point (the latest
 * day is always labelled) — 64px between labels at least, so a phone's 30 days don't crowd.
 */
function barChartXTickValues(
  data: ChartCartesianPoint[],
  xAccessor: (point: ChartCartesianPoint) => Date,
  innerWidth: number,
): Date[] {
  const slotWidth = innerWidth / Math.max(1, data.length);
  // 64px between labels at least, and six labels at most.
  const stride = Math.max(
    1,
    Math.ceil(64 / Math.max(1, slotWidth)),
    Math.ceil((data.length - 1) / (CARTESIAN_X_TICK_COUNT - 1)),
  );
  const indices: number[] = [];
  for (let index = data.length - 1; index >= 0; index -= stride) {
    indices.unshift(index);
  }
  return indices.map((index) => xAccessor(data[index]!));
}

export function ChartCartesianAxisBottom() {
  const { data, xScale, xAccessor, innerHeight, innerWidth, margin, periodKind, xTickFormat, xTickValues, hasBars, tickFont } =
    useChartCartesian();
  const tickValues = xTickValues ?? (hasBars ? barChartXTickValues(data, xAccessor, innerWidth) : undefined);
  const axisRef = useRef<SVGGElement>(null);
  // A bar's label that would run out of the chart moves in by what sticks out. Then tick labels that would touch the
  // one before are hidden (every month passed as a tick, a narrow plot, large text); the last — the latest point —
  // always shows.
  const fitTickLabels = useCallback(() => {
    const axis = axisRef.current;
    if (axis == null) return;
    const labels = axis.querySelectorAll<SVGTextElement>(".visx-axis-tick text");
    if (hasBars) keepLabelsInside(labels, -margin.left, innerWidth + margin.right);
    else for (const label of labels) label.style.transform = "";
    hideOverlappingLabels(labels, { keepLast: true });
  }, [hasBars, innerWidth, margin]);
  // On every render (new ticks), and when the labels change size without one: the text size changes or the face
  // loads late. Moving a label changes the observed box, so the fit waits for the next frame, out of the observer's own
  // pass; the fit gives the same places again, so it ends there.
  useLayoutEffect(fitTickLabels);
  useLayoutEffect(() => {
    const axis = axisRef.current;
    if (axis == null || typeof ResizeObserver === "undefined") return undefined;
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fitTickLabels);
    });
    observer.observe(axis);
    void document.fonts?.ready.then(fitTickLabels);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [fitTickLabels]);

  return (
    <g ref={axisRef}>
      <AxisBottom
        top={innerHeight}
        scale={xScale}
        numTicks={CARTESIAN_X_TICK_COUNT}
        tickValues={tickValues}
        stroke={chartUiTokens.axis}
        tickStroke={chartUiTokens.axis}
        hideTicks
        hideAxisLine
        tickFormat={(value) => {
          const date = value instanceof Date ? value : new Date(value.valueOf());
          return xTickFormat ? xTickFormat(date) : chartFormatAxisDateLabel(date, periodKind);
        }}
        tickLabelProps={(_value, index, ticks) => ({
          fill: chartUiTokens.tooltipMuted,
          fontSize: 11,
          // Bar charts: every label centres on its bar (`fitTickLabels` keeps it in the chart).
          textAnchor: hasBars
            ? "middle"
            : index === 0
              ? "start"
              : index === ticks.length - 1
                ? "end"
                : "middle",
          dy: 4,
          className: tickFont === "mono" ? chartCartesianAxisTickLabelMonoClasses : chartCartesianAxisTickLabelClasses,
        })}
      />
    </g>
  );
}

export function ChartCartesianAxisLeft() {
  const { yScale, yTicks, yTickFormat, tickFont, variant, setLeftLabelsRoom } = useChartCartesian();
  const axisRef = useRef<SVGGElement>(null);
  const format = yTickFormat ?? chartFormatAxisTick;
  // The plot starts far enough in for the widest label; labels that fit the default margin leave it as it is. Measured
  // before the first paint, so nothing moves. Room above the top label is for larger text only.
  const fitLabels = useCallback(() => {
    const axis = axisRef.current;
    if (axis == null) return;
    const larger = parseFloat(getComputedStyle(document.documentElement).fontSize) > 16;
    let widest = 0;
    let tallest = 0;
    // A sparkline's margins leave its labels outside the chart.
    if (larger || variant !== "sparkline") {
      for (const label of axis.querySelectorAll<SVGTextElement>(".visx-axis-tick text")) {
        // Not the box's width: Firefox makes it 4px wider than the text. An app's tests in jsdom have neither.
        widest = Math.max(widest, label.getComputedTextLength?.() ?? 0);
        if (larger) tallest = Math.max(tallest, label.getBBox().height);
      }
    }
    setLeftLabelsRoom(
      widest === 0
        ? CARTESIAN_NO_LABELS_ROOM
        : {
            left: Math.ceil(widest) + CARTESIAN_LEFT_LABEL_GAP,
            top: Math.ceil(tallest * CARTESIAN_TOP_LABEL_SHARE),
          },
    );
  }, [setLeftLabelsRoom, variant]);
  // On every render (new ticks), and when the labels change size without one: the text size, a face that loads late.
  useLayoutEffect(fitLabels);
  useLayoutEffect(() => {
    const axis = axisRef.current;
    if (axis == null || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(fitLabels);
    observer.observe(axis);
    void document.fonts?.ready.then(fitLabels);
    return () => {
      observer.disconnect();
      setLeftLabelsRoom(CARTESIAN_NO_LABELS_ROOM);
    };
  }, [fitLabels, setLeftLabelsRoom]);

  return (
    <g ref={axisRef}>
      <AxisLeft
        scale={yScale}
        tickValues={yTicks.labels}
        stroke={chartUiTokens.axis}
        tickStroke={chartUiTokens.axis}
        hideTicks
        hideAxisLine
        tickFormat={(value) => format(typeof value === "number" ? value : Number(value))}
        tickLabelProps={() => ({
          fill: chartUiTokens.tooltipMuted,
          fontSize: 11,
          textAnchor: "end",
          dx: -4,
          dy: 3,
          className: tickFont === "mono" ? chartCartesianAxisTickLabelMonoClasses : chartCartesianAxisTickLabelClasses,
        })}
      />
    </g>
  );
}

const CARTESIAN_NO_DATA_HATCH_SIZE = 10;

export function ChartCartesianNoData() {
  const { gapBands, innerHeight, noDataLabel } = useChartCartesian();
  const patternId = `wmds-no-data-${useId().replace(/:/g, "")}`;

  if (gapBands.length === 0) {
    return null;
  }

  return (
    <g pointerEvents="none">
      <defs>
        <pattern
          id={patternId}
          width={CARTESIAN_NO_DATA_HATCH_SIZE}
          height={CARTESIAN_NO_DATA_HATCH_SIZE}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-45)"
        >
          <line
            x1={1}
            y1={0}
            x2={1}
            y2={CARTESIAN_NO_DATA_HATCH_SIZE}
            stroke={chartUiTokens.noDataStripe}
            strokeWidth={1}
          />
        </pattern>
      </defs>
      {gapBands.map((band) => (
        <g
          key={`${band.start.getTime()}-${band.end.getTime()}`}
          role="img"
          aria-label={noDataLabel}
        >
          <title>{noDataLabel}</title>
          <rect
            x={band.x}
            y={0}
            width={band.width}
            height={innerHeight}
            fill={chartUiTokens.noDataBand}
            fillOpacity={0.55}
          />
          <rect
            x={band.x}
            y={0}
            width={band.width}
            height={innerHeight}
            fill={`url(#${patternId})`}
          />
        </g>
      ))}
    </g>
  );
}

function ChartCartesianNoDataPills() {
  const { gapBands, innerHeight, margin, noDataLabel } = useChartCartesian();

  if (gapBands.length === 0) {
    return null;
  }

  return (
    <div className={chartCartesianNoDataOverlayClasses}>
      {gapBands.map((band) =>
        band.width >= chartCartesianNoDataMinPillWidth ? (
          <div
            key={`${band.start.getTime()}-${band.end.getTime()}`}
            className={chartCartesianNoDataPillSlotClasses}
            style={{
              left: margin.left + band.x,
              top: margin.top,
              width: band.width,
              height: innerHeight,
            }}
          >
            <span aria-hidden>
              <Badge variant="neutral" emphasis="muted" size="sm">
                {noDataLabel}
              </Badge>
            </span>
          </div>
        ) : null,
      )}
    </div>
  );
}

/** Bar fill and outline for one tone — `color` is the series' bar colour (the bar grey unless `barFill: "series"`). */
function barToneStyle(
  tone: ChartCartesianBarTone,
  color: string = chartUiTokens.bar,
): {
  fill: string;
  stroke?: string;
  strokeDasharray?: string;
} {
  if (tone === "emphasis") {
    return { fill: chartUiTokens.barEmphasis };
  }
  if (tone === "pending") {
    return { fill: chartUiTokens.barPendingFill, stroke: color, strokeDasharray: chartBarPendingDashArray };
  }
  return { fill: color };
}

/** Pending outline width — inset by half so the dashes stay inside the bar's box. */
const BAR_PENDING_STROKE = 1.5;

/**
 * Bars for every `variant: "bar"` series — one per point, centred on its date, side by side when several bar series
 * share a slot. A missing value draws nothing (blank, never zero). Decorative: each bar's name lives on its keyboard
 * slot in **Chart.Cartesian.Tooltip**.
 */
export function ChartCartesianBarSeries() {
  const {
    data,
    config,
    barKeys,
    barSlotWidth,
    barTone,
    barMaxWidth,
    barGap,
    barRadius,
    xScale,
    yScale,
    xAccessor,
    yAccessor,
    innerHeight,
    animateEnter,
  } = useChartCartesian();

  if (barKeys.length === 0 || barSlotWidth <= 0) {
    return null;
  }
  const rounded = barRadius != null && Number.isFinite(barRadius) && barRadius > 0;

  const barWidth = chartCartesianBarWidth(barSlotWidth, barKeys.length, { maxWidth: barMaxWidth, gap: barGap });
  const groupWidth = barWidth * barKeys.length;
  const baseline = Math.min(innerHeight, Math.max(0, yScale(0) ?? innerHeight));

  return (
    <g aria-hidden data-chart-bars="">
      {data.map((point, index) => {
        const center = xScale(xAccessor(point)) ?? 0;
        return barKeys.map((key, keyIndex) => {
          if (!isChartCartesianSeriesDefined(point, key, yAccessor)) {
            return null;
          }
          const valueY = yScale(yAccessor(point, key)) ?? baseline;
          const top = Math.min(valueY, baseline);
          const height = Math.abs(baseline - valueY);
          const x = center - groupWidth / 2 + keyIndex * barWidth;
          const tone = barTone?.(point, key) ?? "default";
          const style = barToneStyle(tone, chartSeriesDisplayColor(config[key]));
          const inset = style.stroke != null ? BAR_PENDING_STROKE / 2 : 0;
          const rectProps = {
            x: x + inset,
            y: top + inset,
            width: Math.max(0, barWidth - inset * 2),
            height: Math.max(0, height - inset * 2),
            fill: style.fill,
            stroke: style.stroke,
            strokeWidth: style.stroke != null ? BAR_PENDING_STROKE : undefined,
            strokeDasharray: style.strokeDasharray,
            className: cn(
              tone === "default" && chartForcedSeriesFillClasses,
              tone === "pending" && chartCartesianLineClasses,
            ),
            "data-forced-series": "bar",
            "data-bar-tone": tone,
            "data-bar-index": index,
          };
          if (rounded) {
            const { x: px, y: py, width: pw, height: ph, ...pathProps } = rectProps;
            const d = chartCartesianBarPath(px, py, pw, ph, barRadius);
            return animateEnter ? (
              <motion.path
                key={`${key}-${index}`}
                d={d}
                {...pathProps}
                style={{ transformBox: "fill-box", transformOrigin: "bottom" }}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={chartCartesianAreaEnterTransition}
              />
            ) : (
              <path key={`${key}-${index}`} d={d} {...pathProps} />
            );
          }
          return animateEnter ? (
            <motion.rect
              key={`${key}-${index}`}
              {...rectProps}
              style={{ transformBox: "fill-box", transformOrigin: "bottom" }}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={chartCartesianAreaEnterTransition}
            />
          ) : (
            <rect key={`${key}-${index}`} {...rectProps} />
          );
        });
      })}
    </g>
  );
}

export function ChartCartesianAreaSeries() {
  const {
    data,
    config,
    seriesKeys,
    xScale,
    yScale,
    xAccessor,
    yAccessor,
    variant,
    animateEnter,
    curve,
    hasBars,
    innerWidth,
    innerHeight,
    barKeys,
    barSlotWidth,
    barTone,
    barMaxWidth,
    barGap,
  } = useChartCartesian();
  const areaPreset = chartAreaPresets[variant];
  const curveFactory = cartesianCurveFactories[curve];
  const chartUid = useId().replace(/:/g, "");

  return (
    <>
      {chartCartesianDrawOrder(seriesKeys, config).filter((key) => !isChartBarSeries(config[key])).map((key) => {
        const entry = config[key];
        const color = entry?.color ?? chartUiTokens.axis;
        const gradientId = `wmds-area-${chartUid}-${key.replace(/[^a-z0-9]/gi, "")}`;
        const seriesDefined = (point: ChartCartesianPoint) =>
          isChartCartesianSeriesDefined(point, key, yAccessor);
        if (isChartReferenceTickSeries(entry) && hasBars && barSlotWidth > 0) {
          const barWidth = chartCartesianBarWidth(barSlotWidth, barKeys.length, { maxWidth: barMaxWidth, gap: barGap });
          const groupWidth = barWidth * barKeys.length;
          const baseline = Math.min(innerHeight, Math.max(0, yScale(0) ?? innerHeight));
          const ticks = data.map((point, index) => {
            // A previous value of 0 draws no tick, like a missing one: zero ticks on the baseline read as a broken
            // dashed axis. The tooltip still shows the 0.
            if (!seriesDefined(point) || yAccessor(point, key) === 0) {
              return null;
            }
            const bars = barKeys.flatMap((barKey) => {
              if (!isChartCartesianSeriesDefined(point, barKey, yAccessor)) {
                return [];
              }
              const valueY = yScale(yAccessor(point, barKey)) ?? baseline;
              return [
                {
                  tone: barTone?.(point, barKey) ?? "default",
                  top: Math.min(valueY, baseline),
                  bottom: Math.max(valueY, baseline),
                },
              ];
            });
            const tick = chartCartesianReferenceTick({
              center: xScale(xAccessor(point)) ?? 0,
              groupWidth,
              valueY: yScale(yAccessor(point, key)) ?? baseline,
              bars,
            });
            return tick == null ? null : (
              <rect
                key={index}
                x={tick.x}
                y={tick.y}
                width={tick.width}
                height={tick.height}
                rx={tick.height / 2}
                fill={tick.surface ? chartUiTokens.referenceCasing : chartUiTokens.referenceTick}
                data-reference-tick={index}
                data-reference-tick-tone={tick.surface ? "surface" : "ink"}
              />
            );
          });
          return (
            <Group key={key}>
              {animateEnter ? (
                <motion.g
                  aria-hidden
                  data-series-variant="reference"
                  data-series-mark="tick"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={chartCartesianAreaEnterTransition}
                >
                  {ticks}
                </motion.g>
              ) : (
                <g aria-hidden data-series-variant="reference" data-series-mark="tick">
                  {ticks}
                </g>
              )}
            </Group>
          );
        }
        if (isChartReferenceSeries(entry)) {
          const referencePoints = chartCartesianReferencePoints({
            data,
            extendToEdges: entry?.extendToEdges === true,
            innerWidth,
            x: (point) => xScale(xAccessor(point)) ?? 0,
            y: (point) => yScale(yAccessor(point, key)) ?? 0,
            defined: seriesDefined,
          });
          const referencePath = (casing: boolean) => (
            <LinePath
              data={referencePoints}
              defined={(point) => point.y != null}
              x={(point) => point.x}
              y={(point) => point.y ?? 0}
              stroke={casing ? chartUiTokens.referenceCasing : chartSeriesDisplayColor(entry)}
              strokeWidth={casing ? areaPreset.strokeWidth + 2 : areaPreset.strokeWidth}
              strokeDasharray={casing ? undefined : chartReferenceDashArray}
              strokeLinecap="butt"
              curve={curveFactory}
              {...(casing ? { "data-reference-casing": "" } : { "data-series-variant": "reference" })}
            />
          );
          // Over bars, a casing in the surface colour under the dashes keeps them readable where they cross a bar.
          const referenceLine = (
            <>
              {hasBars ? referencePath(true) : null}
              {referencePath(false)}
            </>
          );

          // A dashed stroke can't use the path-draw enter (it animates the dash array) — fade it in instead.
          return (
            <Group key={key}>
              {animateEnter ? (
                <motion.g
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={chartCartesianAreaEnterTransition}
                >
                  {referenceLine}
                </motion.g>
              ) : (
                referenceLine
              )}
            </Group>
          );
        }

        const forcedSeries = chartForcedSeries(config, key);
        const forcedDashed = chartForcedDashed(forcedSeries);
        const linePath =
          line<ChartCartesianPoint>()
            .defined(seriesDefined)
            .x((point) => xScale(xAccessor(point)) ?? 0)
            .y((point) => yScale(yAccessor(point, key)) ?? 0)
            .curve(curveFactory)(data) ?? "";

        // Its dash in forced colours; the path-draw enter uses the dash array itself, so there a plain path takes its place.
        const staticLine = (className: string) => (
          <LinePath
            data={data}
            defined={seriesDefined}
            x={(point) => xScale(xAccessor(point)) ?? 0}
            y={(point) => yScale(yAccessor(point, key)) ?? 0}
            stroke={color}
            strokeWidth={areaPreset.strokeWidth}
            curve={curveFactory}
            className={className}
            data-forced-series={forcedSeries}
          />
        );

        return (
          <Group key={key}>
            <LinearGradient
              id={gradientId}
              from={color}
              to={color}
              fromOpacity={areaPreset.fillOpacity}
              toOpacity={0}
              vertical
              className={chartForcedSeriesStopsClasses}
              data-forced-series={forcedSeries}
            />
            {animateEnter ? (
              <motion.g
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={chartCartesianAreaEnterTransition}
              >
                <AreaClosed
                  data={data}
                  defined={seriesDefined}
                  x={(point) => xScale(xAccessor(point)) ?? 0}
                  y={(point) => yScale(yAccessor(point, key)) ?? 0}
                  yScale={yScale}
                  fill={`url(#${gradientId})`}
                  stroke="transparent"
                  curve={curveFactory}
                />
              </motion.g>
            ) : (
              <AreaClosed
                data={data}
                defined={seriesDefined}
                x={(point) => xScale(xAccessor(point)) ?? 0}
                y={(point) => yScale(yAccessor(point, key)) ?? 0}
                yScale={yScale}
                fill={`url(#${gradientId})`}
                stroke="transparent"
                curve={curveFactory}
              />
            )}
            {animateEnter ? (
              <>
                <motion.path
                  d={linePath}
                  fill="none"
                  stroke={color}
                  strokeWidth={areaPreset.strokeWidth}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={chartCartesianLineEnterTransition}
                  className={forcedDashed ? chartForcedDashHiddenClasses : chartCartesianLineClasses}
                  data-forced-series={forcedSeries}
                />
                {forcedDashed ? staticLine(cn("not-forced-colors:hidden", chartCartesianDashedLineClasses)) : null}
              </>
            ) : (
              staticLine(forcedDashed ? chartCartesianDashedLineClasses : chartCartesianLineClasses)
            )}
          </Group>
        );
      })}
    </>
  );
}

/** One block of `tooltipLines` as tooltip content — a line per string; an element as given; nothing when empty. */
function renderTooltipLines(lines: ChartCartesianTooltipLines): ReactNode {
  if (lines == null) {
    return null;
  }
  if (typeof lines === "string" || Array.isArray(lines)) {
    const texts = chartCartesianTooltipLineTexts(lines);
    return texts.length > 0 ? texts.map((text, index) => <span key={index}>{text}</span>) : null;
  }
  return lines as ReactNode;
}

/** Nearest series index by horizontal pixel — reliable at plot edges (Aug 9 snap). */
function nearestPointIndexByPixelX(
  data: ChartCartesianPoint[],
  pointerX: number,
  xAccessor: (point: ChartCartesianPoint) => Date,
  xScale: (date: Date) => number | undefined,
): number {
  if (data.length === 0) {
    return -1;
  }

  let bestIndex = 0;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (let i = 0; i < data.length; i++) {
    const pointX = xScale(xAccessor(data[i]!)) ?? 0;
    const distance = Math.abs(pointX - pointerX);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = i;
    }
  }

  return bestIndex;
}

/** After a touch, the mouse events a browser emulates for the tap are ignored for this long. */
const TOUCH_COMPAT_MOUSE_MS = 800;

function isCompatMouse(event: PointerEvent<SVGRectElement>, lastTouch: number): boolean {
  return event.pointerType === "mouse" && event.timeStamp - lastTouch < TOUCH_COMPAT_MOUSE_MS;
}

/** Estimated tooltip width for horizontal flip before paint (min-w-[8rem] + labels). */
const TOOLTIP_FLIP_EST_WIDTH = 176;
const TOOLTIP_CONTAINER_PAD = 8;
/** Gap between the crosshair and the panel — the anchor classes' 4px (`translate-x-1` / `calc(100% + 4px)`). */
const TOOLTIP_ANCHOR_GAP = 4;


/**
 * Pixel Y the tooltip anchors to — the topmost plotted value at the point; the middle of the plot on a point with
 * no plotted value (a gap day whose rows are all `missingLabel` text).
 */
function resolveTooltipAnchorY(
  point: ChartCartesianPoint,
  seriesKeys: string[],
  yScale: (value: number) => number,
  yAccessor: (point: ChartCartesianPoint, key: string) => number,
  innerHeight: number,
): number {
  const definedKeys = seriesKeys.filter((key) => isChartCartesianSeriesDefined(point, key, yAccessor));
  if (definedKeys.length === 0) {
    return innerHeight / 2;
  }
  return Math.min(...definedKeys.map((key) => yScale(yAccessor(point, key))));
}

/** Y of the top of a point's bars (the baseline when it has none), in plot px. */
function barTopY(
  point: ChartCartesianPoint,
  barKeys: string[],
  yScale: (value: number) => number,
  yAccessor: (point: ChartCartesianPoint, key: string) => number,
  innerHeight: number,
): number {
  const baseline = Math.min(innerHeight, Math.max(0, yScale(0) ?? innerHeight));
  const tops = barKeys
    .filter((key) => isChartCartesianSeriesDefined(point, key, yAccessor))
    .map((key) => Math.min(baseline, yScale(yAccessor(point, key))));
  return tops.length > 0 ? Math.min(...tops) : baseline;
}

/**
 * Y of the top of a point's column — its bars, or a previous-period tick (`mark: "tick"`) drawn above them — so a pin,
 * the tooltip and the callout stay clear of the tick. `barTop` is `barTopY` for the point.
 */
function columnTopY(
  point: ChartCartesianPoint,
  barTop: number,
  {
    config,
    seriesKeys,
    barKeys,
    barTone,
    yScale,
    yAccessor,
  }: {
    config: ChartSeriesConfig;
    seriesKeys: string[];
    barKeys: string[];
    barTone?: (point: ChartCartesianPoint, key: string) => ChartCartesianBarTone;
    yScale: (value: number) => number;
    yAccessor: (point: ChartCartesianPoint, key: string) => number;
  },
): number {
  if (barKeys.length === 0 || barKeys.some((key) => barTone?.(point, key) === "pending")) {
    return barTop;
  }
  const tickTops = seriesKeys
    .filter(
      (key) =>
        isChartReferenceTickSeries(config[key]) &&
        isChartCartesianSeriesDefined(point, key, yAccessor) &&
        yAccessor(point, key) !== 0,
    )
    .map((key) => yScale(yAccessor(point, key)) - chartCartesianReferenceTickHeight);
  return Math.min(barTop, ...tickTops);
}

/** Y of the top of a point's pin (its count badge included) in plot px, or `null` when the point has no pin. */
function pinTopY(
  pinValue: ChartCartesianPin | null | undefined,
  pinMode: ChartCartesianPinMode | null | undefined,
  barTop: number,
): number | null {
  if (pinValue == null || pinMode == null) {
    return null;
  }
  const badgeRise = pinMode === "picture" && chartCartesianPinBadgeCount(pinValue) != null ? chartCartesianPinBadgeRise : 0;
  return barTop - chartCartesianPinGap - chartCartesianPinSize(pinMode) - badgeRise;
}

/** The tooltip panel for one point — the header, its rows and `tooltipLines`, as the tooltip and the callout draw it. */
function ChartCartesianTooltipPanel({ point }: { point: ChartCartesianPoint }) {
  const { config, seriesKeys, yAccessor, periodKind, innerWidth, xAccessor, tooltipLabel, tooltipLines } =
    useChartCartesian();
  const items = chartCartesianTooltipItems({ point, config, seriesKeys, yAccessor, periodKind });
  const blocks = tooltipLines != null ? chartCartesianSplitTooltipLines(tooltipLines(point)) : null;
  return (
    <ChartTooltipContent
      label={tooltipLabel != null ? tooltipLabel(point) : chartFormatTooltipLabel(xAccessor(point), periodKind)}
      items={items}
      start={renderTooltipLines(blocks?.start)}
      end={renderTooltipLines(blocks?.end)}
      style={{ maxWidth: innerWidth }}
    />
  );
}

export function ChartCartesianTooltipLayer() {
  const {
    data,
    config,
    seriesKeys,
    innerWidth,
    innerHeight,
    margin,
    width,
    xScale,
    yScale,
    xAccessor,
    yAccessor,
    periodKind,
    tooltipHost,
    hasBars,
    barSlotWidth,
    pointLabel,
    noDataLabel,
    tooltipLabel,
    tooltipLines,
    barKeys,
    barTone,
    pin,
    pinMode,
    onTooltipIndexChange,
  } = useChartCartesian();

  /** Where the tooltip anchors on a point — over its pin when it has one, so the panel never covers the picture. */
  const anchorYFor = useCallback(
    (point: ChartCartesianPoint) => {
      const anchor = resolveTooltipAnchorY(point, seriesKeys, yScale, yAccessor, innerHeight);
      const barTop = barTopY(point, barKeys, yScale, yAccessor, innerHeight);
      const columnTop = columnTopY(point, barTop, { config, seriesKeys, barKeys, barTone, yScale, yAccessor });
      const pinTop = pinTopY(pin?.(point), pinMode, columnTop);
      return pinTop != null ? Math.min(anchor, pinTop) : anchor;
    },
    [barKeys, barTone, config, innerHeight, pin, pinMode, seriesKeys, yAccessor, yScale],
  );

  /** The tooltip header for a point — `tooltipLabel`, else its date. */
  const headerFor = useCallback(
    (point: ChartCartesianPoint) =>
      tooltipLabel != null ? tooltipLabel(point) : chartFormatTooltipLabel(xAccessor(point), periodKind),
    [periodKind, tooltipLabel, xAccessor],
  );

  const { tooltipOpen, tooltipData, showTooltip, hideTooltip } =
    useTooltip<ChartCartesianTooltipDatum>();

  const lastSnapIndexRef = useRef<number | null>(null);
  const hitRectRef = useRef<SVGRectElement>(null);
  /** Opened by a touch or a pen — it stays after the finger lifts, until a press outside or a scroll. */
  const [pinned, setPinned] = useState(false);
  /** Time of the last touch / pen event — the mouse events a browser fires after a tap are ignored for a moment. */
  const lastTouchRef = useRef(Number.NEGATIVE_INFINITY);


  /** Cover y-axis label gutter so the first/last points are reachable at the plot rim. */
  const pointerGutterLeft = margin.left;
  const pointerGutterRight = 12;

  const close = useCallback(() => {
    lastSnapIndexRef.current = null;
    setPinned(false);
    hideTooltip();
  }, [hideTooltip]);

  /** Open the tooltip on the point at `index` — or close it on a point with no rows. */
  const showAtIndex = useCallback(
    (index: number) => {
      const datum = data[index];
      if (datum == null) {
        return;
      }
      const hasRows =
        chartCartesianTooltipItems({ point: datum, config, seriesKeys, yAccessor, periodKind }).length > 0;
      if (!hasRows) {
        lastSnapIndexRef.current = null;
        hideTooltip();
        return;
      }
      lastSnapIndexRef.current = index;
      showTooltip({ tooltipData: { point: datum, index } });
    },
    [config, data, hideTooltip, periodKind, seriesKeys, showTooltip, yAccessor],
  );

  /** Bar charts: the slot that holds the tab stop (roving), and the slot elements arrows move focus between. */
  const [focusIndex, setFocusIndex] = useState(0);
  const slotRefs = useRef<(SVGRectElement | null)[]>([]);
  const activeFocusIndex = Math.min(focusIndex, Math.max(0, data.length - 1));

  const slotLabel = useCallback(
    (point: ChartCartesianPoint) => {
      if (pointLabel != null) {
        return pointLabel(point);
      }
      const date = headerFor(point);
      const rows = chartCartesianTooltipItems({ point, config, seriesKeys, yAccessor, periodKind });
      if (rows.length === 0) {
        return `${date}, ${noDataLabel}`;
      }
      const lines = tooltipLines != null ? chartCartesianSplitTooltipLines(tooltipLines(point)) : null;
      return [
        date,
        ...chartCartesianTooltipLineTexts(lines?.start),
        ...rows.map((row) => `${row.label} ${row.value}`),
        ...chartCartesianTooltipLineTexts(lines?.end),
      ].join(", ");
    },
    [config, headerFor, noDataLabel, periodKind, pointLabel, seriesKeys, tooltipLines, yAccessor],
  );

  const handleSlotKeyDown = useCallback(
    (event: KeyboardEvent<SVGRectElement>, index: number) => {
      if (event.key === "Escape") {
        // Closes the tooltip; focus stays on the bar.
        if (lastSnapIndexRef.current != null) {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
        return;
      }
      const last = data.length - 1;
      const next =
        event.key === "ArrowRight"
          ? Math.min(last, index + 1)
          : event.key === "ArrowLeft"
            ? Math.max(0, index - 1)
            : event.key === "Home"
              ? 0
              : event.key === "End"
                ? last
                : null;
      if (next == null) {
        return;
      }
      event.preventDefault();
      setFocusIndex(next);
      slotRefs.current[next]?.focus();
    },
    [close, data.length],
  );

  const handleSlotBlur = useCallback(
    (event: FocusEvent<SVGRectElement>) => {
      const next = event.relatedTarget;
      if (next instanceof Element && slotRefs.current.includes(next as SVGRectElement)) {
        return;
      }
      if (!pinned) {
        close();
      }
    },
    [close, pinned],
  );

  /** Snap to the point nearest the pointer and open the tooltip there — or close it on a point with no rows. */
  const showAtPointer = useCallback(
    (event: PointerEvent<SVGRectElement>) => {
      const point = localPoint(event);
      if (point == null) {
        return;
      }

      // localPoint is rect-local; rect starts at x=-pointerGutterLeft — convert to plot x (0…innerWidth).
      const plotX = point.x - pointerGutterLeft;
      const index = nearestPointIndexByPixelX(data, plotX, xAccessor, xScale);
      if (index < 0 || data[index] == null) {
        return;
      }

      if (lastSnapIndexRef.current === index) {
        return;
      }

      showAtIndex(index);
    },
    [data, pointerGutterLeft, showAtIndex, xAccessor, xScale],
  );

  const handlePointerMove = useCallback(
    (event: PointerEvent<SVGRectElement>) => {
      if (event.pointerType !== "mouse") {
        lastTouchRef.current = event.timeStamp;
      } else if (isCompatMouse(event, lastTouchRef.current)) {
        return;
      }
      showAtPointer(event);
    },
    [showAtPointer],
  );

  /** A touch or pen press opens the tooltip at once (no hover comes first) and pins it. */
  const handlePointerDown = useCallback(
    (event: PointerEvent<SVGRectElement>) => {
      if (event.pointerType === "mouse") {
        return;
      }
      lastTouchRef.current = event.timeStamp;
      // A touch implicitly captures the pointer to the rect; release it so a drag past the plot edge ends cleanly.
      if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      setPinned(true);
      showAtPointer(event);
    },
    [showAtPointer],
  );

  /** A mouse leaving closes; a lifted finger leaves the pinned tooltip in place. */
  const handlePointerLeave = useCallback(
    (event: PointerEvent<SVGRectElement>) => {
      if (event.pointerType !== "mouse") {
        lastTouchRef.current = event.timeStamp;
        return;
      }
      if (isCompatMouse(event, lastTouchRef.current)) {
        return;
      }
      close();
    },
    [close],
  );

  // A pinned tooltip closes on a press anywhere outside the plot, or when the page (or any scroller) scrolls —
  // including the vertical pan the plot leaves to the browser (`touch-action: pan-y`).
  useEffect(() => {
    if (!pinned) {
      return;
    }
    const onPointerDown = (event: globalThis.PointerEvent) => {
      if (event.target instanceof Node && hitRectRef.current?.contains(event.target)) {
        return;
      }
      close();
    };
    const onScroll = () => close();
    document.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("scroll", onScroll, { capture: true });
    };
  }, [close, pinned]);

  const tooltipItems =
    tooltipData != null
      ? chartCartesianTooltipItems({
          point: tooltipData.point,
          config,
          seriesKeys,
          yAccessor,
          periodKind,
        })
      : [];

  // From the scales on every render, not from when it opened: the tooltip stays at its point when the plot changes size.
  const crosshairX = tooltipData != null ? xScale(xAccessor(tooltipData.point)) ?? 0 : null;
  const anchorY = tooltipData != null ? anchorYFor(tooltipData.point) : null;

  // Tell the chart which point's tooltip is open, so a callout gives way while it is.
  const openIndex = tooltipOpen && tooltipData != null && tooltipItems.length > 0 ? tooltipData.index : null;
  useEffect(() => {
    onTooltipIndexChange?.(openIndex);
  }, [onTooltipIndexChange, openIndex]);
  useEffect(() => () => onTooltipIndexChange?.(null), [onTooltipIndexChange]);

  /**
   * The measured vertical side for the open tooltip (flipped when the preferred side would leave the viewport) and a
   * nudge when neither side fits — keyed to the point and its rows, so a new point starts from the preferred side.
   */
  const preferredBelow = anchorY != null && anchorY < 56;
  const verticalKey = tooltipData != null ? `${tooltipData.index}:${tooltipItems.length}` : null;
  const [vertical, setVertical] = useState<{ key: string; side: "above" | "below"; shiftY: number } | null>(null);
  const verticalFit = vertical != null && vertical.key === verticalKey ? vertical : null;

  /** Stable while snapped to one index — avoids flip thrash at thresholds. */
  const tooltipPlacement = useMemo(() => {
    const below = verticalFit != null ? verticalFit.side === "below" : preferredBelow;
    const crosshairAbsoluteX = crosshairX != null ? margin.left + crosshairX : null;
    const left =
      crosshairAbsoluteX != null &&
      crosshairAbsoluteX + TOOLTIP_FLIP_EST_WIDTH + TOOLTIP_CONTAINER_PAD > width;

    if (below && left) {
      return chartTooltipAnchorBelowLeftClasses;
    }
    if (below) {
      return chartTooltipAnchorBelowRightClasses;
    }
    if (left) {
      return chartTooltipAnchorAboveLeftClasses;
    }
    return chartTooltipAnchorAboveRightClasses;
  }, [crosshairX, margin.left, preferredBelow, verticalFit, width]);

  /**
   * Keep the panel (capped at the plot width) inside the chart: after the flip, shift it by the measured overflow.
   * A tooltip that already fits gets no shift, so charts whose tooltips fit draw as before.
   */
  const tooltipPanelRef = useRef<HTMLDivElement>(null);
  const [tooltipShift, setTooltipShift] = useState(0);
  const tooltipIndex = tooltipData?.index ?? null;
  useLayoutEffect(() => {
    const panel = tooltipPanelRef.current;
    if (panel == null || crosshairX == null) {
      setTooltipShift(0);
      return;
    }
    const panelWidth = panel.offsetWidth;
    const anchor = margin.left + crosshairX;
    const opensLeft =
      tooltipPlacement === chartTooltipAnchorAboveLeftClasses ||
      tooltipPlacement === chartTooltipAnchorBelowLeftClasses;
    const start = opensLeft ? anchor - TOOLTIP_ANCHOR_GAP - panelWidth : anchor + TOOLTIP_ANCHOR_GAP;
    setTooltipShift(chartTooltipClampShift(start, panelWidth, 0, width));
  }, [crosshairX, margin.left, tooltipIndex, tooltipItems.length, tooltipPlacement, width]);

  // Keep the panel inside the viewport vertically: a chart low on a phone flips its tooltip above the point (as it
  // flips left at the right edge, ending 8px above a bar's focus frame), or nudges it back inside when neither side
  // fits. Measured from the zero-size anchor, which does not move with the side, so this settles in one pass.
  useLayoutEffect(() => {
    const panel = tooltipPanelRef.current;
    const anchor = panel?.parentElement?.parentElement;
    if (panel == null || anchor == null || verticalKey == null || typeof window === "undefined") {
      return;
    }
    const viewport = window.visualViewport;
    // A bar's focus frame: the slot rect's top less half its 2px stroke, so a flip above leaves the whole frame clear.
    const slot = hasBars && tooltipIndex != null ? slotRefs.current[tooltipIndex] : null;
    const next = chartTooltipVerticalPlacement({
      frameTop: slot != null ? slot.getBoundingClientRect().top - 1 : undefined,
      preferred: preferredBelow ? "below" : "above",
      anchorY: anchor.getBoundingClientRect().top,
      height: panel.offsetHeight,
      viewportTop: 0,
      viewportHeight: viewport?.height ?? window.innerHeight,
      gap: TOOLTIP_ANCHOR_GAP,
    });
    setVertical((current) =>
      current != null && current.key === verticalKey && current.side === next.side && current.shiftY === next.shiftY
        ? current
        : { key: verticalKey, ...next },
    );
  }, [preferredBelow, verticalKey, crosshairX, anchorY, width, hasBars, tooltipIndex]);

  return (
    <>
      <rect
        ref={hitRectRef}
        x={-pointerGutterLeft}
        y={0}
        width={innerWidth + pointerGutterLeft + pointerGutterRight}
        height={innerHeight}
        fill="transparent"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={close}
      />
      {hasBars ? (
        <g data-chart-bar-slots="">
          {data.map((point, index) => {
            const center = xScale(xAccessor(point)) ?? 0;
            return (
              <rect
                key={index}
                ref={(element) => {
                  slotRefs.current[index] = element;
                }}
                x={center - barSlotWidth / 2 + 1}
                y={1}
                width={Math.max(0, barSlotWidth - 2)}
                height={Math.max(0, innerHeight - 2)}
                rx={2}
                fill="transparent"
                strokeWidth={2}
                pointerEvents="none"
                className={chartCartesianBarSlotClasses}
                role="img"
                aria-label={slotLabel(point)}
                tabIndex={index === activeFocusIndex ? 0 : -1}
                onFocus={() => {
                  setFocusIndex(index);
                  showAtIndex(index);
                }}
                onBlur={handleSlotBlur}
                onKeyDown={(event) => handleSlotKeyDown(event, index)}
                data-bar-slot={index}
              />
            );
          })}
        </g>
      ) : null}
      {tooltipOpen && crosshairX != null && !hasBars ? (
        <line
          x1={crosshairX}
          x2={crosshairX}
          y1={0}
          y2={innerHeight}
          className={chartTooltipCrosshairLineClasses}
        />
      ) : null}
      {tooltipOpen && crosshairX != null && tooltipData != null
        ? seriesKeys
            .filter(
              (key) =>
                !isChartBarSeries(config[key]) && isChartCartesianSeriesDefined(tooltipData.point, key, yAccessor),
            )
            .map((key) => {
              const color = chartSeriesDisplayColor(config[key]);
              const y = yScale(yAccessor(tooltipData.point, key));
              return (
                <circle
                  key={key}
                  cx={crosshairX}
                  cy={y}
                  r={4}
                  fill={color}
                  className={cn(chartTooltipActiveDotClasses, !isChartReferenceSeries(config[key]) && chartForcedSeriesFillClasses)}
                  data-forced-series={chartForcedSeries(config, key)}
                  aria-hidden
                />
              );
            })
        : null}
      {tooltipOpen && tooltipData != null && tooltipItems.length > 0 ? (
        <ChartTooltipPortal
          host={tooltipHost}
          left={margin.left + (crosshairX ?? 0)}
          top={margin.top + (anchorY ?? 0)}
          // Zero-width anchor (`w-0`): the panel is placed by its own translate, so the wrapper's untranslated box
          // must not widen the page — a phone scrolled sideways while a last-day tooltip was open.
          className={chartTooltipAnchorClasses}
        >
          <div
            className={cn(tooltipPlacement, chartTooltipPortalClasses, chartTooltipPlacementWidthClasses)}
            // The side and the shift on one box: a box left where the shift started would stick out and widen the page.
            style={
              tooltipShift !== 0 || (verticalFit?.shiftY ?? 0) !== 0
                ? { transform: `translate(${tooltipShift}px, ${verticalFit?.shiftY ?? 0}px)` }
                : undefined
            }
          >
            <div
              ref={tooltipPanelRef}
              data-tooltip-side={verticalFit?.side ?? (preferredBelow ? "below" : "above")}
            >
              <ChartCartesianTooltipPanel point={tooltipData.point} />
            </div>
          </div>
        </ChartTooltipPortal>
      ) : null}
    </>
  );
}

const pinTypeIcons: Record<ChartCartesianPinType, LucideIcon> = {
  image: ImageIcon,
  video: Clapperboard,
  carousel: GalleryHorizontalEnd,
  text: Type,
};

/** One picture pin — the picture, or the post type's glyph on a grey square when it is missing or fails to load. */
function ChartCartesianPinPicture({ pin: pinValue }: { pin: ChartCartesianPin }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const src = pinValue.src ?? null;
  const Icon = pinTypeIcons[pinValue.type ?? "image"] ?? ImageIcon;
  return src != null && src !== "" && failedSrc !== src ? (
    <img
      src={src}
      alt={pinValue.alt ?? ""}
      className={chartCartesianPinImageClasses}
      decoding="async"
      draggable={false}
      onError={() => setFailedSrc(src)}
      data-chart-pin-image=""
    />
  ) : (
    <span className={chartCartesianPinFallbackClasses} data-chart-pin-fallback={pinValue.type ?? "image"}>
      <Icon aria-hidden strokeWidth={2} />
    </span>
  );
}

type PinPlacement = { index: number; pin: ChartCartesianPin; rect: ChartCartesianRect; barTop: number };

/** Every pin's box in the chart host's px (its count badge left out). */
function usePinPlacements(): PinPlacement[] {
  const { data, config, seriesKeys, pin, pinMode, barKeys, barTone, xScale, xAccessor, yScale, yAccessor, innerHeight, margin } =
    useChartCartesian();
  return useMemo(() => {
    if (pin == null || pinMode == null) {
      return [];
    }
    const size = chartCartesianPinSize(pinMode);
    const placements: PinPlacement[] = [];
    data.forEach((point, index) => {
      const pinValue = pin(point);
      if (pinValue == null) {
        return;
      }
      const barTop = barTopY(point, barKeys, yScale, yAccessor, innerHeight);
      const tickTop = columnTopY(point, barTop, { config, seriesKeys, barKeys, barTone, yScale, yAccessor });
      const center = xScale(xAccessor(point)) ?? 0;
      placements.push({
        index,
        pin: pinValue,
        barTop,
        rect: {
          left: margin.left + center - size / 2,
          top: margin.top + tickTop - chartCartesianPinGap - size,
          width: size,
          height: size,
        },
      });
    });
    return placements;
  }, [
    barKeys,
    barTone,
    config,
    data,
    innerHeight,
    margin.left,
    margin.top,
    pin,
    pinMode,
    seriesKeys,
    xAccessor,
    xScale,
    yAccessor,
    yScale,
  ]);
}

/**
 * Pins over a bar chart's days (`pin` on **Chart.Cartesian**) — a picture 4px above the bar on slots 28px and wider,
 * a dot on narrower ones. Decorative: hidden from screen readers and never a tab stop; the bar's name says the posts.
 */
function ChartCartesianPins() {
  const { pinMode } = useChartCartesian();
  const placements = usePinPlacements();
  if (pinMode == null || placements.length === 0) {
    return null;
  }
  return (
    <div aria-hidden className={chartCartesianPinsOverlayClasses} data-chart-pins={pinMode}>
      {placements.map(({ index, pin: pinValue, rect }) => {
        const badge = pinMode === "picture" ? chartCartesianPinBadgeCount(pinValue) : null;
        return pinMode === "picture" ? (
          <span
            key={index}
            className={chartCartesianPinPictureClasses}
            style={{ left: rect.left, top: rect.top }}
            data-chart-pin={index}
          >
            <ChartCartesianPinPicture pin={pinValue} />
            {badge != null ? (
              <span className={chartCartesianPinBadgeClasses}>
                <Badge variant="neutral" size="sm" count={badge} />
              </span>
            ) : null}
          </span>
        ) : (
          <span
            key={index}
            className={chartCartesianPinDotClasses}
            style={{ left: rect.left, top: rect.top }}
            data-chart-pin={index}
          />
        );
      })}
    </div>
  );
}

/**
 * The callout (`calloutIndex` on **Chart.Cartesian**) — the standout day's tooltip panel held open beside its bar.
 * Hidden while the tooltip layer has a tooltip open; hidden from screen readers.
 */
function ChartCartesianCallout({
  index,
  hidden,
  content,
  tone = "default",
}: {
  index: number | null;
  hidden: boolean;
  content?: (point: ChartCartesianPoint) => ReactNode;
  tone?: ChartCartesianCalloutTone;
}) {
  const {
    data,
    config,
    seriesKeys,
    yAccessor,
    periodKind,
    barKeys,
    barTone,
    barSlotWidth,
    barMaxWidth,
    barGap,
    xScale,
    xAccessor,
    yScale,
    innerWidth,
    innerHeight,
    margin,
    pin,
    pinMode,
  } = useChartCartesian();
  const pins = usePinPlacements();
  const [panel, setPanel] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const point = index != null ? data[index] : undefined;
  const custom = point != null && content != null ? content(point) : undefined;
  const inverse = tone === "inverse" && content != null;
  const hasRows =
    point != null &&
    (content != null
      ? custom != null && custom !== false
      : chartCartesianTooltipItems({ point, config, seriesKeys, yAccessor, periodKind }).length > 0);

  useLayoutEffect(() => {
    if (panel == null) {
      setSize(null);
      return;
    }
    const measure = () => setSize({ width: panel.offsetWidth, height: panel.offsetHeight });
    measure();
    if (typeof ResizeObserver === "undefined") {
      return;
    }
    const observer = new ResizeObserver(measure);
    observer.observe(panel);
    return () => observer.disconnect();
  }, [panel]);

  if (point == null || index == null || !hasRows || barKeys.length === 0) {
    return null;
  }

  const center = margin.left + (xScale(xAccessor(point)) ?? 0);
  const barWidth = chartCartesianBarWidth(barSlotWidth, barKeys.length, { maxWidth: barMaxWidth, gap: barGap });
  const tickOptions = { config, seriesKeys, barKeys, barTone, yScale, yAccessor };
  const barTop = columnTopY(point, barTopY(point, barKeys, yScale, yAccessor, innerHeight), tickOptions);
  const columnTop = pinTopY(pin?.(point), pinMode, barTop) ?? barTop;
  const columnWidth = Math.max(barWidth * barKeys.length, pinMode != null ? chartCartesianPinSize(pinMode) : 0);
  const placement =
    size != null
      ? chartCartesianCalloutPlacement({
          plot: { left: margin.left, top: 0, width: innerWidth, height: margin.top + innerHeight },
          bar: {
            left: center - columnWidth / 2,
            top: margin.top + columnTop,
            width: columnWidth,
            height: innerHeight - columnTop,
          },
          panel: size,
          obstacles: pins.filter((placement) => placement.index !== index).map((placement) => placement.rect),
          bars: data.map((other) => {
            const otherTop = columnTopY(other, barTopY(other, barKeys, yScale, yAccessor, innerHeight), tickOptions);
            const otherCenter = margin.left + (xScale(xAccessor(other)) ?? 0);
            return {
              left: otherCenter - (barWidth * barKeys.length) / 2,
              top: margin.top + otherTop,
              width: barWidth * barKeys.length,
              height: Math.max(0, innerHeight - otherTop),
            };
          }),
        })
      : null;

  return (
    <div
      ref={setPanel}
      aria-hidden
      className={inverse ? cn(chartCartesianCalloutClasses, chartCartesianCalloutInverseClasses) : chartCartesianCalloutClasses}
      style={{
        left: placement?.left ?? 0,
        top: placement?.top ?? 0,
        visibility: placement == null || hidden ? "hidden" : undefined,
      }}
      data-chart-callout={index}
      data-callout-side={placement?.side ?? (size != null ? "none" : undefined)}
    >
      {content != null ? (
        <div
          className={inverse ? chartCartesianCalloutInversePanelClasses : chartTooltipPanelClasses}
          style={{ maxWidth: innerWidth }}
          data-callout-content=""
          data-callout-tone={tone}
        >
          {custom}
        </div>
      ) : (
        <ChartCartesianTooltipPanel point={point} />
      )}
    </div>
  );
}

ChartCartesian.Grid = ChartCartesianGrid;
ChartCartesian.AxisBottom = ChartCartesianAxisBottom;
ChartCartesian.AxisLeft = ChartCartesianAxisLeft;
ChartCartesian.NoData = ChartCartesianNoData;
ChartCartesian.Area = ChartCartesianAreaSeries;
ChartCartesian.Bars = ChartCartesianBarSeries;
ChartCartesian.Tooltip = ChartCartesianTooltipLayer;
