import { clusterHeightClasses } from "../../../lib/clusterScale";
import { cn } from "../../../lib/cn";
import { motionTransition } from "../../../lib/motion";
import { typographyClass } from "../../../lib/typography";

export const tabSizes = ["sm", "md", "lg"] as const;
export type TabSize = (typeof tabSizes)[number];

/** Flex row: the tablist, then More beside it (More is not a tab, so it sits outside the tablist). */
export const tabRootClasses = "relative flex min-w-0 items-stretch";

/** Label row. Overflow is resolved into More rather than horizontal scrolling. */
export const tabListClasses = cn(
  "relative inline-flex max-w-full items-stretch",
  motionTransition("fast"),
);

/**
 * On a touch screen an invisible layer above and below brings `sm` (28px) and `md` (36px) tabs, and More,
 * to a 44px tap area without changing their height or width; `lg` is 44px already.
 */
export const tabItemSizeClasses: Record<TabSize, string> = {
  sm: cn(
    clusterHeightClasses.sm,
    "px-2.5 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-2 pointer-coarse:after:content-['']",
  ),
  md: cn(
    clusterHeightClasses.md,
    "px-3 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1 pointer-coarse:after:content-['']",
  ),
  lg: cn(clusterHeightClasses.lg, "px-4"),
};

export const tabItemClasses = cn(
  "relative z-10 inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-control)]",
  typographyClass("ui-label"),
  "font-normal text-muted transition-colors hover:bg-ghost-hover hover:text-fg",
  motionTransition("fast"),
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-inset",
  "disabled:pointer-events-none disabled:opacity-50",
);

export const tabItemSelectedClasses = "font-medium text-fg";

/** Shared active rule — Motion moves one underline beneath the selected label. */
export const tabIndicatorClasses =
  "pointer-events-none absolute inset-x-3 bottom-[-2px] h-0.5 rounded-full bg-fg";

export const tabItemContentClasses = "relative z-10";

export const tabCountClasses =
  "font-mono text-[10.5px] leading-none tabular-nums text-muted";

/** `end` slot — a small Badge or icon beside the label, never shrinking. */
export const tabEndClasses = "inline-flex shrink-0 items-center [&_svg]:size-3.5";

/** The comma before spoken `end` content: inline, zero size — read, never seen, and never spaced. */
export const tabEndSeparatorClasses = "text-[0px] leading-none";

export const tabMoreIconClasses = "size-3.5 shrink-0 stroke-current";

/**
 * Holds the measuring rail in a zero-size clipped box: the rail is as wide as every tab side by
 * side, and unclipped it would widen the page on a narrow screen.
 */
export const tabMeasureClipClasses =
  "pointer-events-none invisible absolute left-0 top-0 -z-10 size-0 overflow-hidden";

/** Invisible exact-size specimens used by ResizeObserver overflow calculation. */
export const tabMeasureRailClasses = "flex w-max";
