import type { ReactNode } from "react";
import { clusterHeightClasses } from "../../../lib/clusterScale";
import { buttonHorizontalPadding, withPhoneSize } from "./buttonStyles";

/** Multi-state pill cycle — inspired by [Motion multi-state badge](https://motion.dev/examples/react-multi-state-badge). */
export type ButtonStatus = "idle" | "loading" | "success" | "error";

export const buttonStatusCycle: ButtonStatus[] = ["idle", "loading", "success", "error"];

/**
 * How long a confirmation (`success`, or `error` after a quick action such as a copy) holds before
 * the button returns to `idle`, in milliseconds.
 */
export const buttonStatusHoldMs = 2000;

/**
 * Fallbacks for a send, the common use (Loading states Y8). Pass `statusLabels` that name
 * the button's own action ("Connecting…" on Connect, "Saving…" only on a save): Button warns in development when `status` has no loading label of yours.
 */
export const defaultStatusLabels: Record<ButtonStatus, string> = {
  idle: "Send",
  loading: "Sending…",
  success: "Sent",
  error: "Try again",
};

export function getNextButtonStatus(current: ButtonStatus): ButtonStatus {
  const index = buttonStatusCycle.indexOf(current);
  return buttonStatusCycle[(index + 1) % buttonStatusCycle.length]!;
}

/**
 * A label that is text alone, as one string (`Add {count} posts` is an array of three); `null` for elements. No label at
 * all is the default for a send.
 */
export function restingLabelText(children: ReactNode): string | null {
  const text = plainText(children);
  return text === "" ? defaultStatusLabels.idle : text;
}

function plainText(children: ReactNode): string | null {
  if (typeof children === "string" || typeof children === "number" || typeof children === "bigint") return String(children);
  if (children == null || typeof children === "boolean") return "";
  if (!Array.isArray(children)) return null;
  const parts = children.map(plainText);
  return parts.includes(null) ? null : parts.join("");
}

export type ButtonStatusLabels = Record<Exclude<ButtonStatus, "idle">, string>;

export function resolveStatusLabels(overrides?: Partial<ButtonStatusLabels>): ButtonStatusLabels {
  return {
    loading: overrides?.loading ?? defaultStatusLabels.loading,
    success: overrides?.success ?? defaultStatusLabels.success,
    error: overrides?.error ?? defaultStatusLabels.error,
  };
}

/** Status morph sizing — aligns with cluster scale for xs/sm/md (ADR-0011). */
export const buttonStatusSizeClasses = withPhoneSize({
  xs: `${clusterHeightClasses.sm} ${buttonHorizontalPadding.xs} py-1 text-xs leading-none`,
  sm: `${clusterHeightClasses.md} ${buttonHorizontalPadding.sm} py-1.5 text-sm leading-none`,
  md: `${clusterHeightClasses.lg} ${buttonHorizontalPadding.md} py-2.5 text-sm leading-none`,
  lg: `min-h-12 ${buttonHorizontalPadding.lg} py-3 text-base leading-none`,
}, "max-sm:h-auto max-sm:min-h-11 max-sm:px-4.5 max-sm:py-2.5 max-sm:text-sm");

/**
 * On touch an `xs` or `sm` status pill still cuts its label at the sides, and is open above and below for the touch
 * layer. `clip` keeps a flex item from shrinking under its content, `hidden` does not, hence the `min-w-0`.
 */
export const buttonStatusTapOverflowClasses =
  "pointer-coarse:overflow-x-clip pointer-coarse:overflow-y-visible pointer-coarse:[:where(&)]:min-w-0";

/**
 * `status` with `wrap`: at rest the same pill as without it. The part of the side padding that `wrap` gives up is a
 * spacer on each side that shrinks before the label does, so the padding only gives way when the button is narrow.
 * The line is 4px over the text size, a whole number, so one line is drawn where it is without `wrap`.
 */
const buttonStatusWrapBaseClasses =
  "max-w-full leading-[calc(1em+0.25rem)] before:shrink-[9999] before:content-[''] after:shrink-[9999] after:content-['']";

export const buttonStatusWrapSizeClasses = withPhoneSize({
  xs: `${buttonStatusWrapBaseClasses} min-h-7 px-3 py-1 text-xs before:w-0 after:w-0`,
  sm: `${buttonStatusWrapBaseClasses} min-h-9 px-3 py-1.5 text-sm before:w-0.5 after:w-0.5`,
  md: `${buttonStatusWrapBaseClasses} min-h-11 px-3.5 py-2.5 text-sm before:w-1 after:w-1`,
  lg: `${buttonStatusWrapBaseClasses} min-h-12 px-4 py-3 text-base before:w-3 after:w-3`,
}, "max-sm:min-h-11 max-sm:px-3.5 max-sm:py-2.5 max-sm:text-sm max-sm:before:w-1 max-sm:after:w-1");

/**
 * A status (spinner, check or cross, then its words) in a button that may be too narrow for both. One line of two
 * inline boxes, cut after its first line: when the longest word (without `wrap`, the whole label) does not fit beside
 * the glyph, the label falls to the second line, out of sight, and the glyph is alone and centred. The words stay in
 * the button's name. Zero type size on the line, so nothing but the two boxes gives it height.
 * It never gives the button its width (`w-0`, and size containment for Safari); it is 1px wider than its cell, so rounding never drops a label that fits.
 * A row that cannot grow (**Dialog.Footer** on a phone) sets `--button-status-overhang`: how far the line may run into the
 * side padding on each side before the words go.
 */
export const buttonStatusLineClasses =
  "-mx-[var(--button-status-overhang,0.5px)] w-0 [contain:inline-size] min-w-[calc(100%+2*var(--button-status-overhang,0.5px))] justify-self-start text-center text-[0px] leading-[0] whitespace-normal line-clamp-1";

export const buttonStatusLineIconClasses = "inline-flex align-middle";

/** The label on that line: the gap goes with it, and it is as wide as its words, up to the room beside the glyph. */
export const buttonStatusLineLabelClasses = withPhoneSize({
  xs: "ms-1.5 min-w-min max-w-[calc(100%-1.25rem)] align-middle text-xs",
  sm: "ms-1.5 min-w-min max-w-[calc(100%-1.375rem)] align-middle text-sm",
  md: "ms-2 min-w-min max-w-[calc(100%-1.5rem)] align-middle text-sm",
  lg: "ms-2 min-w-min max-w-[calc(100%-1.625rem)] align-middle text-base",
}, "max-sm:ms-2 max-sm:max-w-[calc(100%-1.5rem)] max-sm:text-sm");

export const buttonStatusLineLeadingClasses = "leading-none";
export const buttonStatusLineWrapLeadingClasses = "leading-[calc(1em+0.25rem)]";

export const buttonStatusIconGapClasses = withPhoneSize({
  xs: "gap-1.5",
  sm: "gap-1.5",
  md: "gap-2",
  lg: "gap-2",
}, "max-sm:gap-2");
