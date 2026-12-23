import type { ReactNode } from "react";
import { clusterHeightClasses } from "../../../lib/clusterScale";
import { buttonHorizontalPadding, type ButtonSize } from "./buttonStyles";

/** Multi-state pill cycle — inspired by [Motion multi-state badge](https://motion.dev/examples/react-multi-state-badge). */
export type ButtonStatus = "idle" | "loading" | "success" | "error";

export const buttonStatusCycle: ButtonStatus[] = ["idle", "loading", "success", "error"];

/**
 * How long a confirmation (`success`, or `error` after a quick action such as a copy) holds before
 * the button returns to `idle`, in milliseconds.
 */
export const buttonStatusHoldMs = 2000;

/**
 * Fallbacks for a send, the common use (Loading states Y8). Pass `statusLabels` in your own words
 * ("Saving…", "Saved"): Button warns in development when `status` has no loading label of yours.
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

export function resolveStatusLabels(
  children: ReactNode,
  overrides?: Partial<Record<ButtonStatus, string>>,
): Record<ButtonStatus, string> {
  const idleLabel =
    overrides?.idle ??
    (typeof children === "string" || typeof children === "number" ? String(children) : defaultStatusLabels.idle);

  return {
    idle: idleLabel,
    loading: overrides?.loading ?? defaultStatusLabels.loading,
    success: overrides?.success ?? defaultStatusLabels.success,
    error: overrides?.error ?? defaultStatusLabels.error,
  };
}

/** Status morph sizing — aligns with cluster scale for xs/sm/md (ADR-0011). */
export const buttonStatusSizeClasses = {
  xs: `${clusterHeightClasses.sm} ${buttonHorizontalPadding.xs} py-1 text-sm leading-none`,
  sm: `${clusterHeightClasses.md} ${buttonHorizontalPadding.sm} py-1.5 text-sm leading-none`,
  md: `${clusterHeightClasses.lg} ${buttonHorizontalPadding.md} py-2.5 text-sm leading-none`,
  lg: `min-h-12 ${buttonHorizontalPadding.lg} py-3 text-base leading-none`,
} as const satisfies Record<ButtonSize, string>;

/**
 * `status` with `wrap`: at rest the same pill as without it. The part of the side padding that `wrap` gives up is a
 * spacer on each side that shrinks before the label does, so the padding only gives way when the button is narrow.
 * The line is 4px over the text size, a whole number, so one line is drawn where it is without `wrap`.
 */
const buttonStatusWrapBaseClasses =
  "max-w-full leading-[calc(1em+0.25rem)] before:shrink-[9999] before:content-[''] after:shrink-[9999] after:content-['']";

export const buttonStatusWrapSizeClasses = {
  xs: `${buttonStatusWrapBaseClasses} min-h-7 px-3 py-1 text-sm before:w-0.5 after:w-0.5`,
  sm: `${buttonStatusWrapBaseClasses} min-h-9 px-3 py-1.5 text-sm before:w-1 after:w-1`,
  md: `${buttonStatusWrapBaseClasses} min-h-11 px-3.5 py-2.5 text-sm before:w-1.5 after:w-1.5`,
  lg: `${buttonStatusWrapBaseClasses} min-h-12 px-4 py-3 text-base before:w-3 after:w-3`,
} as const satisfies Record<ButtonSize, string>;

export const buttonStatusIconGapClasses = {
  xs: "gap-1.5",
  sm: "gap-1.5",
  md: "gap-2",
  lg: "gap-2",
} as const satisfies Record<ButtonSize, string>;
