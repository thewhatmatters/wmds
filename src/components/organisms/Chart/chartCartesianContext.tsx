import type { ScaleLinear, ScaleTime } from "@visx/vendor/d3-scale";
import { createContext, useContext, type ReactElement, type ReactNode } from "react";
import type {
  ChartPeriodKind,
  ChartSeriesConfig,
  ChartVariant,
} from "../../../lib/chartTheme";
import type { ChartCartesianBarTone } from "./chartCartesianBars";
import type { ChartCartesianGapBand } from "./chartCartesianGaps";
import type { ChartCartesianPin, ChartCartesianPinMode } from "./chartCartesianPins";

/** How lines join their points — `monotone` (default, smooth without overshoot) or `linear` (straight segments). */
export type ChartCartesianCurve = "monotone" | "linear";

export type ChartCartesianPoint = {
  date: Date;
  [seriesKey: string]: Date | number | null | undefined;
};

export type ChartCartesianTooltipDatum = {
  point: ChartCartesianPoint;
  index: number;
};

/** Px the left tick labels ask for: beside the plot (the widest) and above it (half of the top one). */
export type ChartCartesianLabelsRoom = { left: number; top: number };

/** The values with a label at the left, and those with a grid line. */
export type ChartCartesianYTicks = { labels: number[]; lines: number[] };

export type ChartCartesianContextValue = {
  data: ChartCartesianPoint[];
  config: ChartSeriesConfig;
  seriesKeys: string[];
  variant: ChartVariant;
  periodKind?: ChartPeriodKind;
  width: number;
  height: number;
  margin: { top: number; right: number; bottom: number; left: number };
  /** The left axis reports the room its labels ask for at larger text (0 while they fit). */
  setLeftLabelsRoom: (room: ChartCartesianLabelsRoom) => void;
  innerWidth: number;
  innerHeight: number;
  xScale: ScaleTime<number, number>;
  yScale: ScaleLinear<number, number>;
  yTicks: ChartCartesianYTicks;
  xAccessor: (point: ChartCartesianPoint) => Date;
  yAccessor: (point: ChartCartesianPoint, key: string) => number;
  /** The plot host the tooltip is placed on (**ChartTooltipPortal**). */
  tooltipHost: HTMLElement | null;
  /** When true, area series plays mount enter (path draw + fill fade). */
  animateEnter: boolean;
  /** Horizontal grid always; vertical dashed columns at x-axis ticks when true. */
  verticalGrid: boolean;
  /** How lines and areas join their points. */
  curve: ChartCartesianCurve;
  /** Y-axis tick formatter — defaults to chartFormatAxisTick. */
  yTickFormat?: (value: number) => string;
  /** X-axis tick formatter — defaults to chartFormatAxisDateLabel. */
  xTickFormat?: (date: Date) => string;
  /** Explicit x-axis tick dates (grid columns follow them). */
  xTickValues?: Date[];
  /** In-series hatch + pill — empty when `noData={false}` or no gaps. */
  noDataLabel: string;
  gapBands: ChartCartesianGapBand[];
  /** True when any plotted series is `variant: "bar"` — the x scale then pads half a slot at each end. */
  hasBars: boolean;
  /** The `variant: "bar"` keys among `seriesKeys`, in order. */
  barKeys: string[];
  /** One point's share of the plot width in px on a bar chart (0 without bars) — pins switch picture / dot on it. */
  barSlotWidth: number;
  /** How each bar draws — default every bar `"default"`. */
  barTone?: (point: ChartCartesianPoint, key: string) => ChartCartesianBarTone;
  /** Each bar's accessible name. */
  pointLabel?: (point: ChartCartesianPoint) => string;
  /** Widest a bar draws, in px (each bar centred on its slot). */
  barMaxWidth?: number;
  /** Fixed gap between bars in px, in place of the default. */
  barGap?: number;
  /** Corner radius of each bar's top corners in px (default square). */
  barRadius?: number;
  /** Axis tick labels' face — `sans` (default) or `mono`. */
  tickFont?: "sans" | "mono";
  /** Tooltip header text — default the point's date. */
  tooltipLabel?: (point: ChartCartesianPoint) => string;
  /** Extra tooltip lines per point. */
  tooltipLines?: (point: ChartCartesianPoint) => ChartCartesianTooltipLinesResult;
  /** A day's pin over its bar — set on bar charts only. */
  pin?: (point: ChartCartesianPoint) => ChartCartesianPin | null;
  /** How pins draw at this slot width — `null` without pins. */
  pinMode?: ChartCartesianPinMode | null;
  /** The tooltip layer reports the point it has open (`null` when closed), so the callout can give way. */
  onTooltipIndexChange?: (index: number | null) => void;
};

/** One block of extra tooltip lines: text, several lines of text, or a small element. */
export type ChartCartesianTooltipLines = string | readonly string[] | ReactElement | null | undefined;

/** What `tooltipLines` returns: lines under the rows, or `{ start, end }` — above the rows and under them. */
export type ChartCartesianTooltipLinesResult =
  | ChartCartesianTooltipLines
  | { start?: ChartCartesianTooltipLines; end?: ChartCartesianTooltipLines };

const ChartCartesianContext = createContext<ChartCartesianContextValue | null>(null);

export function ChartCartesianProvider({
  value,
  children,
}: {
  value: ChartCartesianContextValue;
  children: ReactNode;
}) {
  return <ChartCartesianContext.Provider value={value}>{children}</ChartCartesianContext.Provider>;
}

export function useChartCartesian(): ChartCartesianContextValue {
  const context = useContext(ChartCartesianContext);
  if (context == null) {
    throw new Error("[WMDS Chart] Cartesian subcomponents must render inside Chart.Cartesian.");
  }
  return context;
}
