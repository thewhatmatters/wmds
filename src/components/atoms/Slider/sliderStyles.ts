import { cn } from "../../../lib/cn";
import { motionTransition } from "../../../lib/motion";

/**
 * Sizes are in px, not rem: a thin mark in a 44px touch height at any text size, so a bar that holds one keeps
 * room for its track at 200% text.
 */
export const sliderRootClasses = "relative block h-[44px] w-full min-w-0 text-fg";

/**
 * The press area: the whole 44px height. The 6px sides are half the thumb, so the thumb stops with its edge on the
 * end of the track, and a press reads the same places. CSS alone, so the server render is already in place.
 */
export const sliderControlClasses =
  "group/slider flex h-full w-full cursor-pointer touch-none select-none items-center px-[6px] data-disabled:cursor-not-allowed data-disabled:opacity-70";

/** The travel of the thumb's centre. */
export const sliderTravelClasses = "relative h-[4px] w-full";

/** The whole track, from end to end. */
export const sliderRailClasses =
  "absolute inset-y-0 -inset-x-[6px] rounded-full bg-[color-mix(in_srgb,var(--color-text-primary)_22%,transparent)] forced-colors:bg-[GrayText]";

/** The filled part: from the start of the track to the thumb's centre. */
export const sliderFillClasses = "absolute inset-y-0 -start-[6px] rounded-full bg-fg forced-colors:bg-[CanvasText]";

/** Its place is `inset-inline-start`; half its own width goes back in logical margin, so it is right in both directions. */
export const sliderThumbClasses = cn(
  "-ms-[6px] size-[12px] rounded-full bg-fg transition-shadow forced-colors:bg-[CanvasText]",
  motionTransition("fast"),
  "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-focus-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-surface",
  "forced-colors:has-[:focus-visible]:[outline:2px_solid_CanvasText] forced-colors:has-[:focus-visible]:[outline-offset:2px]",
);

/** A track with nothing on it yet, 44px high like the slider that takes its place. */
export const sliderEmptyClasses = "relative flex h-[44px] w-full min-w-0 items-center px-[6px]";
