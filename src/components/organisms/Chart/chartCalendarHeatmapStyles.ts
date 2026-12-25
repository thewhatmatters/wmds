import { cn } from "../../../lib/cn";
import { motionTransition } from "../../../lib/motion";
import { typographyClass } from "../../../lib/typography";
import type { ChartCalendarHeatmapLevel } from "./chartCalendarHeatmapModel";

/**
 * `--chart-calendar-color` is the top level. In light it is the tone itself; in dark themes (dark,
 * studio) the tone sits too close to the card, so the top level is lifted toward the text colour
 * and the five steps spread apart.
 */
export const chartCalendarRootClasses = cn(
  "flex w-full min-w-0 flex-col gap-3 forced-chart",
  "[--chart-calendar-color:var(--chart-calendar-tone)]",
  "[[data-theme=dark]_&]:[--chart-calendar-color:color-mix(in_oklab,var(--chart-calendar-tone),var(--color-text-primary)_50%)]",
  "[[data-theme=studio]_&]:[--chart-calendar-color:color-mix(in_oklab,var(--chart-calendar-tone),var(--color-text-primary)_50%)]",
);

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

/**
 * Day focus: a 2px outline in the focus-ring colour flush outside the day (0–2px), so it never
 * overlaps the picked week's outline, which is drawn 2–4px outside the column in the text colour.
 */
export const chartCalendarCellClasses = cn(
  "block aspect-square w-full cursor-pointer rounded-[2px] outline-none",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-0 focus-visible:outline-focus-ring",
  "focus-visible:forced-focus-outline",
  "transition-[background-color] motion-reduce:transition-none",
  motionTransition("fast"),
);

/** In forced colours a square keeps its shade (five even steps from Canvas to CanvasText) and has a 1px edge inside it. */
const chartCalendarForcedSquareClasses =
  "forced-chart-swatch forced-colors:shadow-[inset_0_0_0_1px_var(--forced-chart-rest)]";

/**
 * Five stepped shades of the series colour over the empty well. Level 0 is the well itself, so an
 * empty day still shows its square in light, dark and kit themes.
 */
export const chartCalendarLevelClasses: Record<ChartCalendarHeatmapLevel, string> = {
  0: `${chartCalendarForcedSquareClasses} bg-muted-surface shadow-[inset_0_0_0_1px_var(--color-border)] forced-colors:bg-[Canvas]`,
  1: `${chartCalendarForcedSquareClasses} bg-[color-mix(in_oklab,var(--chart-calendar-color)_36%,var(--color-background-muted))] forced-colors:bg-[color-mix(in_srgb,CanvasText_25%,Canvas)]`,
  2: `${chartCalendarForcedSquareClasses} bg-[color-mix(in_oklab,var(--chart-calendar-color)_60%,var(--color-background-muted))] forced-colors:bg-[color-mix(in_srgb,CanvasText_50%,Canvas)]`,
  3: `${chartCalendarForcedSquareClasses} bg-[color-mix(in_oklab,var(--chart-calendar-color)_82%,var(--color-background-muted))] forced-colors:bg-[color-mix(in_srgb,CanvasText_75%,Canvas)]`,
  4: `${chartCalendarForcedSquareClasses} bg-[var(--chart-calendar-color)] forced-colors:bg-[CanvasText]`,
};

/** The picked week: a ring around its column, drawn over the cells and hidden from screen readers. */
export const chartCalendarWeekRingClasses = cn(
  "pointer-events-none absolute rounded-[3px] ring-2 ring-fg",
  "forced-colors:outline-2 forced-colors:outline-solid forced-colors:outline-[CanvasText]",
  "transition-[left] motion-reduce:transition-none",
  motionTransition("fast"),
);

export const chartCalendarLegendClasses = "flex flex-wrap items-center gap-2";

/** `legendStart`: from `md` the text leads and the legend ends the line (or goes under it); below, the text is under the legend. */
export const chartCalendarLegendRowClasses =
  "flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:justify-between";

export const chartCalendarLegendStartClasses = cn(typographyClass("caption"), "min-w-0 text-muted");

export const chartCalendarLegendLabelClasses = cn(typographyClass("caption"), "text-muted");

export const chartCalendarLegendScaleClasses = "flex items-center gap-[3px]";

export const chartCalendarLegendSwatchClasses = "block size-3 rounded-[2px]";

/**
 * Hover / keyboard-focus label — the chart tooltip's look on an opaque fill, one compact line (about 30px) so it
 * fits between a card subtitle and the squares; placed by `placeTip`, never over the squares.
 */
export const chartCalendarTooltipClasses = cn(
  "pointer-events-none absolute z-10 -translate-x-1/2 whitespace-nowrap",
  // The chart tooltip's shape, border and shadow, on the opaque popover surface: it sits over the
  // month labels, which must not show through it. The other chart tooltips stay translucent.
  "w-max rounded-lg border border-border/40 bg-popover px-2.5 py-0.5",
  "shadow-[var(--shadow-drop-sm),var(--shadow-inset-highlight)]",
);

export const chartCalendarTableVisibleClasses = cn(
  "w-full border-collapse text-start",
  typographyClass("caption"),
  "[&_td]:border-t [&_td]:border-border [&_td]:py-1.5 [&_th]:py-1.5 [&_th]:text-start [&_th]:font-medium [&_td:last-child]:text-end [&_th:last-child]:text-end [&_td:last-child]:tabular-nums",
);
