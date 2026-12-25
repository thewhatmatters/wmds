import { cn } from "../../../lib/cn";
import { motionTransition } from "../../../lib/motion";
import { typographyClass } from "../../../lib/typography";
import {
  inputDisabledLabelClasses,
  inputStatusBannerSurfaceClasses,
  inputStatusShellClasses,
  type InputStatus,
} from "../Input/inputShellStyles";

export const switchSizes = ["sm", "md"] as const;

export type SwitchSize = (typeof switchSizes)[number];

export const switchLayouts = ["inline", "settings"] as const;

export type SwitchLayout = (typeof switchLayouts)[number];

/** Row rhythm — aligns with cluster sm (28px) / md (36px) tiers. */
export const switchRowSizeClasses: Record<SwitchSize, string> = {
  sm: "min-h-7 gap-2",
  md: "min-h-9 gap-2.5",
};

/**
 * The box around the track: the row's height (28 / 36px) and exactly the track's width (32 / 40px), so the
 * switch ends on the row's edge — never past it.
 */
export const switchHitTargetSizeClasses: Record<SwitchSize, string> = {
  sm: "h-7 w-8",
  md: "h-9 w-10",
};

/**
 * Pill track — 32 × 18px (`sm`) and 40 × 22px (`md`) at 100% text. The track, the knob and its travel are all in
 * rem, so at a larger text size the whole switch grows together (only the 1px border stays a pixel).
 */
export const switchTrackSizeClasses: Record<SwitchSize, string> = {
  sm: "h-[1.125rem] w-8 rounded-full p-0.5",
  md: "h-[1.375rem] w-10 rounded-full p-0.5",
};

/** The knob: 14px (`sm`) and 18px (`md`) at 100% text. */
export const switchThumbSizeClasses: Record<SwitchSize, string> = {
  sm: "size-3.5",
  md: "size-[1.125rem]",
};

/**
 * The knob's travel when on: the track's width less its padding, the knob and 2px (the start border and 1px of
 * room at the end), so the on knob ends 1px from the track's end at any text size — 14px (`sm`) and 18px (`md`) at
 * 100%. Off is the same expression at zero, so the slide interpolates between the two.
 */
export const switchThumbTravel: Record<SwitchSize, string> = {
  sm: "calc(1rem - 2px)",
  md: "calc(1.25rem - 2px)",
};

export const switchThumbRest = "calc(0rem - 0px)";

/**
 * The knob slides by a positive offset. Right to left, the track is laid out left to right and mirrored, so the
 * knob rests at the start (right) and slides to the end (left) inside the track.
 */
export const switchTrackDirectionClasses = "[direction:ltr] rtl:-scale-x-100";

export const switchTrackBaseClasses = cn(
  "pointer-events-none relative flex shrink-0 items-center border",
  switchTrackDirectionClasses,
  "transition-[background-color,border-color,box-shadow]",
  motionTransition("fast"),
);

/**
 * Off — the track filled with `border-control`: at least 3:1 against the page and a white card in every theme
 * (WCAG 1.4.11), and the surface knob at least 3:1 on it (3.4:1 light, 4.5:1 dark). `border` and
 * `border-emphasized` are lighter and fall under 3:1. An error or warning track keeps its body well under the
 * status edge.
 */
export const switchTrackUncheckedClasses = "border-border-control bg-border-control";

/** On — filled primary track so state reads at a glance (reference switch pattern). */
export const switchTrackCheckedClasses = "border-primary bg-primary shadow-none forced-mark";

/** Raised knob — surface + shadow; position animated via Motion (same tier as **SegmentedControl** thumb). */
export const switchThumbClasses = "block rounded-full bg-surface shadow-raised";

/** Forced colours: off is a knob in the text colour on an empty track; on is the track in that colour and an empty knob. */
export const switchThumbUncheckedClasses = "forced-mark";

/** The spinner in the knob's place, on the filled track of a switch that is on. */
export const switchSpinnerCheckedClasses = "forced-colors:text-[Canvas]";

export const switchTrackDisabledClasses = "opacity-50";

/**
 * An `aria-disabled` switch keeps focus, and the ring is drawn on the track, so the track drops
 * its dimming while focused: a ring at 50% falls under 3:1. The label stays dimmed.
 */
export const switchTrackFocusableDisabledClasses = "peer-focus-visible:opacity-100";

export const switchLabelClasses = typographyClass("ui-label");

export const switchDescriptionClasses = cn(typographyClass("caption"), "leading-snug");

export const switchTextColumnClasses = "flex min-w-0 flex-col gap-px";

/** A word wider than the room beside the switch (200% text on a small phone) breaks instead of running under it. */
export const switchSettingsTextColumnClasses = "[overflow-wrap:break-word]";

export const switchLabelWithDescriptionClasses = cn(switchLabelClasses, "leading-tight");

export const switchDescriptionRowClasses: Record<SwitchSize, string> = {
  sm: "flex min-w-0 items-start gap-2",
  md: "flex min-w-0 items-start gap-2.5",
};

export const switchHitTargetDescriptionAlignClasses: Record<SwitchSize, string> = {
  sm: "mt-px",
  md: "mt-0.5",
};

export const switchRowBaseClasses = "group/switch relative flex w-full cursor-pointer";

export const switchRowLabelOnlyClasses = "items-center";

/** The whole row is the label, so on touch it is a 44px tap target from edge to edge. With a mouse it keeps its height. */
export const switchSettingsRowClasses = "items-center justify-between gap-4 pointer-coarse:min-h-[44px]";

export const switchRowDisabledClasses = "cursor-not-allowed";

export const switchHiddenInputClasses =
  "peer absolute inset-0 z-10 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed aria-disabled:cursor-not-allowed";

/**
 * Touch screens (`pointer: coarse`): the invisible input is at least 44 × 44px, centred on the track (the box's
 * own size when that is larger — 200% text), so a tap beside the track toggles it, with or without a visible label.
 * An explicit size, not insets: WebKit does not stretch a checkbox between its insets (it stays 12 × 12px). The
 * track, the box and the row keep their size; nothing changes with a mouse. The same 44px rule as IconButton's
 * `tapAreaIconClasses` (atoms don't import each other).
 */
const switchCoarseTapArea =
  "pointer-coarse:inset-auto pointer-coarse:left-1/2 pointer-coarse:top-1/2 pointer-coarse:h-[max(44px,100%)] pointer-coarse:w-[max(44px,100%)] pointer-coarse:-translate-1/2";

export const switchCoarseTapAreaClasses: Record<SwitchSize, string> = {
  sm: switchCoarseTapArea,
  md: switchCoarseTapArea,
};

export const switchFocusRingClasses =
  "peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-focus-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-body";

export function switchTrackClassesFor(
  size: SwitchSize,
  checked: boolean,
  disabled?: boolean,
  status?: InputStatus,
  focusableDisabled?: boolean,
): string {
  return cn(
    switchTrackBaseClasses,
    switchTrackSizeClasses[size],
    switchFocusRingClasses,
    // One border colour at a time (`cn` doesn't merge): the status edge replaces the off edge.
    checked ? switchTrackCheckedClasses : status != null ? "bg-body" : switchTrackUncheckedClasses,
    status != null && inputStatusShellClasses[status],
    disabled && switchTrackDisabledClasses,
    disabled && focusableDisabled && switchTrackFocusableDisabledClasses,
  );
}

export function switchLabelClassesFor(disabled?: boolean, withDescription?: boolean): string {
  return cn(
    withDescription ? switchLabelWithDescriptionClasses : switchLabelClasses,
    disabled && inputDisabledLabelClasses,
  );
}

export function switchStatusBannerClassesFor(status: InputStatus): string {
  return cn(
    "flex w-full items-start gap-2 rounded-lg px-2.5 py-2 leading-snug",
    inputStatusBannerSurfaceClasses[status],
  );
}
