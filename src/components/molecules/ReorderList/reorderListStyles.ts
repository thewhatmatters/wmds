import { cn } from "../../../lib/cn";
import { motionTransition } from "../../../lib/motion";

/** Holds the list, the grey space and the live line; its own stacking context, so a lifted row stays inside it. */
export const reorderListRootClasses = "relative isolate w-full min-w-0";

/** The grey space where a lifted row will land: behind the rows, 8px wider than them on each side. */
export const reorderListSpaceClasses =
  "pointer-events-none absolute -inset-x-2 rounded-[var(--radius-control-box)] bg-neutral";

export const reorderListClasses = "flex w-full min-w-0 flex-col";

/** One movable row: a hairline over it, which a lifted row covers. `!` because Motion writes its own z-index inline. */
export const reorderListRowClasses = cn(
  "group/reorder-row relative flex w-full min-w-0 items-stretch border-t border-border",
  "data-lifted:z-1! data-lifted:border-transparent",
);

/** The lifted row's card, always there and shown by opacity, so nothing in the row moves. */
export const reorderListLiftClasses = cn(
  "pointer-events-none absolute -inset-x-2.5 -top-px bottom-0 rounded-[var(--radius-control-box)] border border-border bg-surface shadow-soft-card",
  // At once when it lifts, or the rows it passes show through; it fades once the row is in place.
  "opacity-0 transition-opacity motion-reduce:transition-none group-data-lifted/reorder-row:opacity-100 group-data-lifted/reorder-row:transition-none",
  motionTransition("fast"),
);

/** Six dots, 28px wide and as tall as the row. Only where the main pointer is a mouse or trackpad. */
export const reorderListHandleClasses = cn(
  "relative hidden w-7 shrink-0 cursor-grab select-none items-center text-muted pointer-fine:flex!",
  "hover:text-fg group-data-lifted/reorder-row:text-fg group-data-dragging/reorder-row:cursor-grabbing",
  "[&>svg]:-ms-1 [&>svg]:size-4 [&>svg]:shrink-0",
);

/** A list of one: nothing to drag to. */
export const reorderListHandleIdleClasses = "cursor-default opacity-40";

/** The app's content and the controls; the controls go under the content when it would get less than 90px. */
export const reorderListBodyClasses =
  "relative flex min-w-0 flex-1 flex-wrap items-center gap-x-3 py-2.5 pointer-coarse:py-2";

export const reorderListContentClasses = "min-w-0 flex-[1_1_5.625rem] wrap-anywhere";

export const reorderListControlsClasses = "ms-auto flex max-w-full flex-wrap items-center justify-end gap-x-3 pointer-fine:gap-x-4";

/** As wide as the app's controls: a **Switch** on its own fills whatever it is given. */
export const reorderListEndClasses = "flex shrink-0 items-center gap-x-3";

/** With a mouse the 36px arrows reach 2px into the row's padding, so a row is 52px and never lower than its content needs. */
export const reorderListStepsClasses = "-my-0.5 flex shrink-0 items-center pointer-coarse:my-0";

/**
 * 36px with a mouse, 44px on touch; the arrow at 40% at the ends, and the focus ring at full strength. They sit
 * side by side with no gap, so an unseen touch area could only grow in height. `!` over IconButton's own size.
 */
export const reorderListStepClasses = "pointer-coarse:size-11! aria-disabled:opacity-100! aria-disabled:[&>span]:opacity-40";

/** The row that stays: text on the muted fill, in line with the rows' content. */
export const reorderListFixedClasses =
  "relative flex w-full min-w-0 items-center py-2 type-supporting text-muted pointer-fine:ps-7";

/**
 * Its fill runs past the rows to the panel's edges: `--reorder-list-inset` is the panel's own side padding
 * (16px in **Popover** and **Sheet**).
 */
export const reorderListFixedFillClasses =
  "pointer-events-none absolute inset-y-0 -inset-x-(--reorder-list-inset,1rem) border-t border-border bg-muted-surface";
