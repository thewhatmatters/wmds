import { motionTransition } from "../../../lib/motion";
import { typographyClass } from "../../../lib/typography";
import { cn } from "../../../lib/cn";

/**
 * Floating panel — fixed positioning applied by parent (Select, Combobox, MoreMenu). The edge is the control
 * border (3:1 on the surface in every theme) under the soft shadow, so a menu opened over a white card keeps a
 * clear edge; the elevation edge alone (near white) vanished there.
 *
 * The panel clips (`overflow-hidden`) and does not scroll: the scroller is the element inside it
 * ({@link dropdownMenuScrollerClasses}). A scroller's own scrollbar is drawn square past its rounded corners
 * (classic, always-shown scrollbars), so the rounded clip has to sit on its parent. Not `clip-path`, which
 * would cut the shadow too. The panel is a column so the scroller shrinks to the panel's max height.
 * `data-dropdown-panel` marks it (dismissal counts a press on its border as inside).
 * `pointer-events-auto`: inside a Dialog's layer (which takes no presses itself) the menu still does.
 */
const dropdownMenuShellClasses = cn(
  "pointer-events-auto z-50 flex max-h-60 flex-col overflow-hidden rounded-[var(--radius-surface)] border bg-surface",
  motionTransition("fast"),
  // The panel is placed by its `top` / `left` / `max-height` each time its anchor moves; none of them may ease, or
  // the list trails its field. Without a property of its own the panel would ease every property under reduced
  // motion, where the page's CSS gives each element a 0.01ms transition (with normal motion its duration is 0).
  "transition-none",
);

export const dropdownMenuClasses = cn(dropdownMenuShellClasses, "border-border-control shadow-soft-sm");

/**
 * The same panel on the softer edge of **Popover**: the 1px `border` hairline and the floating shadow
 * (**Combobox** `listAppearance="floating"`).
 */
export const dropdownMenuFloatingClasses = cn(dropdownMenuShellClasses, "border-border shadow-floating");

/** The scroller inside {@link dropdownMenuClasses}: holds the listbox or menu role, the padding, and the rows. */
export const dropdownMenuScrollerClasses = "min-h-0 overflow-y-auto p-0.5";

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
  "transition-[color,background-color] hover:bg-accent-muted focus-visible:outline-none focus-visible:bg-accent-muted focus-visible:forced-focus-outline-inset",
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
export const dropdownItemActiveClasses = "bg-accent-muted forced-focus-outline-inset";

export const dropdownItemDisabledClasses = "pointer-events-none opacity-50";

/** Leading icon, avatar, checkbox, or color swatch. */
export const dropdownItemStartClasses =
  "flex shrink-0 items-center text-muted [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:stroke-current";

/** Primary row copy — truncates when start/end are present. */
export const dropdownItemLabelClasses = "min-w-0 flex-1 truncate text-left";

/**
 * Listbox labels — full copy; width comes from menu measurement (**Select**, **MoreMenu**), so a label is one line.
 * When the window is narrower than the widest row (a phone at 200% text) the menu stops 8px inside it and labels wrap.
 */
export const dropdownItemLabelFullClasses = "min-w-0 flex-1 text-left [overflow-wrap:break-word]";

/** A row's second line, under the label. It wraps (no lone last word) and never widens the menu. */
export const dropdownItemDescriptionClasses = cn(
  typographyClass("caption"),
  "block text-pretty text-muted [overflow-wrap:break-word]",
);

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
