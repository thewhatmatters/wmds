import { useLayoutEffect, useRef, useState } from "react";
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
import { chartTooltipClampShift } from "./chartCartesianSeries";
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

/** Px between the mark and the panel: `translate-x-1` in the anchor classes. */
const markGapPx = 4;

export function ChartHoverTooltip({
  host,
  open,
  left,
  top,
  chartWidth,
  label,
  items,
}: ChartHoverTooltipProps) {
  const below = top < 56;
  const alignLeft = left > chartWidth - 176;
  const panelRef = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState(0);
  // Beside its mark, where it fits. Only a panel that the window would cut (the middle of a chart on a small phone) moves
  // into the chart, as the tooltip of a line does. The side is chosen before the panel's width is known, so it is measured.
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (panel == null || host == null) return;
    const width = panel.offsetWidth;
    const plot = host.getBoundingClientRect().left;
    const start = plot + left + (alignLeft ? -markGapPx - width : markGapPx);
    const room = document.documentElement.clientWidth;
    const cut = start < 0 || start + width > room;
    setShift(cut ? chartTooltipClampShift(start, width, Math.max(0, plot), Math.min(room, plot + chartWidth)) : 0);
  }, [alignLeft, chartWidth, host, items, label, left, open]);

  if (!open) return null;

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
      <div
        ref={panelRef}
        className={cn(placement, chartTooltipPortalClasses, chartTooltipPlacementWidthClasses)}
        style={shift !== 0 ? { transform: `translateX(${shift}px)` } : undefined}
      >
        <ChartTooltipContent label={label} items={items} />
      </div>
    </ChartTooltipPortal>
  );
}
