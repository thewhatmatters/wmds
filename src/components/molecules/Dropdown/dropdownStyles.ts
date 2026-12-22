import { motionTransition } from "../../../lib/motion";
import { typographyClass } from "../../../lib/typography";
import { cn } from "../../../lib/cn";

/**
 * Floating panel — fixed positioning applied by parent (Select, Combobox, MoreMenu). The edge is the control
 * border (3:1 on the surface in every theme) under the soft shadow, so a menu opened over a white card keeps a
 * clear edge; the elevation edge alone (near white) vanished there.
 */
export const dropdownMenuClasses = cn(
  "z-50 max-h-60 overflow-y-auto rounded-[var(--radius-surface)] border border-border-control bg-surface p-0.5 shadow-soft-sm",
  motionTransition("fast"),
);

/** Vertical stack — 2px gap; item radius = shell radius − inset 2px (14px at the default 16px; 0 when the surface knob is 0). */
export const dropdownMenuListClasses = "m-0 flex list-none flex-col gap-0.5 p-0";

/** Gap between anchor shell and menu when positioned with getBoundingClientRect. */
export const dropdownMenuOffsetPx = 4;

/** Shared row chrome. Display and width stay on the button or the measure row, not both. */
export const dropdownItemRowClasses = cn(
  typographyClass("body"),
  "cursor-pointer items-center gap-2 rounded-[max(0px,calc(var(--radius-surface)_-_2px))] px-3.5 py-2 text-left text-fg",
  // A touch screen gets 44px rows (the touch-target height); a mouse keeps the 40px row.
  "pointer-coarse:min-h-11",
  "transition-[color,background-color] hover:bg-accent-muted focus-visible:outline-none focus-visible:bg-accent-muted",
  motionTransition("fast"),
);

export const dropdownItemButtonClasses = cn(dropdownItemRowClasses, "flex w-full");

/**
 * Off-DOM row measure — intrinsic width from longest label + slots (not trigger width).
 * `inline-flex` and `w-max` replace the button's `flex` and `w-full`. Both pairs on one
 * element follow stylesheet order, so a consuming app had to re-emit `w-max`.
 */
export const dropdownItemMeasureButtonClasses = cn(
  dropdownItemRowClasses,
  "inline-flex w-max max-w-none",
);

/** Keyboard / pointer highlight — not used for the committed selection. */
export const dropdownItemActiveClasses = "bg-accent-muted";

export const dropdownItemDisabledClasses = "pointer-events-none opacity-50";

/** Leading icon, avatar, checkbox, or color swatch. */
export const dropdownItemStartClasses =
  "flex shrink-0 items-center text-muted [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:stroke-current";

/** Primary row copy — truncates when start/end are present. */
export const dropdownItemLabelClasses = "min-w-0 flex-1 truncate text-left";

/** Listbox labels — full copy; width comes from menu measurement (**Select**, **MoreMenu**). */
export const dropdownItemLabelFullClasses = "min-w-0 flex-1 whitespace-nowrap text-left";

/** Off-DOM menu measure — no flex shrink so labels size to full copy. */
export const dropdownItemMeasureLabelClasses = cn(typographyClass("body"), "whitespace-nowrap text-left");

/** Shortcut hint, count, or meta — mono tabular for key caps. */
export const dropdownItemEndClasses = cn(
  typographyClass("caption"),
  "shrink-0 font-mono tabular-nums text-muted",
);

/** Selected check — end slot; selection is not a row fill. */
export const dropdownItemSelectedCheckClasses =
  "flex shrink-0 items-center text-fg [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:stroke-current";
