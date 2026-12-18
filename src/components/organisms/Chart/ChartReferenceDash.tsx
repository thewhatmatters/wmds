import { chartReferenceDashArray } from "../../../lib/chartTheme";
import { chartTooltipReferenceIndicatorClasses } from "./chartStyles";

/**
 * The reference series' key — the dash the chart draws (`chartReferenceDashArray`, the line's 1.5px weight), in
 * `color`. One SVG for the legend and the tooltip; `crispEdges` lands it on whole device pixels wherever it sits, so it
 * draws at the same weight in both (a fractional position blurred the tooltip's copy into a heavier smear).
 */
export function ChartReferenceDash({ color, ...props }: { color: string; "data-series-variant"?: "reference" }) {
  return (
    <svg
      {...props}
      className={chartTooltipReferenceIndicatorClasses}
      viewBox="0 0 11 4"
      width={11}
      height={4}
      style={{ color }}
      aria-hidden
      focusable="false"
    >
      <line
        x1={0}
        x2={11}
        y1={2}
        y2={2}
        stroke="currentColor"
        strokeWidth={1.5}
        strokeDasharray={chartReferenceDashArray}
        shapeRendering="crispEdges"
      />
    </svg>
  );
}
