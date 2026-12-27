import { cn } from "../../../lib/cn";
import { floatingStillClasses } from "../../../lib/floatingStill";
import { motionTransition } from "../../../lib/motion";
import { typographyClass } from "../../../lib/typography";

export const popoverSides = ["top", "bottom", "left", "right", "inline-start", "inline-end"] as const;
export type PopoverSide = (typeof popoverSides)[number];

export const popoverAlignments = ["start", "center", "end"] as const;
export type PopoverAlignment = (typeof popoverAlignments)[number];

export const popoverSizes = ["sm", "md", "lg"] as const;
export type PopoverSize = (typeof popoverSizes)[number];

/** `popover` everywhere, or a bottom **Sheet** below `sm` (640px). */
export const popoverPhoneModes = ["popover", "sheet"] as const;
export type PopoverPhoneMode = (typeof popoverPhoneModes)[number];

/** Below `sm` — the width the `phone="sheet"` mode switches at. */
export const popoverSheetQuery = "(max-width: 639.98px)";

/** `pointer-events-auto`: inside a Dialog's layer (which takes no presses itself) the panel still does. */
export const popoverPositionerClasses = cn(floatingStillClasses, "pointer-events-auto z-50");

/** Widths — never wider than the viewport less 16px each side. */
export const popoverSizeClasses: Record<PopoverSize, string> = {
  sm: "w-[min(18rem,calc(100vw-2rem))]",
  md: "w-[min(22rem,calc(100vw-2rem))]",
  lg: "w-[min(28rem,calc(100vw-2rem))]",
};

/**
 * The floating surface at the card radius: a 1px `border` edge, so it holds over white cards, and the floating
 * shadow (`--shadow-floating`); fades and scales from the trigger.
 */
export const popoverPopupClasses = cn(
  "flex max-h-[var(--available-height)] flex-col overflow-hidden rounded-[var(--radius-surface)] border border-border bg-surface text-fg shadow-floating outline-none",
  "origin-[var(--transform-origin)] transition-[opacity,transform]",
  motionTransition("fast"),
  "data-starting-style:scale-95 data-starting-style:opacity-0",
  "data-ending-style:scale-95 data-ending-style:opacity-0",
  "data-instant:transition-none motion-reduce:transition-none",
);

/**
 * Header row: the Card header's 16px inset, 12px above the title. A word longer than the title's line (200% text in
 * a small popover) breaks there instead of running under the close (`overflow-wrap` is inherited by the title).
 */
export const popoverHeaderClasses = "pt-3 [overflow-wrap:break-word]";

/**
 * Body under the header — the Card header's 16px inset; scrolls when taller than the space left. It takes the focus
 * only then, and only with no control in it (`usePopoverBodyStop`): an inset ring in
 * the panel's corners, so its edge doesn't clip it.
 */
export const popoverBodyClasses = cn(
  typographyClass("body"),
  "min-h-0 overflow-y-auto px-4 pb-4",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring",
);

/** Body under the header row. */
export const popoverBodyUnderHeaderClasses = "rounded-b-[calc(var(--radius-surface)-1px)] pt-3";

/** Body when there's no header row: the same inset on every side. */
export const popoverBodyHeaderlessClasses = "rounded-[calc(var(--radius-surface)-1px)] pt-4";
