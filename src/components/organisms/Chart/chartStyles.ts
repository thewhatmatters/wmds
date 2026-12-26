import { typographyClass } from "../../../lib/typography";
import { cn } from "../../../lib/cn";
import { motionTransition } from "../../../lib/motion";

/** Responsive plot region — axis-agnostic; marks fill the frame. */
export const chartFrameClasses = "relative w-full forced-chart";

/** Segmented bar — fixed tick height; width comes from layout. */
export const chartSegmentBarHostClasses =
  "relative block w-full min-w-0 [height:var(--chart-segment-height,2rem)] forced-chart";

/** CSS ticks drawn before the host has a width (SSR and the first paint). */
export const chartSegmentBarFallbackClasses = "flex h-full w-full items-stretch gap-px";

export const chartSegmentBarFallbackTickClasses =
  "min-w-0 flex-1 rounded-[2px] forced-chart-swatch forced-colors:opacity-100!";

/** The `velocity` fade: none in forced colours, where its end would be close to the track. */
export const chartSegmentBarFadeStopClasses =
  "forced-colors:[stop-color:CanvasText] forced-colors:[stop-opacity:1]";

/** Segmented ring — fixed box, ticks in a 100×100 viewBox. sm 96 / md 160 / lg 192. */
export const chartSegmentedRingFrameClasses = "relative inline-flex shrink-0 flex-col items-center forced-chart";

export const chartSegmentedRingSizeClasses = {
  sm: "size-24",
  md: "size-40",
  lg: "size-48",
  /** Fills the container's width, square; the centre type reads the ring's width (container query units). */
  fluid: "aspect-square w-full @container",
} as const;

export const chartSegmentedRingCenterClasses =
  "pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-[16%] text-center";

export const chartSegmentedRingValueClasses = {
  sm: `${typographyClass("subheading")} tabular-nums`,
  md: `${typographyClass("section-heading")} tabular-nums`,
  lg: "type-display-3 tabular-nums tracking-tight text-fg",
  /** The display face and knobs, sized to the ring (18% of its width) instead of the viewport. */
  fluid: "type-display-hero !text-[length:18cqi] !leading-none tabular-nums text-fg",
} as const;

export const chartSegmentedRingLabelClasses = typographyClass("caption");

/** Muted on purpose — `typographyClass("ui-label")` includes `text-fg`, which would win. */
export const chartSegmentedRingUnavailableLabelClasses = "type-label text-muted";

export const chartSegmentedRingUnavailableReasonClasses = typographyClass("caption");

export const chartSegmentedRingOverflowClasses = "type-caption text-destructive";

/** Ranked percentage breakdown — audience fit, locations, and demographics. */
export const chartRankedBarListClasses = "flex w-full min-w-0 flex-col gap-3";

export const chartRankedBarRowClasses = "flex min-w-0 flex-col gap-1.5";

export const chartRankedBarHeaderClasses =
  "flex min-w-0 items-baseline justify-between gap-3";

/** The label wraps between words (a long place name at 200% text) rather than being cut with an ellipsis. */
export const chartRankedBarLabelClasses = `${typographyClass("caption")} min-w-0 [overflow-wrap:break-word] text-fg`;

export const chartRankedBarValueClasses =
  "shrink-0 font-mono text-xs tabular-nums leading-none text-muted";

export const chartRankedBarTrackClasses =
  "h-1.5 w-full overflow-hidden rounded-full bg-border forced-track";

export const chartRankedBarFillClasses =
  "block h-full w-[var(--chart-ranked-bar-width)] origin-left rounded-full bg-primary forced-mark";

/** Experimental non-Cartesian chart patterns. */
export const chartExplorationRootClasses =
  "flex h-full w-full min-w-0 flex-col gap-3 forced-chart";
export const chartExplorationPlotHostClasses =
  "relative min-h-0 w-full min-w-0 flex-auto";
export const chartExplorationSvgClasses =
  "block h-full w-full overflow-visible select-none";
export const chartUnitGridCellClasses =
  `transition-[fill-opacity] motion-reduce:transition-none ${motionTransition("fast")}`;
export const chartExplorationSummaryClasses = "sr-only";
export const chartExplorationEmptyClasses =
  `${typographyClass("body")} flex min-h-40 items-center justify-center rounded-lg border border-dashed border-border px-4 text-center text-muted`;
export const chartExplorationLegendClasses =
  "flex flex-wrap items-center gap-x-4 gap-y-2";
export const chartExplorationLegendItemClasses =
  "flex items-center gap-2";
export const chartExplorationLegendSwatchClasses =
  "size-2 shrink-0 rounded-sm forced-chart-swatch";
export const chartExplorationLegendLabelClasses =
  `${typographyClass("caption")} text-muted`;
export const chartHeatmapLegendScaleClasses =
  "flex items-center gap-1";
export const chartHeatmapLegendSwatchClasses =
  "size-3 rounded-[2px] bg-primary forced-chart-swatch";

/** Occupancy-style KPI row — hero value + inline mono trend (no Badge). */
export const chartKpiHeroRowClasses = "flex flex-wrap items-baseline gap-x-3 gap-y-1";

export const chartKpiHeroValueClasses = `${typographyClass("display")} tabular-nums tracking-tight text-fg`;

export const chartKpiTrendRowClasses = "flex flex-wrap items-baseline gap-x-2 gap-y-0.5";

/** Apply `text-success` or `text-destructive` for direction. */
export const chartKpiTrendValueClasses = "font-mono text-sm tabular-nums leading-none";

export const chartKpiTrendLabelClasses = `${typographyClass("overline")} text-muted`;

/** Centered retrieving state — spinner + caption; pair with Chart.Cartesian when data is in flight. */
export const chartLoadingPanelClasses =
  "flex w-full min-w-0 flex-col items-center justify-center gap-2 text-muted";

export const chartLoadingLabelClasses = typographyClass("caption");

/** Shifts **Chart.Tooltip.Content** relative to the crosshair anchor (visx portal `left`/`top`). */
export const chartTooltipAnchorAboveRightClasses = "-translate-y-[calc(100%+4px)] translate-x-1";

export const chartTooltipAnchorAboveLeftClasses =
  "-translate-x-[calc(100%+4px)] -translate-y-[calc(100%+4px)]";

export const chartTooltipAnchorBelowRightClasses = "translate-x-1 translate-y-1";

export const chartTooltipAnchorBelowLeftClasses =
  "-translate-x-[calc(100%+4px)] translate-y-1";

/** @deprecated Use chartTooltipAnchorAboveRightClasses */
export const chartTooltipAnchorAboveClasses = chartTooltipAnchorAboveRightClasses;

/** @deprecated Use chartTooltipAnchorBelowRightClasses */
export const chartTooltipAnchorBelowClasses = chartTooltipAnchorBelowRightClasses;

/**
 * The portal anchor and all in it move at once: the anchor's place, the panel's side and its shift are measured right
 * after they are set. With no transition of their own they would still get one under reduced motion, where the page's CSS
 * gives every element a 0.01ms transition of every property: each box would be measured, and drawn, where it was before.
 */
export const chartTooltipStillClasses = "transition-none [&_*]:transition-none";

/** Portal wrapper — must not capture pointer events or the SVG hit rect flickers hide/show. */
export const chartTooltipPortalClasses = "pointer-events-none";

/**
 * The portal anchor's place and layer: `z-50`, the layer of **Tooltip** and **Popover**. On the page it scrolls with
 * the page; in an overlay it is fixed, as the overlay is.
 */
export const chartTooltipLayerClasses = { page: "absolute z-50", overlay: "fixed z-50" } as const;

/** The Cartesian tooltip's portal anchor — zero width, so only the translated panel takes room on the page. */
export const chartTooltipAnchorClasses = "w-0";

/** Floating tooltip panel — solid, on the popover token (ADR-0015). */
export const chartTooltipPanelClasses = cn(
  "pointer-events-none w-max min-w-[8rem] rounded-lg px-2.5 py-2",
  "border border-border/40",
  "bg-popover",
  "shadow-[var(--shadow-drop-sm),var(--shadow-inset-highlight)]",
  "forced-chart forced-colors:bg-[Canvas]",
);

export const chartTooltipLabelClasses = `${typographyClass("caption")} mb-1 font-medium text-fg`;

export const chartTooltipListClasses = "flex w-full min-w-0 flex-col gap-0";

export const chartTooltipRowClasses = "flex w-full min-w-0 items-center gap-1.5";

export const chartTooltipRowBodyClasses =
  "flex min-w-0 flex-1 items-baseline justify-between gap-2";

export const chartTooltipIndicatorDotClasses = "size-2 shrink-0 rounded-full forced-chart-swatch forced-chart-series";

export const chartTooltipIndicatorLineClasses = "h-3 w-0.5 shrink-0 rounded-full forced-chart-swatch forced-chart-series";

/** A bar series' key — a square, the shape it draws. */
export const chartTooltipIndicatorSquareClasses = "size-2 shrink-0 forced-chart-swatch forced-chart-series";

/**
 * Reference series key box (**ChartReferenceDash**) — an 11 × 4px SVG holding the plotted dash
 * (`chartReferenceDashArray` "4 3") at the line's 1.5px weight; the even box height keeps it centred on whole pixels.
 */
export const chartTooltipReferenceIndicatorClasses = "block h-1 w-[11px] shrink-0";

/** A reference series drawn as ticks (`mark: "tick"`) — a 12 × 2px rounded line, the tick it draws. */
export const chartTooltipIndicatorTickClasses = "h-0.5 w-3 shrink-0 rounded-full forced-chart-swatch";

/** Indicator column when a tooltip lists a tick row — 12px, the tick's width. */
export const chartTooltipIndicatorSlotTickClasses = "flex w-3 shrink-0 items-center";

/** Indicator column when a tooltip lists a reference row — dots and the dash start at one x, labels line up. */
export const chartTooltipIndicatorSlotClasses = "flex w-[11px] shrink-0 items-center";

/** Stacked rows (date under the label) — the row tops align and the mark sits on the label's 20px line. */
export const chartTooltipRowStackedClasses = "items-start";

export const chartTooltipIndicatorSlotStackedClasses = "h-5";

export const chartTooltipIndicatorDashedClasses =
  "h-3 w-0 shrink-0 border-l-2 border-dashed bg-transparent forced-chart-swatch";

export const chartTooltipNameClasses = `${typographyClass("caption")} min-w-0 text-muted whitespace-nowrap`;

/** A row's value — the sans face with tabular figures, like the axis labels (a mono comma reads wide beside them). */
export const chartTooltipValueClasses =
  "shrink-0 text-right font-sans text-xs tabular-nums leading-none text-fg whitespace-nowrap";

/** A series' own date after its name (`dateKey`) — inherits the name's caption step and muted colour. */
export const chartTooltipDetailClasses = "tabular-nums";

/** Name cell when a row's date does not fit beside its label — the date drops to its own line. */
export const chartTooltipNameStackedClasses = "flex flex-col";

/** Extra tooltip lines (`tooltipLines`) — the caption step in the muted colour; long text wraps at the panel width. */
export const chartTooltipLinesClasses = `${typographyClass("caption")} flex min-w-0 flex-col text-muted`;

/** Lines above the rows (under the header) and below them. */
export const chartTooltipLinesStartClasses = "mb-1";

export const chartTooltipLinesEndClasses = "mt-1";

/** A missing value's `missingLabel` ("Not reported yet") — text, not a figure. */
export const chartTooltipMissingValueClasses = `${typographyClass("caption")} shrink-0 text-right text-muted whitespace-nowrap`;

/**
 * Cartesian host — ParentSize needs explicit height (not min-height alone). `touch-action` sits here because browsers
 * ignore it on SVG shapes: a vertical swipe over the chart still scrolls the page and pinch still zooms, while a
 * sideways drag stays with the plot and moves the tooltip.
 *
 * `isolate`: the plot's own layers (pins, no-data pills, the callout) are ordered inside the chart. Without it their
 * z-index counts on the page, over the tooltip, which is at the end of `body` with none.
 */
export const chartCartesianHostClasses = "relative isolate w-full min-w-0 [touch-action:pan-y_pinch-zoom] forced-chart";

/** HTML overlay for centered no-data pills — hatch lives in the SVG. */
export const chartCartesianNoDataOverlayClasses =
  "pointer-events-none absolute inset-0 z-[1]";

export const chartCartesianNoDataPillSlotClasses =
  "pointer-events-none absolute flex items-center justify-center";

/**
 * `transition-none`, on all of it: the date labels move at once, so the plot, its bars and the numbers must too. With no
 * transition of their own they would still get one under reduced motion, where the page's CSS gives every element a 0.01ms
 * transition of every property, and the labels would be drawn beside where they belong until it ends.
 */
export const chartCartesianSvgClasses =
  "block max-w-full overflow-visible select-none transition-none [&_*]:transition-none";

/** SVG axis tick labels — caption scale + tabular figures (Lieflat hairline / F3). */
export const chartCartesianAxisTickLabelClasses = `${typographyClass("caption")} tabular-nums`;

/** `tickFont="mono"` — axis tick labels in the mono face at 11px ("6K", "Aug 5"), tabular, in the same muted ink. */
export const chartCartesianAxisTickLabelMonoClasses = "font-mono tabular-nums";

/** Vertical crosshair at hovered x — SVG line in Cartesian plots. */
export const chartTooltipCrosshairLineClasses = "pointer-events-none stroke-border [stroke-width:1px]";

/** Vertical crosshair — static wireframe div overlay. */
export const chartTooltipCrosshairClasses = "pointer-events-none absolute top-0 w-px bg-border";

/** Active point on series at crosshair — Cartesian tooltip only. It opens under the pointer, so it passes it on. */
export const chartTooltipActiveDotClasses = "pointer-events-none stroke-background [stroke-width:2px]";

/** Static plot wireframe for reference stories — dot grid + min height. */
export const chartCartesianWireframeClasses =
  "relative min-h-[200px] w-full overflow-hidden rounded-lg border border-border bg-body";

export const chartCartesianWireframePlotClasses = "absolute inset-0 bg-[length:14px_14px] bg-body";

/** Legend row below Cartesian plot — Card.Body typical placement. */
export const chartLegendClasses = "flex flex-wrap items-center gap-x-4 gap-y-2 forced-chart";

export const chartLegendItemClasses = "flex items-center gap-2";

export const chartLegendSwatchClasses = "size-2 shrink-0 rounded-full forced-chart-swatch forced-chart-series";

/** A bar series' legend key — a square, the shape it draws. The pins' key is a dot in forced colours (`pinsKey`). */
export const chartLegendSwatchSquareClasses =
  "size-2 shrink-0 forced-chart-swatch forced-chart-series forced-colors:data-[forced-series=pins]:rounded-full";

/** Reference series drawn as ticks — the legend key is the tick (12 × 2px, round ends). */
export const chartLegendSwatchTickClasses = chartTooltipIndicatorTickClasses;

/** Reference series legend mark — a short dashed line, the dash the chart draws. */
export const chartLegendReferenceSwatchClasses = chartTooltipReferenceIndicatorClasses;

export const chartLegendLabelClasses = `${typographyClass("caption")} text-muted`;

/** Tabular legend — swatch, label, mono value, percent, delta. One row per series. */
export const chartLegendTabularClasses = "flex w-full min-w-0 flex-col gap-2 forced-chart";

export const chartLegendTabularItemClasses =
  "grid grid-cols-[auto_minmax(0,1fr)_auto_auto_auto] items-baseline gap-x-3";

export const chartLegendTabularLabelClasses = `${typographyClass("caption")} min-w-0 truncate text-fg`;

export const chartLegendTabularValueClasses =
  "text-right font-mono text-xs tabular-nums leading-none text-fg";

export const chartLegendTabularPercentClasses =
  "text-right font-mono text-xs tabular-nums leading-none text-muted";

export const chartLegendTabularDeltaClasses = {
  up: "text-right font-mono text-xs tabular-nums leading-none text-success",
  down: "text-right font-mono text-xs tabular-nums leading-none text-destructive",
  flat: "text-right font-mono text-xs tabular-nums leading-none text-muted",
} as const;

/** @deprecated Use chartTooltipPanelClasses — ADR-0015 rename. */
export const chartPeriodTooltipClasses = chartTooltipPanelClasses;

/** @deprecated Use chartTooltipLabelClasses. */
export const chartPeriodTooltipTitleClasses = chartTooltipLabelClasses;

/** @deprecated Use chartTooltipListClasses. */
export const chartPeriodTooltipListClasses = chartTooltipListClasses;

/** @deprecated Use chartTooltipRowBodyClasses. */
export const chartPeriodTooltipRowClasses = chartTooltipRowBodyClasses;

/** @deprecated Use chartTooltipNameClasses. */
export const chartPeriodTooltipPointLabelClasses = chartTooltipNameClasses;

/** @deprecated Use chartTooltipValueClasses. */
export const chartPeriodTooltipPointValueClasses = chartTooltipValueClasses;

export function chartTooltipIndicatorClasses(
  indicator: "dot" | "line" | "dashed" | "square" | "tick",
  className?: string,
): string {
  return cn(
    indicator === "tick" && chartTooltipIndicatorTickClasses,
    indicator === "dot" && chartTooltipIndicatorDotClasses,
    indicator === "square" && chartTooltipIndicatorSquareClasses,
    indicator === "line" && chartTooltipIndicatorLineClasses,
    indicator === "dashed" && chartTooltipIndicatorDashedClasses,
    className,
  );
}

/**
 * A bar chart's keyboard slot — one per point over the plot, transparent; the focus ring outlines the day's column
 * while it holds keyboard focus.
 */
export const chartCartesianBarSlotClasses =
  "stroke-transparent outline-none focus-visible:stroke-(--color-focus-ring)";

/** The placed panel inside the zero-width anchor keeps its own width, so its percentage translates still flip it. */
export const chartTooltipPlacementWidthClasses = "w-max";

/** HTML layer over a bar chart for its pins — decorative, never in the way of the pointer. */
export const chartCartesianPinsOverlayClasses = "pointer-events-none absolute inset-0 z-[1]";

/**
 * A picture pin — 28px with a 2px ring in the plot's surface colour, 7px corners and a soft shadow
 * (`--shadow-chart-pin`), so it reads over the grid and a neighbour bar.
 */
export const chartCartesianPinPictureClasses = "absolute flex size-7 rounded-[7px] bg-surface p-0.5 shadow-chart-pin";

export const chartCartesianPinImageClasses = "size-full rounded-[5px] object-cover";

/** A pin whose picture is missing or failed — the post type's glyph on a grey square. */
export const chartCartesianPinFallbackClasses =
  "flex size-full items-center justify-center rounded-[5px] bg-muted-surface text-muted [&_svg]:size-3.5";

/** A pin on a narrow slot — a 6px dot in the secondary ink. */
export const chartCartesianPinDotClasses = "absolute size-1.5 rounded-full bg-muted forced-mark";

/** A picture pin's count badge, over its top-end corner. */
export const chartCartesianPinBadgeClasses = "absolute -top-1.5 -end-1.5 flex";

/** The callout — a tooltip panel held open beside the standout bar. Decorative: the pointer passes through it. */
export const chartCartesianCalloutClasses = "pointer-events-none absolute z-[2]";

/**
 * `calloutTone="inverse"` on the callout's positioned box — captures the ink and the surface before the panel inside
 * remaps the text roles, so the panel can fill with the ink and its content reads `text-fg` / `text-muted` on it.
 */
export const chartCartesianCalloutInverseClasses = cn(
  "[--chart-callout-ink:var(--color-text-primary)] [--chart-callout-on-ink:var(--color-background-surface)]",
  // Forced colours put a Canvas box behind every word, so an ink panel can't hold text: there it is the normal callout.
  "forced-colors:[--chart-callout-ink:Canvas] forced-colors:[--chart-callout-on-ink:CanvasText]",
);

/**
 * The inverse callout panel — ink fill, 12px corners, a soft shadow (`--shadow-chart-callout`). Inside, `text-fg`
 * is the surface colour and `text-muted` the surface at 80%, so the app's content needs no colours of its own.
 */
export const chartCartesianCalloutInversePanelClasses = cn(
  "pointer-events-none w-max rounded-xl py-2 ps-2 pe-3.5 shadow-chart-callout",
  "forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-[CanvasText]",
  "bg-(--chart-callout-ink) text-(--chart-callout-on-ink)",
  "[--color-text-primary:var(--chart-callout-on-ink)]",
  "[--color-text-secondary:color-mix(in_srgb,var(--chart-callout-on-ink)_80%,transparent)]",
);

/** Forced colours only: a third or later line's key is its dash (**ChartForcedDash**), and its dot steps aside. */
export const chartForcedDashKeyClasses = "h-1 w-6 shrink-0 not-forced-colors:hidden forced-chart-series";

export const chartForcedDashKeyLineClasses = "forced-chart-line forced-chart-dash";

export const chartForcedDashHiddenClasses = "forced-colors:hidden";

/** A tabular legend with such a key: the column is as wide as the dash in every row, there only. */
export const chartForcedDashTabularItemClasses = "forced-colors:grid-cols-[1.5rem_minmax(0,1fr)_auto_auto_auto]";

/** A tooltip that lists such a line: every mark in a column as wide as the dash, there only. */
export const chartForcedDashSlotClasses =
  "contents forced-colors:flex forced-colors:w-6 forced-colors:shrink-0 forced-colors:items-center";

/** A third part of a unit grid and its key, in forced colours: hollow, since a square has no dash. */
export const chartForcedHollowClasses =
  "forced-colors:fill-[Canvas]! forced-colors:stroke-[CanvasText]! forced-colors:bg-[Canvas]! forced-colors:shadow-[inset_0_0_0_1px_CanvasText]";

/** A series' line, dashed line and fill: they take their ink and dash from the theme in forced colours, nothing else. */
export const chartCartesianLineClasses = "forced-chart-series forced-chart-line";

export const chartCartesianDashedLineClasses = `${chartCartesianLineClasses} forced-chart-dash`;

export const chartForcedSeriesFillClasses = "forced-chart-series forced-chart-fill";

export const chartForcedSeriesStopsClasses = "forced-chart-series forced-chart-stops";
