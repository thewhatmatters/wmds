import { useLayoutEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "../../../lib/cn";
import { useFloatingLayer } from "../../../lib/floatingLayer";
import { chartTooltipLayerClasses, chartTooltipPortalClasses, chartTooltipStillClasses } from "./chartStyles";

export interface ChartTooltipPortalProps {
  /** The chart's plot host: `left` and `top` are px from its top-left corner. */
  host: HTMLElement | null;
  left: number;
  top: number;
  className?: string;
  children: ReactNode;
}

/**
 * Puts a chart's tooltip where **Tooltip**, **Popover** and **HoverCard** go (`useFloatingLayer`): into the open
 * overlay the chart is in, so it is above that overlay and in its theme, else into `document.body`. Outside the
 * chart's own box, so no scroll area cuts it.
 *
 * The anchor follows its point on the plot each frame while the tooltip is open: a scroll moves the plot, and so does
 * an overlay that is still opening. It moves by the distance it is off, so it needs no page or overlay offsets.
 */
export function ChartTooltipPortal({ host, left, top, className, children }: ChartTooltipPortalProps) {
  const layer = useFloatingLayer();
  const anchorRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    if (anchor == null || host == null) return;
    let frame = 0;
    const place = () => {
      const plot = host.getBoundingClientRect();
      const now = anchor.getBoundingClientRect();
      const x = plot.left + left - now.left;
      const y = plot.top + top - now.top;
      if (Math.abs(x) > 0.1) anchor.style.left = `${parseFloat(anchor.style.left) + x}px`;
      if (Math.abs(y) > 0.1) anchor.style.top = `${parseFloat(anchor.style.top) + y}px`;
    };
    const follow = () => {
      place();
      frame = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [host, layer, left, top]);

  if (host == null) return null;

  return createPortal(
    <div
      ref={anchorRef}
      className={cn(
        "visx-tooltip",
        chartTooltipPortalClasses,
        chartTooltipStillClasses,
        chartTooltipLayerClasses[layer != null ? "overlay" : "page"],
        className,
      )}
      style={anchorStart}
    >
      {children}
    </div>,
    layer ?? document.body,
  );
}

/** Constant, so a render never undoes the place the effect gave the anchor. */
const anchorStart = { left: 0, top: 0 };
