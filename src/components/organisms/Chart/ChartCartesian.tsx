import { AxisBottom, AxisLeft } from "@visx/axis";
import { curveLinear, curveMonotoneX } from "@visx/curve";
import { localPoint } from "@visx/event";
import { GridColumns, GridRows } from "@visx/grid";
import { LinearGradient } from "@visx/gradient";
import { Group } from "@visx/group";
import { ParentSize } from "@visx/responsive";
import { scaleLinear, scaleTime } from "@visx/scale";
import { resolveChartCartesianYDomain, type ChartCartesianYDomain } from "./chartCartesianDomain";
import { AreaClosed, LinePath } from "@visx/shape";
import { line } from "@visx/vendor/d3-shape";
import { useTooltip, useTooltipInPortal } from "@visx/tooltip";
import { motion, useReducedMotion } from "motion/react";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import { Badge } from "../../atoms/Badge/Badge";
import { cn } from "../../../lib/cn";
import {
  chartAreaPresets,
  chartCartesianMargins,
  chartFormatAxisDateLabel,
  chartFormatAxisValue,
  chartFormatTooltipLabel,
  chartReferenceDashArray,
  chartSeriesDisplayColor,
  chartUiTokens,
  isChartReferenceSeries,
  type ChartPeriodKind,
  type ChartSeriesConfig,
  type ChartVariant,
} from "../../../lib/chartTheme";
import {
  ChartCartesianProvider,
  useChartCartesian,
  type ChartCartesianCurve,
  type ChartCartesianPoint,
  type ChartCartesianTooltipDatum,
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
  chartCartesianTooltipItems,
  chartTooltipClampShift,
} from "./chartCartesianSeries";
import { ChartTooltipContent } from "./ChartTooltipContent";
import {
  chartCartesianHostClasses,
  chartCartesianNoDataOverlayClasses,
  chartCartesianNoDataPillSlotClasses,
  chartCartesianSvgClasses,
  chartCartesianAxisTickLabelClasses,
  chartTooltipActiveDotClasses,
  chartTooltipAnchorAboveLeftClasses,
  chartTooltipAnchorAboveRightClasses,
  chartTooltipAnchorBelowLeftClasses,
  chartTooltipAnchorBelowRightClasses,
  chartTooltipCrosshairLineClasses,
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

export type { ChartCartesianCurve, ChartCartesianPoint } from "./chartCartesianContext";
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
  chartCartesianSeriesDate,
  chartCartesianTooltipItems,
  chartCartesianTooltipOrder,
} from "./chartCartesianSeries";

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
  /** Y-axis tick labels — default locale-aware integers / compact 10k+. */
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
  children,
  TooltipInPortal,
}: ChartCartesianProps & {
  width: number;
  height: number;
  animateEnter: boolean;
  verticalGrid: boolean;
  TooltipInPortal: ReturnType<typeof useTooltipInPortal>["TooltipInPortal"];
}) {
  const keys = seriesKeys ?? Object.keys(config);
  const margin = chartCartesianMargins[variant ?? "hero"];
  const innerWidth = Math.max(0, width - margin.left - margin.right);
  const innerHeight = Math.max(0, height - margin.top - margin.bottom);
  const noDataResolved = resolveChartCartesianNoData(noData);
  const gapKeys = resolveChartCartesianGapKeys({
    mode: noDataResolved.mode,
    seriesKeys: keys,
    configKeys: Object.keys(config),
  });

  const xScale = useMemo(
    () =>
      scaleTime<number>({
        domain:
          data.length > 0
            ? [xAccessor!(data[0]!), xAccessor!(data[data.length - 1]!)]
            : [new Date(), new Date()],
        range: [0, innerWidth],
      }),
    [data, innerWidth, xAccessor],
  );

  const yScale = useMemo(
    () =>
      scaleLinear<number>({
        domain: resolveChartCartesianYDomain(data, keys, yAccessor!, yDomain),
        range: [innerHeight, 0],
        nice: true,
      }),
    [data, innerHeight, keys, yAccessor, yDomain],
  );

  const gapBands = useMemo(
    () =>
      noDataResolved.enabled
        ? chartCartesianGapBands({
            data,
            keys: gapKeys,
            xAccessor: xAccessor!,
            xScale: (date) => xScale(date),
            innerWidth,
            yAccessor: yAccessor!,
            ranges: noDataResolved.ranges,
          })
        : [],
    [
      data,
      gapKeys,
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
      innerWidth,
      innerHeight,
      xScale,
      yScale,
      xAccessor: xAccessor!,
      yAccessor: yAccessor!,
      TooltipInPortal,
      animateEnter,
      verticalGrid,
      yTickFormat,
      xTickFormat,
      xTickValues,
      curve: curve ?? "monotone",
      noDataLabel: noDataResolved.label,
      gapBands,
    }),
    [
      curve,
      TooltipInPortal,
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
      noDataResolved.label,
      periodKind,
      variant,
      width,
      xAccessor,
      yAccessor,
      xScale,
      yScale,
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
        role="img"
        aria-label={ariaLabel}
        variants={chartCartesianEnterVariants}
        initial={animateEnter ? "hidden" : false}
        animate="visible"
        transition={chartCartesianEnterTransition}
      >
        <Group left={margin.left} top={margin.top}>
          {children ?? (
            <>
              <ChartCartesianGrid />
              <ChartCartesianNoData />
              <ChartCartesianAreaSeries />
              <ChartCartesianAxisLeft />
              <ChartCartesianAxisBottom />
              <ChartCartesianTooltipLayer />
            </>
          )}
        </Group>
      </motion.svg>
      <ChartCartesianNoDataPills />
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
  className,
  children,
  "aria-label": ariaLabel = "Time series chart",
}: ChartCartesianProps) {
  const { containerRef, TooltipInPortal } = useTooltipInPortal({ scroll: true, detectBounds: false });
  const shouldReduceMotion = useReducedMotion();
  const shouldEnter = animate === "initial" && !shouldReduceMotion;

  return (
    <div
      ref={containerRef}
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
              TooltipInPortal={TooltipInPortal}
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
  const { yScale, innerWidth, innerHeight, verticalGrid, xScale, xTickValues } = useChartCartesian();

  return (
    <>
      <GridRows scale={yScale} width={innerWidth} {...cartesianGridRowProps} />
      {verticalGrid ? (
        <GridColumns
          scale={xScale}
          height={innerHeight}
          numTicks={CARTESIAN_X_TICK_COUNT}
          tickValues={xTickValues}
          {...cartesianGridColumnProps}
        />
      ) : null}
    </>
  );
}

export function ChartCartesianAxisBottom() {
  const { xScale, innerHeight, periodKind, xTickFormat, xTickValues } = useChartCartesian();

  return (
    <AxisBottom
      top={innerHeight}
      scale={xScale}
      numTicks={CARTESIAN_X_TICK_COUNT}
      tickValues={xTickValues}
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
        textAnchor:
          index === 0 ? "start" : index === ticks.length - 1 ? "end" : "middle",
        dy: 4,
        className: chartCartesianAxisTickLabelClasses,
      })}
    />
  );
}

export function ChartCartesianAxisLeft() {
  const { yScale, yTickFormat } = useChartCartesian();

  return (
    <AxisLeft
      scale={yScale}
      numTicks={5}
      stroke={chartUiTokens.axis}
      tickStroke={chartUiTokens.axis}
      hideTicks
      hideAxisLine
      tickFormat={(value) => {
        const numeric = typeof value === "number" ? value : Number(value);
        const format = yTickFormat ?? chartFormatAxisValue;
        return format(numeric);
      }}
      tickLabelProps={() => ({
        fill: chartUiTokens.tooltipMuted,
        fontSize: 11,
        textAnchor: "end",
        dx: -4,
        dy: 3,
        className: chartCartesianAxisTickLabelClasses,
      })}
    />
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

export function ChartCartesianAreaSeries() {
  const { data, config, seriesKeys, xScale, yScale, xAccessor, yAccessor, variant, animateEnter, curve } =
    useChartCartesian();
  const areaPreset = chartAreaPresets[variant];
  const curveFactory = cartesianCurveFactories[curve];
  const chartUid = useId().replace(/:/g, "");

  return (
    <>
      {chartCartesianDrawOrder(seriesKeys, config).map((key) => {
        const entry = config[key];
        const color = entry?.color ?? chartUiTokens.axis;
        const gradientId = `wmds-area-${chartUid}-${key.replace(/[^a-z0-9]/gi, "")}`;
        const seriesDefined = (point: ChartCartesianPoint) =>
          isChartCartesianSeriesDefined(point, key, yAccessor);
        if (isChartReferenceSeries(entry)) {
          const referenceLine = (
            <LinePath
              data={data}
              defined={seriesDefined}
              x={(point) => xScale(xAccessor(point)) ?? 0}
              y={(point) => yScale(yAccessor(point, key)) ?? 0}
              stroke={chartSeriesDisplayColor(entry)}
              strokeWidth={areaPreset.strokeWidth}
              strokeDasharray={chartReferenceDashArray}
              strokeLinecap="butt"
              curve={curveFactory}
              data-series-variant="reference"
            />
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

        const linePath =
          line<ChartCartesianPoint>()
            .defined(seriesDefined)
            .x((point) => xScale(xAccessor(point)) ?? 0)
            .y((point) => yScale(yAccessor(point, key)) ?? 0)
            .curve(curveFactory)(data) ?? "";

        return (
          <Group key={key}>
            <LinearGradient
              id={gradientId}
              from={color}
              to={color}
              fromOpacity={areaPreset.fillOpacity}
              toOpacity={0}
              vertical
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
              <motion.path
                d={linePath}
                fill="none"
                stroke={color}
                strokeWidth={areaPreset.strokeWidth}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={chartCartesianLineEnterTransition}
              />
            ) : (
              <LinePath
                data={data}
                defined={seriesDefined}
                x={(point) => xScale(xAccessor(point)) ?? 0}
                y={(point) => yScale(yAccessor(point, key)) ?? 0}
                stroke={color}
                strokeWidth={areaPreset.strokeWidth}
                curve={curveFactory}
              />
            )}
          </Group>
        );
      })}
    </>
  );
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
    TooltipInPortal,
  } = useChartCartesian();

  const { tooltipOpen, tooltipLeft, tooltipTop, tooltipData, showTooltip, hideTooltip } =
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

      const datum = data[index]!;
      const hasRows =
        chartCartesianTooltipItems({ point: datum, config, seriesKeys, yAccessor, periodKind }).length > 0;
      if (!hasRows) {
        lastSnapIndexRef.current = null;
        hideTooltip();
        return;
      }

      lastSnapIndexRef.current = index;
      const x = xScale(xAccessor(datum)) ?? 0;
      const anchorY = resolveTooltipAnchorY(datum, seriesKeys, yScale, yAccessor, innerHeight);
      showTooltip({
        tooltipData: { point: datum, index },
        tooltipLeft: margin.left + x,
        tooltipTop: margin.top + anchorY,
      });
    },
    [
      config,
      data,
      hideTooltip,
      innerHeight,
      margin.left,
      margin.top,
      periodKind,
      pointerGutterLeft,
      seriesKeys,
      showTooltip,
      xAccessor,
      yAccessor,
      xScale,
      yScale,
    ],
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

  const crosshairX = tooltipData != null ? xScale(xAccessor(tooltipData.point)) ?? 0 : null;
  const anchorY =
    tooltipData != null
      ? resolveTooltipAnchorY(tooltipData.point, seriesKeys, yScale, yAccessor, innerHeight)
      : null;

  /** Stable while snapped to one index — avoids flip thrash at thresholds. */
  const tooltipPlacement = useMemo(() => {
    const below = anchorY != null && anchorY < 56;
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
  }, [anchorY, crosshairX, margin.left, width]);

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
      {tooltipOpen && crosshairX != null ? (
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
            .filter((key) => isChartCartesianSeriesDefined(tooltipData.point, key, yAccessor))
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
                  className={chartTooltipActiveDotClasses}
                  aria-hidden
                />
              );
            })
        : null}
      {tooltipOpen && tooltipData != null && tooltipItems.length > 0 ? (
        <TooltipInPortal
          unstyled
          applyPositionStyle
          left={tooltipLeft}
          top={tooltipTop}
          offsetLeft={0}
          offsetTop={0}
          className={chartTooltipPortalClasses}
          style={{ pointerEvents: "none" }}
        >
          <div className={cn(tooltipPlacement, chartTooltipPortalClasses)}>
            <div ref={tooltipPanelRef} style={tooltipShift !== 0 ? { transform: `translateX(${tooltipShift}px)` } : undefined}>
              <ChartTooltipContent
                label={chartFormatTooltipLabel(xAccessor(tooltipData.point), periodKind)}
                items={tooltipItems}
                style={{ maxWidth: innerWidth }}
              />
            </div>
          </div>
        </TooltipInPortal>
      ) : null}
    </>
  );
}

ChartCartesian.Grid = ChartCartesianGrid;
ChartCartesian.AxisBottom = ChartCartesianAxisBottom;
ChartCartesian.AxisLeft = ChartCartesianAxisLeft;
ChartCartesian.NoData = ChartCartesianNoData;
ChartCartesian.Area = ChartCartesianAreaSeries;
ChartCartesian.Tooltip = ChartCartesianTooltipLayer;
