export const meterSizes = ["xs", "sm", "md", "lg"] as const;

export type MeterSize = (typeof meterSizes)[number];

export const meterTones = ["primary", "neutral"] as const;

export type MeterTone = (typeof meterTones)[number];

/**
 * Track: a soft mix of the text colour, so it reads on any surface (as in **Progress**).
 * A brand kit may set `--meter-track`.
 */
export const meterTrackClasses =
  "relative block w-full min-w-8 overflow-hidden rounded-full bg-[var(--meter-track,color-mix(in_srgb,var(--color-text-primary)_10%,transparent))]";

/** `xs` is a 2px hairline for table cells and dense rows; `lg` an 8px bar that stands on its own (a goal). */
export const meterSizeClasses: Record<MeterSize, string> = {
  xs: "h-0.5 forced-track-line",
  sm: "h-1 forced-track",
  md: "h-1.5 forced-track",
  lg: "h-2 forced-track",
};

export const meterFillClasses =
  "absolute inset-y-0 start-0 block rounded-full forced-mark transition-[width] duration-medium ease-standard motion-reduce:transition-none";

/**
 * A brand kit may set `--meter-fill` (a colour or a gradient) for every meter in its scope. `primary` reads
 * `--color-meter-fill` first (dark lifts it to 3:1 on the track, colors.css), then `--color-primary`.
 */
export const meterFillToneClasses: Record<MeterTone, string> = {
  primary: "[background:var(--meter-fill,var(--color-meter-fill,var(--color-primary)))]",
  neutral: "[background:var(--meter-fill,var(--color-text-primary))]",
};

/**
 * `pulsing`: a layer over the fill breathes toward the text colour and back every 2s (`meter-pulse`, motion.css) —
 * the fill only gains contrast, the track never changes. Off under reduced motion. A brand kit may set
 * `--meter-pulse` (the colour) and `--meter-pulse-strength` (the peak, default 0.28).
 */
export const meterFillPulseClasses = "meter-pulse";
