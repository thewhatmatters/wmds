import { clusterHeightClasses } from "../../../lib/clusterScale";
import { cn } from "../../../lib/cn";
import { motionTransition } from "../../../lib/motion";
import { typographyClass } from "../../../lib/typography";

export const tabSizes = ["sm", "md", "lg"] as const;
export type TabSize = (typeof tabSizes)[number];

/** Flex row: the tablist, then More beside it (More is not a tab, so it sits outside the tablist). */
/**
 * `transition-none`, here and on the measuring rail: the row's width is pinned and read in the same step, and the
 * rail is read as soon as the text changes size. Without a property of their own they would ease under reduced motion
 * in an app whose CSS gives every element a 0.01ms transition of every property, and be measured at the old size.
 * Neither has a transition people see.
 */
export const tabRootClasses = "relative flex min-w-0 items-stretch transition-none";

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

/** What every tab shares, in either variant. */
export const tabItemBaseClasses = cn(
  "relative z-10 inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5",
  typographyClass("ui-label"),
  "font-normal text-muted transition-colors hover:text-fg",
  motionTransition("fast"),
  "focus-visible:outline-none",
  "disabled:pointer-events-none disabled:opacity-50",
);

/** Underline tabs: the keyboard focus ring is an inset ring on the tab itself (nothing covers it). */
const tabItemFocusRingClasses = "focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-inset";

/**
 * Pill tabs: the same 2px inset ring, drawn on a `::before` layer over the whole tab and stacked above
 * the selected tab's raised thumb and its label (`z-20`). A ring on the tab itself sat under the
 * thumb, so the selected tab, the one that takes focus, showed none.
 */
const tabPillItemFocusRingClasses =
  "before:pointer-events-none before:absolute before:inset-0 before:z-20 before:rounded-[inherit] before:content-[''] focus-visible:before:ring-2 focus-visible:before:ring-inset focus-visible:before:ring-focus-ring";

/** `variant="underline"` tab: the muted pill fill shows on hover only. */
export const tabItemClasses = cn(
  tabItemBaseClasses,
  tabItemFocusRingClasses,
  "rounded-[var(--radius-control)] hover:bg-ghost-hover",
);

export const tabItemSelectedClasses = "font-medium text-fg";

/** The selected pill tab in forced colours: the tab itself has the fill, in the thumb's shape. */
export const tabPillItemSelectedClasses = "forced-chosen forced-chosen-focus";

/** Shared active rule — Motion moves one underline beneath the selected label. */
export const tabIndicatorClasses =
  "pointer-events-none absolute inset-x-3 bottom-[-2px] h-0.5 rounded-full bg-fg forced-mark";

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

/** Invisible exact-size specimens used by ResizeObserver overflow calculation; none of them eases (see `tabRootClasses`). */
export const tabMeasureRailClasses = "flex w-max transition-none **:transition-none";

export const tabVariants = ["underline", "pill"] as const;
export type TabVariant = (typeof tabVariants)[number];

export const tabLayouts = ["hug", "stretch", "stretch-mobile"] as const;
export type TabLayout = (typeof tabLayouts)[number];

/**
 * `layout="stretch"`: the row fills its container and the tabs share it equally. `stretch-mobile`: the
 * same below `md`, `hug` from `md`.
 */
export const tabTrackLayoutClasses: Record<TabLayout, string> = {
  hug: "",
  stretch: "flex w-full",
  "stretch-mobile": "max-md:flex max-md:w-full",
};
export const tabListLayoutClasses: Record<TabLayout, string> = {
  hug: "",
  stretch: "flex min-w-0 flex-1",
  "stretch-mobile": "max-md:flex max-md:min-w-0 max-md:flex-1",
};
/** Equal shares; a tab never shrinks below its label (a long one takes more, the rest share what is left). */
export const tabItemLayoutClasses: Record<TabLayout, string> = {
  hug: "",
  stretch: "min-w-fit flex-1",
  "stretch-mobile": "max-md:min-w-fit max-md:flex-1",
};

/**
 * `variant="pill"` track — the **SegmentedControl** well: recessed `bg-body`, a hairline, `p-0.5`. The
 * track is the cluster height (28 / 36 / 44px); the tabs fill it.
 */
export const tabPillTrackClasses =
  "inline-flex max-w-full min-w-0 items-stretch rounded-[var(--radius-control)] bg-body p-0.5 shadow-hairline forced-track";

/** The track's padding, left and right (`p-0.5`) — room the tabs can't use when fitting. */
export const tabPillTrackInsetPx = 4;

export const tabPillTrackSizeClasses: Record<TabSize, string> = {
  sm: clusterHeightClasses.sm,
  md: clusterHeightClasses.md,
  lg: clusterHeightClasses.lg,
};

/**
 * `layout="stretch-mobile"` at `size="lg"`: below `md` the track is 48px, so each tab is drawn 44px
 * tall across a phone (the touch-target height, not only its tap area); from `md` the 44px track.
 */
export const tabPillTrackStretchMobileLgClasses = "max-md:min-h-12";

/**
 * A pill tab is 24 / 32 / 40px tall inside its track. On a touch screen an invisible layer centred on
 * it brings the tap area to 44px without changing the track (as **SegmentedControl** does).
 */
export const tabPillItemSizeClasses: Record<TabSize, string> = {
  sm: "h-full px-2.5",
  md: "h-full px-3",
  lg: "h-full px-4",
};

/**
 * Stretched pill tabs share the width, so the side padding drops to 8px (where they stretch): three
 * page tabs, one with a "Pro" badge, stay equal across a 390px phone.
 */
export const tabPillItemStretchSizeClasses: Record<TabLayout, Record<TabSize, string>> = {
  hug: tabPillItemSizeClasses,
  stretch: { sm: "h-full px-2", md: "h-full px-2", lg: "h-full px-2" },
  "stretch-mobile": {
    sm: "h-full px-2.5 max-md:px-2",
    md: "h-full px-3 max-md:px-2",
    lg: "h-full px-4 max-md:px-2",
  },
};

export const tabPillItemCoarseTapAreaClasses =
  "pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:top-1/2 pointer-coarse:after:h-11 pointer-coarse:after:-translate-y-1/2 pointer-coarse:after:content-['']";

/** Pill tabs (and More in a pill track): no hover fill — the thumb is the fill; the label darkens on hover. */
export const tabPillItemClasses = cn(
  tabItemBaseClasses,
  tabPillItemFocusRingClasses,
  "rounded-[var(--radius-control-inner)]",
  tabPillItemCoarseTapAreaClasses,
);

/** The selected pill — a raised surface that slides between tabs (no slide under reduced motion). */
export const tabPillThumbClasses =
  "pointer-events-none absolute inset-0 rounded-[var(--radius-control-inner)] bg-surface shadow-raised";
