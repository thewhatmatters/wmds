import { cn } from "../../../lib/cn";
import { motionTransition } from "../../../lib/motion";
import { typographyClass } from "../../../lib/typography";
import type { ChartCalendarHeatmapLevel } from "./chartCalendarHeatmapModel";

export const chartCalendarRootClasses = "flex w-full min-w-0 flex-col gap-3";

/**
 * Columns are weeks, rows the seven days. Cells are square (`aspect-square`) and share the width,
 * up to `--chart-calendar-cell-max` each (default 14px) so a wide card doesn't blow them up.
 */
export const chartCalendarFrameClasses =
  "relative w-full max-w-[calc(var(--chart-calendar-weeks)*(var(--chart-calendar-cell-max,14px)+var(--chart-calendar-gap)))]";

export const chartCalendarMonthsClasses = cn(
  "relative mb-1 h-4 w-full",
  typographyClass("caption"),
  "text-muted",
);

export const chartCalendarMonthLabelClasses = "absolute top-0 whitespace-nowrap leading-4";

export const chartCalendarGridClasses =
  "grid w-full grid-cols-[repeat(var(--chart-calendar-weeks),minmax(0,1fr))] grid-rows-[repeat(7,auto)] gap-[var(--chart-calendar-gap)] [--chart-calendar-gap:2px] md:[--chart-calendar-gap:3px]";

export const chartCalendarCellClasses = cn(
  "block aspect-square w-full cursor-pointer rounded-[2px] outline-none",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-focus-ring",
  "transition-[background-color] motion-reduce:transition-none",
  motionTransition("fast"),
);

/**
 * Five stepped shades of the series colour over the empty well. Level 0 is the well itself, so an
 * empty day still shows its square in light, dark and kit themes.
 */
export const chartCalendarLevelClasses: Record<ChartCalendarHeatmapLevel, string> = {
  0: "bg-muted-surface shadow-[inset_0_0_0_1px_var(--color-border)]",
  1: "bg-[color-mix(in_oklab,var(--chart-calendar-color)_36%,var(--color-muted-surface))]",
  2: "bg-[color-mix(in_oklab,var(--chart-calendar-color)_60%,var(--color-muted-surface))]",
  3: "bg-[color-mix(in_oklab,var(--chart-calendar-color)_82%,var(--color-muted-surface))]",
  4: "bg-[var(--chart-calendar-color)]",
};

/** The picked week: a ring around its column, drawn over the cells and hidden from screen readers. */
export const chartCalendarWeekRingClasses = cn(
  "pointer-events-none absolute rounded-[3px] ring-2 ring-fg",
  "transition-[left] motion-reduce:transition-none",
  motionTransition("fast"),
);

export const chartCalendarLegendClasses = "flex flex-wrap items-center gap-2";

export const chartCalendarLegendLabelClasses = cn(typographyClass("caption"), "text-muted");

export const chartCalendarLegendScaleClasses = "flex items-center gap-[3px]";

export const chartCalendarLegendSwatchClasses = "block size-3 rounded-[2px]";

/** Hover / focus label — the chart tooltip's panel, one line. */
export const chartCalendarTooltipClasses = "pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap";

export const chartCalendarTableVisibleClasses = cn(
  "w-full border-collapse text-start",
  typographyClass("caption"),
  "[&_td]:border-t [&_td]:border-border [&_td]:py-1.5 [&_th]:py-1.5 [&_th]:text-start [&_th]:font-medium [&_td:last-child]:text-end [&_th:last-child]:text-end [&_td:last-child]:tabular-nums",
);
