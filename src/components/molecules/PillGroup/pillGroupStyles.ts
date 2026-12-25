import { typographyClass } from "../../../lib/typography";
import { badgeBaseClasses, badgeMutedClasses, badgeSolidClasses } from "../../atoms/Badge/badgeStyles";
import { cn } from "../../../lib/cn";

/** Wrapping single-select pills. Height is the 44px touch target, not Badge label scale. */
export const pillGroupClasses = "flex flex-wrap gap-2";

export const pillGroupShapeClasses = cn(
  badgeBaseClasses,
  "min-h-11 cursor-pointer rounded-[var(--radius-control)] px-4 text-sm",
  "peer-focus-visible:ring-2 peer-focus-visible:ring-focus-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-body",
);

/** Idle range pill — Badge neutral solid. */
export const pillGroupIdleClasses = cn(pillGroupShapeClasses, badgeSolidClasses.neutral);

/**
 * Softer idle pill — Badge neutral muted (`emphasis="muted"`).
 * No new Badge emphasis. The muted surface drops the solid pill's raised shadow.
 */
export const pillGroupMutedClasses = cn(pillGroupShapeClasses, badgeMutedClasses.neutral);

/** Selected pill — the app's main colour, as a primary **Button**. Owned by PillGroup, not a Badge variant. */
export const pillGroupSelectedClasses = cn(
  pillGroupShapeClasses,
  "border border-transparent bg-primary text-primary-foreground forced-chosen",
);

/** Question above the pills (Dropdowns C2, C9). */
export const pillGroupFieldClasses = "flex flex-col gap-2";

export const pillGroupLabelClasses = typographyClass("ui-label");
