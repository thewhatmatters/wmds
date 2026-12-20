import { clusterHeightClasses } from "../../../lib/clusterScale";
import { motionTransition } from "../../../lib/motion";
import { cn } from "../../../lib/cn";

export const segmentedControlSizes = ["sm", "md", "lg"] as const;

export type SegmentedControlSize = (typeof segmentedControlSizes)[number];

export const segmentedControlLayouts = ["hug", "stretch"] as const;

export type SegmentedControlLayout = (typeof segmentedControlLayouts)[number];

/** Shared track — recessed `bg-body` well; inset padding matches Dropdown menu (`p-0.5`). */
export const segmentedControlTrackClasses = cn(
  "relative inline-flex items-stretch rounded-[var(--radius-control)] bg-body p-0.5 shadow-hairline",
  motionTransition("fast"),
);

export const segmentedControlTrackStretchClasses = "flex w-full min-w-0";

/** Track shell — same pixel heights as **Chip** / cluster table (28 / 36 / 44px). */
export const segmentedControlTrackSizeClasses: Record<SegmentedControlSize, string> = {
  sm: clusterHeightClasses.sm,
  md: clusterHeightClasses.md,
  lg: clusterHeightClasses.lg,
};

/**
 * Segment label typography + horizontal pad — matches **Chip** filter shells at each tier.
 * `size` prop names align 1:1 with cluster tiers (unlike **Button** xs/sm/md).
 */
export const segmentedControlItemSizeClasses: Record<SegmentedControlSize, string> = {
  sm: "px-2.5 text-xs leading-none",
  md: "px-3 text-sm leading-none",
  lg: "px-4 text-sm leading-none",
};

/**
 * A segment is 24 / 32 / 40px tall inside its track. On a touch screen an invisible layer, centred on
 * the segment, brings its tap area to 44px tall without changing the track (as **IconButton** does).
 * It adds no width: segments sit edge to edge, so a wider layer would cover the next one.
 */
export const segmentedControlItemCoarseTapAreaClasses =
  "pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:top-1/2 pointer-coarse:after:h-11 pointer-coarse:after:-translate-y-1/2 pointer-coarse:after:content-['']";

/**
 * Keyboard focus ring on a `::before` layer over the whole segment, stacked above the selected
 * segment's raised thumb and its label (`z-20`). An inset ring on the button itself sat under the
 * thumb, so the selected segment, the one that takes focus, showed none.
 */
const segmentedControlItemFocusClasses =
  "focus-visible:outline-none before:pointer-events-none before:absolute before:inset-0 before:z-20 before:rounded-[inherit] before:content-[''] focus-visible:before:ring-2 focus-visible:before:ring-inset focus-visible:before:ring-focus-ring";

export const segmentedControlItemClasses = cn(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-control-inner)] font-sans font-medium tracking-normal",
  "transition-[color]",
  segmentedControlItemFocusClasses,
  segmentedControlItemCoarseTapAreaClasses,
  motionTransition("fast"),
);

export const segmentedControlItemStretchClasses = "min-w-0 flex-1";

export const segmentedControlItemBodyClasses =
  "relative z-10 inline-flex min-w-0 items-center justify-center";

export const segmentedControlItemBodyStretchClasses = "w-full";

/** Gap between start | label | end — matches **Chip** icon gaps at each tier. */
export const segmentedControlItemGapClasses: Record<SegmentedControlSize, string> = {
  sm: "gap-1",
  md: "gap-1.5",
  lg: "gap-2",
};

/** Leading slot — icon or swatch from stories; wrap Lucide in **ButtonIcon** / **BadgeIcon**. */
export const segmentedControlItemStartClasses: Record<SegmentedControlSize, string> = {
  sm: "flex shrink-0 items-center text-current [&>svg]:size-3 [&>svg]:shrink-0 [&>svg]:stroke-current",
  md: "flex shrink-0 items-center text-current [&>svg]:size-3.5 [&>svg]:shrink-0 [&>svg]:stroke-current",
  lg: "flex shrink-0 items-center text-current [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:stroke-current",
};

export const segmentedControlItemLabelClasses = "min-w-0 truncate";

/** Trailing meta — count or key cap; prefer **BadgeSegmentCount** for filter-style totals. */
export const segmentedControlItemEndClasses =
  "shrink-0 font-mono text-[10.5px] leading-none tabular-nums text-muted";

export const segmentedControlItemSelectedClasses = "text-fg";

/** Idle segment — `text-muted` (secondary text); hover promotes to primary ink. */
export const segmentedControlItemUnselectedClasses = "text-muted hover:text-fg";

/** Sliding selected segment — raised surface pill inside the body well. */
export const segmentedControlThumbClasses =
  "pointer-events-none absolute inset-0 rounded-[var(--radius-control-inner)] bg-surface shadow-raised";
