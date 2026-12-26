import { motionTransition, pressScaleClass } from "../../../lib/motion";
import { clusterMinHeightClasses, clusterSquareClasses } from "../../../lib/clusterScale";

/** Prescribed action roles — not a semantic color picker. ADR-0004. */
export const buttonRoles = [
  "primary",
  "secondary",
  "ghost",
  "destructive",
  "inverse",
  "outline",
  "inverse-outline",
] as const;

export type ButtonRole = (typeof buttonRoles)[number];

export type ButtonSize = "xs" | "sm" | "md" | "lg";

export type IconButtonSize = ButtonSize;

/** `phone`: the size a control takes below 640px, in place of its own. Only `md` (44px), the touch height. */
export type ButtonPhoneSize = "md";

/** A size, or that size with `phone="md"`. */
export type ButtonScale = ButtonSize | `${ButtonSize}@phone-md`;

export function buttonScale(size: ButtonSize, phone: ButtonPhoneSize | undefined): ButtonScale {
  return phone === "md" ? `${size}@phone-md` : size;
}

/** One class per size, and the same with the `md` values below 640px for `phone="md"`. */
export function withPhoneSize(sizes: Record<ButtonSize, string>, phoneMd: string): Record<ButtonScale, string> {
  return {
    ...sizes,
    "xs@phone-md": `${sizes.xs} ${phoneMd}`,
    "sm@phone-md": `${sizes.sm} ${phoneMd}`,
    "md@phone-md": sizes.md,
    "lg@phone-md": `${sizes.lg} ${phoneMd}`,
  };
}

/** All action buttons are pills by default — `layout="row"` for flat full-width detail lines. */
export const buttonPillClass = "rounded-[var(--radius-control)]";

export const buttonLayouts = ["pill", "row", "nav"] as const;

export type ButtonLayout = (typeof buttonLayouts)[number];

/** `layout="row"` width: `fill` (default) spans the container; `hug` sizes to its content. */
export const buttonWidths = ["fill", "hug"] as const;

export type ButtonWidth = (typeof buttonWidths)[number];

/** Pill content alignment: `center` (default) or `start` for full-width suggestion and choice rows. */
export const buttonAligns = ["center", "start"] as const;

export type ButtonAlign = (typeof buttonAligns)[number];

/** `role="outline"` border: `strong` (default, `border-fg`) or `quiet` (`border-border` hairline). */
export const buttonEmphases = ["strong", "quiet"] as const;

export type ButtonEmphasis = (typeof buttonEmphases)[number];

const buttonShellClasses =
  "cursor-pointer items-center font-sans font-medium normal-case tracking-normal " +
  "transition-[color,transform,box-shadow,border-color,outline-color,background-color] " +
  motionTransition("fast") +
  " " +
  pressScaleClass +
  " " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-body " +
  // Forced colours: no fill to see and a ring often clipped by a tight parent, so the outline is inside the edge.
  "focus-visible:forced-focus-outline-inset " +
  // Disabled (Buttons rule U6): 70% keeps every role's label at 3:1 or more on its own fill.
  "disabled:cursor-not-allowed disabled:pointer-events-none disabled:opacity-70 " +
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-70 " +
  "no-underline";

export const buttonBaseClasses = `inline-flex ${buttonShellClasses}`;
/** Under a `status` the resting label and the status share one cell, so the button is as large as the larger one. */
export const buttonLayeredClasses = `inline-grid justify-normal justify-items-center ${buttonShellClasses}`;

/** `forced-edge`: a role with a fill and no border has an edge in forced colours, where fills go. */
export const buttonRoleClasses: Record<ButtonRole, string> = {
  primary:
    "bg-primary text-primary-foreground forced-edge not-aria-disabled:hover:bg-primary-hover not-aria-disabled:active:bg-primary-active",
  secondary:
    "bg-secondary text-secondary-foreground shadow-raised forced-edge not-aria-disabled:hover:bg-secondary-hover not-aria-disabled:active:bg-secondary-active",
  ghost:
    "bg-transparent text-ghost-foreground not-aria-disabled:hover:bg-ghost-hover not-aria-disabled:active:bg-ghost-active",
  destructive:
    "bg-error text-on-error forced-edge not-aria-disabled:hover:bg-error-hover not-aria-disabled:active:bg-error-active",
  /** Light pill on the navy field. Brand ink on white: #011272 (light), #5566e0 (dark, 4.81:1). */
  inverse: "bg-on-brand text-brand shadow-raised forced-edge not-aria-disabled:hover:bg-on-brand-hover not-aria-disabled:active:bg-on-brand-hover",
  /** Hairline outline, transparent fill. Gallery intro action. */
  outline: "border border-fg bg-transparent text-fg not-aria-disabled:hover:bg-ghost-hover not-aria-disabled:active:bg-ghost-active",
  /**
   * Hairline on a brand-navy field. Border and label are `--color-on-brand` (white).
   * Hover uses the inverse fill (`--color-on-brand-hover`) and brand ink so the label stays readable.
   */
  "inverse-outline":
    "border border-on-brand bg-transparent text-on-brand not-aria-disabled:hover:bg-on-brand-hover not-aria-disabled:hover:text-brand not-aria-disabled:active:bg-on-brand-hover not-aria-disabled:active:text-brand",
};

/** `role="outline"` with `emphasis="quiet"` — the same outline on the quiet `border-border` hairline. */
export const buttonOutlineQuietClasses =
  "border border-border bg-transparent text-fg not-aria-disabled:hover:bg-ghost-hover not-aria-disabled:active:bg-ghost-active";

/** Content alignment inside a pill (and IconButton / status pills, which stay centered). */
export const buttonAlignClasses: Record<ButtonAlign, string> = {
  center: "justify-center",
  start: "justify-start text-left",
};

/**
 * Mono uppercase label. `!` beats the sans medium shell.
 * Size is `--font-size-sm` (12px) — small, still a control label.
 */
export const buttonMonoLabelClasses =
  "!font-mono !text-[length:var(--font-size-sm)] !font-normal !uppercase !leading-none !tracking-[0.12em]";

/** Trailing new-tab glyph on an `external` link button — the icon **TextLink** `external` shows. */
export const buttonExternalIconClasses = "-ml-0.5 size-[0.85em] shrink-0 stroke-current";

/** Trailing accent square for a Lucide glyph (`endIcon`). */
export const buttonEndIconSquareClasses =
  "inline-flex size-5 shrink-0 items-center justify-center rounded-none bg-accent text-on-accent";

/** Horizontal padding per size — 12 / 14 / 18 / 28px. Shared by action and status modes. */
export const buttonHorizontalPadding: Record<ButtonSize, string> = {
  xs: "px-3",
  sm: "px-3.5",
  md: "px-4.5",
  lg: "px-7",
};

/**
 * Touch-friendly heights — xs/sm/md are the cluster tiers xs/sm/md (ADR-0011); lg is extended. Every size is a least
 * height: a label that wraps (a narrow notice at 200% text) makes the button taller instead of spilling out of it.
 */
export const buttonSizeClasses = withPhoneSize({
  xs: `${clusterMinHeightClasses.xs} ${buttonHorizontalPadding.xs} py-1 text-xs leading-none`,
  sm: `${clusterMinHeightClasses.sm} ${buttonHorizontalPadding.sm} py-1.5 text-sm leading-none`,
  md: `${clusterMinHeightClasses.md} ${buttonHorizontalPadding.md} py-2.5 text-sm leading-none`,
  lg: `min-h-12 ${buttonHorizontalPadding.lg} py-3 text-base leading-none`,
}, "max-sm:min-h-11 max-sm:px-4.5 max-sm:py-2.5 max-sm:text-sm");

/**
 * `wrap`: a narrow button (a phone at 200% text) — the side padding gives way (12 / 12 / 14 / 16px) and the label
 * wraps between words onto a second line, centred, instead of breaking inside a word or being cut. Each size keeps
 * its height as a least height and grows with the lines.
 */
export const buttonWrapSizeClasses = withPhoneSize({
  xs: "min-h-7 px-3 py-1 text-xs leading-tight",
  sm: "min-h-9 px-3 py-1.5 text-sm leading-tight",
  md: "min-h-11 px-3.5 py-2.5 text-sm leading-tight",
  lg: "min-h-12 px-4 py-3 text-base leading-tight",
}, "max-sm:min-h-11 max-sm:px-3.5 max-sm:py-2.5 max-sm:text-sm");

/** `wrap`: the label may shrink below its one-line width and breaks only between words (a too-long word still wraps). */
export const buttonWrapTextClasses = "text-center text-balance [overflow-wrap:break-word]";
export const buttonWrapLabelClasses = `min-w-0 ${buttonWrapTextClasses}`;

export const buttonIconSizeClasses = withPhoneSize({
  xs: "size-3.5",
  sm: "size-4",
  md: "size-4",
  lg: "size-[1.125rem]",
}, "max-sm:size-4");

/** The leading icon's column under a `status`: the sizes in {@link buttonIconSizeClasses}, so a status only widens the label's. */
export const buttonLayeredIconColumnClasses = withPhoneSize({
  xs: "grid-cols-[0.875rem_auto]",
  sm: "grid-cols-[1rem_auto]",
  md: "grid-cols-[1rem_auto]",
  lg: "grid-cols-[1.125rem_auto]",
}, "max-sm:grid-cols-[1rem_auto]");

/** Square hit targets — xs/sm/md are the cluster tiers xs/sm/md; lg is FAB extended (48px). */
export const iconButtonSizeClasses = withPhoneSize({
  xs: clusterSquareClasses.xs,
  sm: clusterSquareClasses.sm,
  md: clusterSquareClasses.md,
  lg: "size-12 shrink-0",
}, "max-sm:size-11");

/** Flat row — TaskRows detail lines, settings rows (not a pill CTA). Width comes from `buttonRowWidthClasses`. */
export const buttonRowBaseClasses =
  "flex cursor-pointer items-center font-sans tracking-normal " +
  "transition-[color,background-color,outline-color] " +
  motionTransition("fast") +
  " focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring " +
  "disabled:cursor-not-allowed disabled:pointer-events-none disabled:opacity-70 " +
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-70";

export const buttonRowLayoutClasses =
  "h-auto min-h-0 rounded-md px-1.5 py-1 text-left font-normal " +
  "focus-visible:ring-inset focus-visible:ring-offset-0";

/** `fill` — label and value pushed apart across the row. `hug` — content width, label and value close together. */
export const buttonRowWidthClasses: Record<ButtonWidth, string> = {
  fill: "w-full justify-between gap-3",
  hug: "w-auto justify-start gap-1.5",
};

/** Inset nav row — **NavList** rows (icon + label + optional count as children). */
export const buttonNavLayoutClasses =
  "h-auto min-h-0 w-full justify-start gap-2.5 rounded-[var(--radius-control-box)] px-2.5 py-2 text-left " +
  "text-sm font-normal leading-[var(--line-height-sm)] " +
  "focus-visible:ring-inset focus-visible:ring-offset-0";

export function buttonNavStateClasses(selected: boolean): string {
  return selected
    ? "bg-secondary text-secondary-foreground forced-chosen forced-chosen-focus"
    : "bg-transparent text-muted not-aria-disabled:hover:bg-ghost-hover not-aria-disabled:hover:text-fg";
}

/** The reason beside a disabled button (Buttons rule U6): supporting type, muted ink (9.8:1). */
export const buttonDisabledReasonClasses = "type-supporting text-muted";
