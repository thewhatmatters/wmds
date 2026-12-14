import { cn } from "../../../lib/cn";
import { motionTransition } from "../../../lib/motion";

export const stickyHeaderStates = ["expanded", "collapsed"] as const;
export type StickyHeaderState = (typeof stickyHeaderStates)[number];

export const stickyHeaderSurfaces = ["surface", "body"] as const;
export type StickyHeaderSurface = (typeof stickyHeaderSurfaces)[number];

/** Default height of the collapsed row, in px. */
export const stickyHeaderDefaultCollapsedHeight = 60;

/**
 * The header is one box whose height never changes: it scrolls with the page until only its last
 * `collapsedHeight` px are in view, then sticks there (a negative sticky `top`). Content below never moves.
 */
export const stickyHeaderRootClasses = "z-20 w-full";

export const stickyHeaderSurfaceClasses: Record<StickyHeaderSurface, string> = {
  surface: "bg-surface",
  body: "bg-body",
};

/** Zero-height wrapper for the scroll sentinel — takes no room in the header. */
export const stickyHeaderSentinelClasses = "pointer-events-none absolute inset-x-0 top-0 h-0";

export const stickyHeaderSentinelMarkClasses = "absolute inset-x-0 h-px";

/** Both parts crossfade on the fast tier; reduced motion swaps them at once. */
export const stickyHeaderPartTransitionClasses = cn(
  "transition-opacity motion-reduce:transition-none",
  motionTransition("fast"),
);

/** The hidden part: transparent and out of reach (it is also `inert`). */
export const stickyHeaderHiddenPartClasses = "pointer-events-none opacity-0";

/** The collapsed row over the header's bottom edge, with a hairline under it. */
export const stickyHeaderCollapsedOverlayClasses =
  "absolute inset-x-0 bottom-0 box-border flex items-center border-b border-border";

/** The collapsed row on its own (no expanded part, or a collapsed `state` with the page at the top). */
export const stickyHeaderCollapsedInFlowClasses =
  "relative box-border flex items-center border-b border-border";
