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

export const buttonBaseClasses =
  "inline-flex cursor-pointer items-center font-sans font-medium normal-case tracking-normal " +
  "transition-[color,transform,box-shadow,border-color,outline-color,background-color] " +
  motionTransition("fast") +
  " " +
  pressScaleClass +
  " " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-body " +
  // Disabled (Buttons rule U6): 70% keeps every role's label at 3:1 or more on its own fill.
  "disabled:cursor-not-allowed disabled:pointer-events-none disabled:opacity-70 " +
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-70 " +
  "no-underline";

export const buttonRoleClasses: Record<ButtonRole, string> = {
  primary:
    "bg-primary text-primary-foreground not-aria-disabled:hover:bg-primary-hover not-aria-disabled:active:bg-primary-active",
  secondary:
    "bg-secondary text-secondary-foreground shadow-raised not-aria-disabled:hover:bg-secondary-hover not-aria-disabled:active:bg-secondary-active",
  ghost:
    "bg-transparent text-ghost-foreground not-aria-disabled:hover:bg-ghost-hover not-aria-disabled:active:bg-ghost-active",
  destructive:
    "bg-error text-on-error not-aria-disabled:hover:bg-error-hover not-aria-disabled:active:bg-error-active",
  /** Light pill on the navy field. Brand ink on white: #011272 (light), #5566e0 (dark, 4.81:1). */
  inverse: "bg-on-brand text-brand shadow-raised not-aria-disabled:hover:bg-on-brand-hover not-aria-disabled:active:bg-on-brand-hover",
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

/** Horizontal padding per size — md = 20px (`px-5`). Shared by action and status modes. */
export const buttonHorizontalPadding: Record<ButtonSize, string> = {
  xs: "px-3.5",
  sm: "px-4",
  md: "px-5",
  lg: "px-7",
};

/**
 * Touch-friendly heights — xs/sm/md align to cluster sm/md/lg (ADR-0011); lg is extended. Every size is a least
 * height: a label that wraps (a narrow notice at 200% text) makes the button taller instead of spilling out of it.
 */
export const buttonSizeClasses: Record<ButtonSize, string> = {
  xs: `${clusterMinHeightClasses.sm} ${buttonHorizontalPadding.xs} py-1 text-sm leading-none`,
  sm: `${clusterMinHeightClasses.md} ${buttonHorizontalPadding.sm} py-1.5 text-sm leading-none`,
  md: `${clusterMinHeightClasses.lg} ${buttonHorizontalPadding.md} py-2.5 text-sm leading-none`,
  lg: `min-h-12 ${buttonHorizontalPadding.lg} py-3 text-base leading-none`,
};

/**
 * A pill's side padding that gives way. At each end an empty flex item (`::before` / `::after`) as wide as the
 * padding above 8px (6 / 8 / 12 / 20px), with a negative margin of its width plus the 8px `gap`: at rest it adds
 * nothing (the label sits at the size's padding — or a `!px-*` the parent sets). When the button is narrower than
 * its label (a narrow column at large text) the two shrink first, giving the label that room inside the padding,
 * down to 8px a side; then the label wraps between words, then breaks inside a word still wider than the button
 * (`buttonPillLabelClasses`) — never outside the pill. The button's least width is unchanged.
 */
export const buttonPillPaddingClasses: Record<ButtonSize, string> = {
  xs: "before:w-[6px] before:-me-[14px] after:w-[6px] after:-ms-[14px]",
  sm: "before:w-[8px] before:-me-[16px] after:w-[8px] after:-ms-[16px]",
  md: "before:w-[12px] before:-me-[20px] after:w-[12px] after:-ms-[20px]",
  lg: "before:w-[20px] before:-me-[28px] after:w-[20px] after:-ms-[28px]",
};

/** The two spacers (`buttonPillPaddingClasses` sets their width; `min-width: auto` of an empty box is 0). */
export const buttonPillSpacerClasses =
  "before:shrink-[1000000] before:content-[''] after:shrink-[1000000] after:content-['']";

/** The label of a pill with giving padding: shrinks below its longest word only when the padding is gone. */
export const buttonPillLabelClasses = "min-w-0 [overflow-wrap:break-word]";

export const buttonIconSizeClasses: Record<ButtonSize, string> = {
  xs: "size-3.5",
  sm: "size-4",
  md: "size-4",
  lg: "size-[1.125rem]",
};

/** Square hit targets — xs/sm/md align to cluster sm/md/lg; lg is FAB extended (48px). */
export const iconButtonSizeClasses: Record<IconButtonSize, string> = {
  xs: clusterSquareClasses.sm,
  sm: clusterSquareClasses.md,
  md: clusterSquareClasses.lg,
  lg: "size-12 shrink-0",
};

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
    ? "bg-secondary text-secondary-foreground"
    : "bg-transparent text-muted not-aria-disabled:hover:bg-ghost-hover not-aria-disabled:hover:text-fg";
}

/** The reason beside a disabled button (Buttons rule U6): supporting type, muted ink (9.8:1). */
export const buttonDisabledReasonClasses = "type-supporting text-muted";
