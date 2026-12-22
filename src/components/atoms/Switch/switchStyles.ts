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

/** Pill track — [Astryx Switch](https://astryx.atmeta.com/components/Switch). */
export const switchTrackSizeClasses: Record<SwitchSize, string> = {
  sm: "h-[18px] w-8 rounded-full p-0.5",
  md: "h-[22px] w-10 rounded-full p-0.5",
};

export const switchThumbSizeClasses: Record<SwitchSize, string> = {
  sm: "size-3.5",
  md: "size-[18px]",
};

export const switchThumbOffsetPx: Record<SwitchSize, number> = {
  sm: 14,
  md: 18,
};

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
export const switchTrackCheckedClasses = "border-primary bg-primary shadow-none";

/** Raised knob — surface + shadow; position animated via Motion (same tier as **SegmentedControl** thumb). */
export const switchThumbClasses = "block rounded-full bg-surface shadow-raised";

export const switchTrackDisabledClasses = "opacity-50";

/**
 * An `aria-disabled` switch keeps focus, and the ring is drawn on the track, so the track drops
 * its dimming while focused: a ring at 50% falls under 3:1. The label stays dimmed.
 */
export const switchTrackFocusableDisabledClasses = "peer-focus-visible:opacity-100";

export const switchLabelClasses = typographyClass("ui-label");

export const switchDescriptionClasses = cn(typographyClass("caption"), "leading-snug");

export const switchTextColumnClasses = "flex min-w-0 flex-col gap-px";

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

export const switchSettingsRowClasses = "items-center justify-between gap-4";

export const switchRowDisabledClasses = "cursor-not-allowed";

export const switchHiddenInputClasses =
  "peer absolute inset-0 z-10 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed aria-disabled:cursor-not-allowed";

/**
 * Touch screens (`pointer: coarse`): the invisible input reaches past the hit box to 44 × 44px, centred on
 * the track — 28 + 2 × 8 tall and 32 + 2 × 6 wide (`sm`), 36 + 2 × 4 tall and 40 + 2 × 2 wide (`md`) — so a tap beside the track toggles it, with or without
 * a visible label. The track, the box and the row keep their size; nothing changes with a mouse. The same
 * 44px rule as IconButton's `iconButtonCoarseTapAreaClasses` (atoms don't import each other).
 */
export const switchCoarseTapAreaClasses: Record<SwitchSize, string> = {
  sm: "pointer-coarse:-inset-y-2 pointer-coarse:-inset-x-1.5 pointer-coarse:size-auto",
  md: "pointer-coarse:-inset-y-1 pointer-coarse:-inset-x-0.5 pointer-coarse:size-auto",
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
