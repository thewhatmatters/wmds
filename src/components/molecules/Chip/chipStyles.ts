import { motionTransition } from "../../../lib/motion";
import { clusterMinHeightClasses } from "../../../lib/clusterScale";

export const chipSizes = ["xs", "sm", "md"] as const;

export type ChipSize = (typeof chipSizes)[number];

/**
 * A chip keeps its cluster height on one line and never grows past its container: at phone width a long label
 * wraps inside the pill (centred, long words break) instead of pushing the row sideways. Height is a minimum,
 * so a wrapped label adds lines at the size's line height.
 */
export const chipBaseClasses =
  "inline-flex max-w-full shrink-0 items-center justify-center rounded-[var(--radius-control)] text-center " +
  "[overflow-wrap:anywhere] font-sans font-medium tracking-normal " +
  "transition-[background-color,box-shadow,color] " +
  motionTransition("fast");

export const chipSizeClasses: Record<ChipSize, string> = {
  xs: `${clusterMinHeightClasses.xs} gap-1 px-2.5 py-1 text-xs leading-4`,
  sm: `${clusterMinHeightClasses.sm} gap-1.5 px-3 py-1.5 text-sm leading-5`,
  md: `${clusterMinHeightClasses.md} gap-2 px-4 py-2 text-sm leading-5`,
};

export const chipIconGapClasses: Record<ChipSize, string> = {
  xs: "gap-1",
  sm: "gap-1.5",
  md: "gap-2",
};

export const chipSelectedClasses = "cursor-pointer bg-surface text-fg shadow-hairline";

export const chipUnselectedClasses = "cursor-pointer text-muted hover:bg-ghost-hover";

/**
 * A filter or toggle chip in forced colours: pressed is a Highlight fill; not pressed has an edge, as chips have no track
 * around them. The focus ring is outside the chip in both.
 */
export const chipFilterSelectedForcedClasses = "forced-chosen";
export const chipFilterUnselectedForcedClasses = "forced-edge";

/** Read-only labels — border only; no drop (sits flush in panels and cards). */
export const chipReadOnlyClasses =
  "border border-border bg-secondary text-secondary-foreground";

/** Removable shell — same height/typography as filter chips; trailing inset for dismiss. */
export const chipRemovableGapClasses: Record<ChipSize, string> = {
  xs: `${clusterMinHeightClasses.xs} gap-0.5 py-0.5 pl-2.5 pr-1 text-xs leading-4`,
  sm: `${clusterMinHeightClasses.sm} gap-1 py-0.5 pl-3 pr-2 text-sm leading-5`,
  md: `${clusterMinHeightClasses.md} gap-1 py-0.5 pl-4 pr-2.5 text-sm leading-5`,
};

/**
 * `appearance="filled"` on a removable chip: the grey fill token (`bg-neutral`, the **Avatar** `filled`
 * ground) with the ink text and no hairline — a picked tag that reads as one of a set, not a raised token.
 */
export const chipFilledClasses = "bg-neutral text-fg";

/** A removable chip's label: a label that wraps lines up at the start, like the text around it. */
export const chipRemovableLabelClasses = "min-w-0 text-start";

/** The remove ×: an **IconButton** `inset`, whose own sizes are circles of 20 / 24 / 28px (`sm` / `md` / `lg`). */
export const chipRemoveInsetSizes = { xs: "sm", sm: "md", md: "lg" } as const satisfies Record<ChipSize, string>;

/**
 * The remove × on a touch screen (`pointer: coarse`): an invisible layer makes the tap area 44 × 44px
 * around the 20 / 24 / 28px circle. It reaches 4px past the chip's end (half the usual 8px gap between
 * chips) and the rest toward the label, so it never takes a tap meant for the next chip in the row.
 */
export const chipRemoveTapAreaClasses: Record<ChipSize, string> = {
  xs: "relative pointer-coarse:after:absolute pointer-coarse:after:-inset-y-3 pointer-coarse:after:-left-4 pointer-coarse:after:-right-2 pointer-coarse:after:content-['']",
  sm: "relative pointer-coarse:after:absolute pointer-coarse:after:-inset-y-2.5 pointer-coarse:after:-left-2 pointer-coarse:after:-right-3 pointer-coarse:after:content-['']",
  md: "relative pointer-coarse:after:absolute pointer-coarse:after:-inset-y-2 pointer-coarse:after:-left-0.5 pointer-coarse:after:-right-3.5 pointer-coarse:after:content-['']",
};
