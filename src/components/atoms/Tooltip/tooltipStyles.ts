import { cn } from "../../../lib/cn";
import { floatingStillClasses } from "../../../lib/floatingStill";
import { motionTransition } from "../../../lib/motion";
import { typographyClass } from "../../../lib/typography";

export const tooltipPositionerClasses = cn(floatingStillClasses, "z-50 max-w-[min(16rem,calc(100vw-1rem))]");

/**
 * The label is the caption size on a 16px line (`caption-tight`, `--text-caption-leading` 1.3333), not the 20px
 * `caption` line: a label that wraps to two or three lines reads as one note, and one line keeps the pill 24px tall.
 */
export const tooltipPopupClasses = [
  typographyClass("caption-tight").replace("text-muted", "text-on-accent"),
  "pointer-events-none max-w-full rounded-md bg-accent px-2 py-1 text-balance shadow-sm",
  // Forced colours take the fill and the shadow: a Canvas box with a 1px line inside its edge, so its size stays.
  "forced-colors:bg-[Canvas] forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-[CanvasText]",
  "origin-[var(--transform-origin)] transition-[opacity,transform]",
  motionTransition("fast-min"),
  "data-starting-style:scale-95 data-starting-style:opacity-0",
  "data-ending-style:scale-95 data-ending-style:opacity-0",
  "data-instant:transition-none motion-reduce:transition-none",
].join(" ");

/**
 * The arrow sits on the edge that faces the trigger, half outside the popup. It is behind the popup
 * (`-z-10` inside the positioner's stacking context), so only the point outside shows and it never paints
 * over the label.
 */
export const tooltipArrowClasses = [
  floatingStillClasses,
  "-z-10 size-2 rotate-45 bg-accent",
  "data-[side=top]:-bottom-1 data-[side=bottom]:-top-1",
  "data-[side=left]:-right-1 data-[side=right]:-left-1",
  "data-[side=inline-start]:-end-1 data-[side=inline-end]:-start-1",
].join(" ");
