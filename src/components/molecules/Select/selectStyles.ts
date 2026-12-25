import { focusRingTransitionClasses, motionTransition } from "../../../lib/motion";
import { typographyClass } from "../../../lib/typography";
import { cn } from "../../../lib/cn";
import {
  inputDisabledClasses,
  inputSoloRadiusClasses,
  inputSizes,
  type InputSize,
} from "../../atoms/Input/inputShellStyles";

export const selectSizes = inputSizes;

export type SelectSize = InputSize;

export const selectFieldStackClasses = "flex w-full flex-col gap-1.5";

export const selectRootClasses = "relative w-full min-w-0";

/** Inset ring on shell — focus never paints outside the pill (no ring-offset jump). */
const selectShellFocusClasses = cn(
  "outline-none ring-2 ring-transparent ring-inset ring-offset-0",
  "focus-within:ring-focus-ring",
  "data-[open=true]:ring-focus-ring",
  focusRingTransitionClasses,
);

/**
 * `soft`: the ring on keyboard focus only (`:focus-visible` inside the shell) — not on a tap or click, and not
 * while the menu is open from one. The pill has no border, so the ring would read as a selected state.
 */
const selectSoftShellFocusClasses = cn(
  "outline-none ring-2 ring-transparent ring-inset ring-offset-0",
  "has-[:focus-visible]:ring-focus-ring",
  focusRingTransitionClasses,
);

/** Outer pill — owns border, elevation, height, and focus ring (Search shell pattern). */
export const selectShellClasses: Record<SelectSize, string> = {
  sm: cn(
    "relative flex w-full min-w-0 items-center rounded-[var(--radius-control)] border border-border-control bg-surface shadow-raised",
    inputSoloRadiusClasses.sm,
    "h-9",
    selectShellFocusClasses,
  ),
  md: cn(
    "relative flex w-full min-w-0 items-center rounded-[var(--radius-control)] border border-border-control bg-surface shadow-raised",
    inputSoloRadiusClasses.md,
    "h-11",
    selectShellFocusClasses,
  ),
  lg: cn(
    "relative flex w-full min-w-0 items-center rounded-[var(--radius-control)] border border-border-control bg-surface shadow-raised",
    inputSoloRadiusClasses.lg,
    // A fixed height, as sm and md: under `min-h-12` the trigger's `h-full` didn't resolve and only a 16px band took a press.
    "h-12",
    selectShellFocusClasses,
  ),
};

export const selectAppearances = ["outline", "soft", "icon"] as const;

/**
 * `outline` (default): the Input pill — control border and raised shadow. `soft`: a filled pill, no border, no
 * chevron. `icon`: a 44px round button with the `icon` alone (a theme picker on a phone).
 */
export type SelectAppearance = (typeof selectAppearances)[number];

/**
 * `appearance="soft"` — a filled pill on the muted surface: no border, no shadow, no chevron (a theme bar on a
 * phone). The same heights (md 44px, the touch target); the inset focus ring shows on keyboard focus only.
 */
export const selectShellSoftClasses: Record<SelectSize, string> = {
  sm: cn(
    "relative flex w-full min-w-0 items-center rounded-[var(--radius-control)] border-0 bg-muted-surface forced-edge",
    inputSoloRadiusClasses.sm,
    "h-9",
    selectSoftShellFocusClasses,
  ),
  md: cn(
    "relative flex w-full min-w-0 items-center rounded-[var(--radius-control)] border-0 bg-muted-surface forced-edge",
    inputSoloRadiusClasses.md,
    "h-11",
    selectSoftShellFocusClasses,
  ),
  lg: cn(
    "relative flex w-full min-w-0 items-center rounded-[var(--radius-control)] border-0 bg-muted-surface forced-edge",
    inputSoloRadiusClasses.lg,
    "h-12",
    selectSoftShellFocusClasses,
  ),
};

/**
 * `appearance="icon"` — a 44px circle with the fill, hover and press of a secondary button (the same strength), the
 * glyph centred and no chevron. The inset focus ring shows on keyboard focus only, as on `soft`.
 */
export const selectShellIconClasses = cn(
  "relative flex size-11 shrink-0 items-center justify-center rounded-full border-0",
  "bg-secondary text-secondary-foreground shadow-raised forced-edge",
  "not-has-[:disabled]:hover:bg-secondary-hover not-has-[:disabled]:active:bg-secondary-active",
  motionTransition("fast"),
  selectSoftShellFocusClasses,
);

/** The icon trigger fills the circle, so the whole 44px takes a press and the glyph sits at its centre. */
export const selectTriggerIconClasses = cn(
  "flex size-full cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-inherit",
  "shadow-none outline-none focus:outline-none focus-visible:outline-none",
  inputDisabledClasses,
);

export const selectShellDisabledClasses = "pointer-events-none opacity-50";

/** Inner trigger — transparent; shell owns chrome and focus ring. */
export const selectTriggerInnerClasses: Record<SelectSize, string> = {
  sm: cn(
    "flex h-full w-full min-w-0 cursor-pointer items-center justify-between gap-2 border-0 bg-transparent px-3 text-left text-sm leading-none font-sans font-normal tracking-normal text-fg",
    "pr-3 shadow-none outline-none focus:outline-none focus-visible:outline-none",
    inputDisabledClasses,
  ),
  md: cn(
    "flex h-full w-full min-w-0 cursor-pointer items-center justify-between gap-2 border-0 bg-transparent px-3 text-left text-sm leading-none font-sans font-normal tracking-normal text-fg",
    "pr-3 shadow-none outline-none focus:outline-none focus-visible:outline-none",
    inputDisabledClasses,
  ),
  lg: cn(
    "flex h-full w-full min-w-0 cursor-pointer items-center justify-between gap-2 border-0 bg-transparent px-4 text-left text-base leading-none font-sans font-normal tracking-normal text-fg",
    "pr-3.5 shadow-none outline-none focus:outline-none focus-visible:outline-none",
    inputDisabledClasses,
  ),
};

export const selectTriggerLabelClasses = "min-w-0 flex-1 truncate";

/**
 * `fieldWidth`: the label slot stacks the chosen text over an unseen line per option, so the trigger's
 * content width is its longest option and the select grows to show any choice whole.
 */
export const selectTriggerFitLabelClasses = "flex min-w-0 flex-1 flex-col";

/** One unseen option label: no height, its width only (drawn from `data-label`, so it adds no text). */
export const selectTriggerSizerClasses =
  "invisible block h-0 overflow-hidden whitespace-nowrap after:content-[attr(data-label)]";

/** The selected option's `start` (icon) before the label — the menu row's start slot, sized to the trigger. */
export const selectTriggerStartClasses: Record<SelectSize, string> = {
  sm: "-me-0.5 flex shrink-0 items-center text-muted [&>svg]:size-3.5 [&>svg]:shrink-0 [&>svg]:stroke-current",
  md: "-me-0.5 flex shrink-0 items-center text-muted [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:stroke-current",
  lg: "-me-0.5 flex shrink-0 items-center text-muted [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:stroke-current",
};

/** The empty choice ("Select…"): the same ink as an Input's placeholder, readable at 4.5:1. `text-disabled` failed contrast. */
export const selectTriggerPlaceholderClasses = "text-placeholder";

/** Trailing caret column — fixed square; chevron SVG fills the slot. */
export const selectTriggerCaretSlotClasses: Record<SelectSize, string> = {
  sm: "flex size-3.5 shrink-0 items-center justify-center text-muted",
  md: "flex size-4 shrink-0 items-center justify-center text-muted",
  lg: "flex size-4 shrink-0 items-center justify-center text-muted",
};

export const selectTriggerCaretRotateClasses = cn(
  "inline-flex [&>svg]:size-full [&>svg]:shrink-0 [&>svg]:stroke-current",
  motionTransition("fast"),
  "transition-transform",
);

export const selectTriggerCaretOpenClasses = "rotate-180";

export { dropdownMenuOffsetPx as selectMenuOffsetPx } from "../Dropdown/dropdownStyles";

export const selectDisabledLabelClasses = "opacity-50";

export const selectLabelClasses = typographyClass("ui-label");

export const selectDescriptionClasses = typographyClass("caption");

/**
 * Native mode (Dropdowns C8): the browser's own `<select>` fills the same shell. The phone opens its
 * picker, typing jumps to an option, and autofill works. 16px text on touch so iOS doesn't zoom.
 */
export const selectNativeClasses: Record<SelectSize, string> = {
  sm: "h-full w-full min-w-0 cursor-pointer appearance-none border-0 bg-transparent pl-3 pr-8.5 text-sm pointer-coarse:text-base leading-none font-sans text-fg outline-none focus:outline-none [&>option]:bg-surface [&>option]:text-fg",
  md: "h-full w-full min-w-0 cursor-pointer appearance-none border-0 bg-transparent pl-3 pr-9 text-sm pointer-coarse:text-base leading-none font-sans text-fg outline-none focus:outline-none [&>option]:bg-surface [&>option]:text-fg",
  lg: "h-full min-h-12 w-full min-w-0 cursor-pointer appearance-none border-0 bg-transparent pl-4 pr-10 text-base leading-none font-sans text-fg outline-none focus:outline-none [&>option]:bg-surface [&>option]:text-fg",
};

/** Native mode with `appearance="soft"`: no chevron, so the end padding matches the start. */
export const selectNativeSoftClasses: Record<SelectSize, string> = {
  sm: "h-full w-full min-w-0 cursor-pointer appearance-none border-0 bg-transparent px-3 text-sm pointer-coarse:text-base leading-none font-sans text-fg outline-none focus:outline-none [&>option]:bg-surface [&>option]:text-fg",
  md: "h-full w-full min-w-0 cursor-pointer appearance-none border-0 bg-transparent px-3 text-sm pointer-coarse:text-base leading-none font-sans text-fg outline-none focus:outline-none [&>option]:bg-surface [&>option]:text-fg",
  lg: "h-full min-h-12 w-full min-w-0 cursor-pointer appearance-none border-0 bg-transparent px-4 text-base leading-none font-sans text-fg outline-none focus:outline-none [&>option]:bg-surface [&>option]:text-fg",
};

/** The chevron over the native select's right edge; clicks pass through to the select. */
export const selectNativeCaretClasses: Record<SelectSize, string> = {
  sm: "pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 [&>svg]:size-full [&>svg]:stroke-current",
  md: "pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 [&>svg]:size-full [&>svg]:stroke-current",
  lg: "pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 [&>svg]:size-full [&>svg]:stroke-current",
};
