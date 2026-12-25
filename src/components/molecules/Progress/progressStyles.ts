import { cn } from "../../../lib/cn";

export const progressSizes = ["sm", "md"] as const;
export type ProgressSize = (typeof progressSizes)[number];

export const progressClasses = "flex w-full min-w-0 flex-col gap-2";
/** The count is beside the label, or under it when both don't fit on one line. */
export const progressHeaderClasses = "flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-1";
export const progressLabelClasses = "min-w-0 wrap-break-word type-label text-fg";
export const progressValueClasses = "max-w-full shrink-0 type-supporting tabular-nums text-muted";

/** Track: a soft mix of the text colour, so it reads on any surface. */
export const progressTrackClasses: Record<ProgressSize, string> = {
  sm: "relative h-1.5 w-full overflow-hidden rounded-full forced-track bg-[color-mix(in_srgb,var(--color-text-primary)_10%,transparent)]",
  md: "relative h-2 w-full overflow-hidden rounded-full forced-track bg-[color-mix(in_srgb,var(--color-text-primary)_10%,transparent)]",
};

export const progressFillClasses = cn("absolute inset-y-0 start-0 rounded-full bg-primary forced-mark", "transition-[width] duration-medium ease-standard motion-reduce:transition-none");
export const progressFillErrorClasses = "bg-error";

/** No total: a third of the track drifting across; still under reduced motion (the words carry it). */
export const progressIndeterminateClasses =
  "absolute inset-y-0 w-1/3 rounded-full bg-primary forced-mark animate-[progress-drift_1.6s_ease-in-out_infinite] motion-reduce:animate-none motion-reduce:start-0";

export const progressFooterClasses = "flex min-w-0 flex-wrap items-center justify-between gap-3";
export const progressMetaClasses = "min-w-0 type-supporting text-muted";
export const progressMessageClasses = "min-w-0 wrap-break-word type-supporting text-error";
/** One row at the end; buttons that don't fit beside each other (a phone at 200% text) go under each other. */
export const progressActionsClasses = "ms-auto flex min-w-0 flex-wrap items-center justify-end gap-2";
/**
 * `wrap` for a label longer than the row, drawn as a `sm` button without it: 14px sides, and a line of 18px, so one
 * line sits on whole pixels in the 36px button.
 */
export const progressButtonClasses = "px-3.5! leading-4.5!";
