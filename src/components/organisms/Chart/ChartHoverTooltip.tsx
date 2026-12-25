import type { ChartTooltipItem } from "../../../lib/chartTheme";
import { cn } from "../../../lib/cn";
import {
  chartTooltipAnchorAboveLeftClasses,
  chartTooltipAnchorAboveRightClasses,
  chartTooltipAnchorBelowLeftClasses,
  chartTooltipAnchorBelowRightClasses,
  chartTooltipAnchorClasses,
  chartTooltipPlacementWidthClasses,
  chartTooltipPortalClasses,
} from "./chartStyles";
import { ChartTooltipContent } from "./ChartTooltipContent";
import { ChartTooltipPortal } from "./ChartTooltipPortal";

export interface ChartHoverTooltipProps {
  /** The chart's plot host. */
  host: HTMLElement | null;
  open: boolean;
  /** The mark's place, worked out on every render: the tooltip stays at its mark when the plot changes size. */
  left: number;
  top: number;
  chartWidth: number;
  label: string;
  items: ChartTooltipItem[];
}

export function ChartHoverTooltip({
  host,
  open,
  left,
  top,
  chartWidth,
  label,
  items,
}: ChartHoverTooltipProps) {
  if (!open) return null;

  const below = top < 56;
  const alignLeft = left > chartWidth - 176;
  const placement = below
    ? alignLeft
      ? chartTooltipAnchorBelowLeftClasses
      : chartTooltipAnchorBelowRightClasses
    : alignLeft
      ? chartTooltipAnchorAboveLeftClasses
      : chartTooltipAnchorAboveRightClasses;

  return (
    // Zero-width anchor, as in Chart.Cartesian: the box the panel is moved from must not widen the page.
    <ChartTooltipPortal host={host} left={left} top={top} className={chartTooltipAnchorClasses}>
      <div className={cn(placement, chartTooltipPortalClasses, chartTooltipPlacementWidthClasses)}>
        <ChartTooltipContent label={label} items={items} />
      </div>
    </ChartTooltipPortal>
  );
}
