import type { ChartTooltipItem } from "../../../lib/chartTheme";
import { cn } from "../../../lib/cn";
import {
  chartTooltipAnchorAboveLeftClasses,
  chartTooltipAnchorAboveRightClasses,
  chartTooltipAnchorBelowLeftClasses,
  chartTooltipAnchorBelowRightClasses,
  chartTooltipPortalClasses,
} from "./chartStyles";
import { ChartTooltipContent } from "./ChartTooltipContent";
import { ChartTooltipPortal } from "./ChartTooltipPortal";

export interface ChartHoverTooltipProps {
  /** The chart's plot host. */
  host: HTMLElement | null;
  open: boolean;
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
    <ChartTooltipPortal host={host} left={left} top={top}>
      <div className={cn(placement, chartTooltipPortalClasses)}>
        <ChartTooltipContent label={label} items={items} />
      </div>
    </ChartTooltipPortal>
  );
}
