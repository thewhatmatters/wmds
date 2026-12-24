import type { SemanticVariant } from "../../../lib/semanticVariants";
import { clusterHeightClasses } from "../../../lib/clusterScale";
import { cn } from "../../../lib/cn";
import { motionTransition } from "../../../lib/motion";

export const badgeVariants = ["neutral", "info", "success", "warning", "destructive"] as const;

export type BadgeVariant = (typeof badgeVariants)[number];

/** `xs` is a 16px label pill for a tag inside a control (a tab's "Pro"); `sm` (20px) and `md` (24px) are the label sizes. */
export type BadgeSize = "xs" | "sm" | "md";

export const badgeEmphases = ["solid", "muted", "outline", "surface"] as const;

export type BadgeEmphasis = (typeof badgeEmphases)[number];

/** Run state, cadence, and freshness — a pill, not a new component. */
export const badgeStatuses = ["active", "idle", "success", "failed", "warning"] as const;

export type BadgeStatus = (typeof badgeStatuses)[number];

/**
 * Status-pill fills. `active` is brand navy through `bg-brand-tint` / `text-brand-outline`
 * (navy in light, the lifted navy in dark). The others reuse muted badge fills.
 */
export const badgeStatusSurfaceClasses: Record<BadgeStatus, string> = {
  active: "border border-transparent bg-brand-tint text-brand-outline",
  idle: "border border-border bg-secondary text-secondary-foreground",
  success: "bg-success-muted text-success",
  failed: "bg-error-muted text-error",
  warning: "bg-warning-muted text-warning",
};

/** 8px mark — same scale as Status `variant="dot"`, painted here so Badge stays an atom. */
export const badgeStatusDotClasses = "inline-block size-2 shrink-0 rounded-full forced-mark";

export const badgeStatusDotToneClasses: Record<BadgeStatus, string> = {
  active: "bg-brand-outline",
  idle: "bg-muted",
  success: "bg-success",
  failed: "bg-error",
  warning: "bg-warning",
};

/** Pulses on `active` only. Reduced motion clears it in global.css. */
export const badgeStatusDotPulseClass = "animate-status-dot-pulse";

/** Cluster heights so a status pill sits with Chip, not the 20px label badge. */
export const badgeStatusSizeClasses: Record<BadgeSize, string> = {
  /** A status pill keeps the cluster height: `xs` draws as `sm`. */
  xs: `${clusterHeightClasses.sm} gap-1.5 rounded-[var(--radius-control)] px-2.5 text-xs leading-none tabular-nums`,
  sm: `${clusterHeightClasses.sm} gap-1.5 rounded-[var(--radius-control)] px-2.5 text-xs leading-none tabular-nums`,
  md: `${clusterHeightClasses.md} gap-2 rounded-[var(--radius-control)] px-3 text-sm leading-none tabular-nums`,
};

/** Shared shell — Astryx-style compact pill labels. */
export const badgeBaseClasses =
  "inline-flex shrink-0 items-center justify-center font-sans font-medium normal-case tracking-normal";

/**
 * Solid semantic fills — matches [Astryx Badge](https://astryx.atmeta.com/components/Badge) status row.
 * Neutral stays subtle (category / draft tags).
 */
export const badgeSolidClasses: Record<BadgeVariant, string> = {
  neutral: "border border-border bg-secondary text-secondary-foreground shadow-raised",
  info: "bg-info text-on-info",
  success: "bg-success text-on-success",
  warning: "bg-warning text-on-warning",
  destructive: "bg-error text-on-error",
};

/** Soft semantic fills — task row trailing pills, subtle status copy. */
export const badgeMutedClasses: Record<BadgeVariant, string> = {
  neutral: "border border-border bg-secondary text-secondary-foreground",
  info: "bg-info-muted text-info",
  success: "bg-success-muted text-success",
  warning: "bg-warning-muted text-warning",
  destructive: "bg-error-muted text-error",
};

/** Hairline outline, transparent fill — author and category tags. */
export const badgeOutlineClasses: Record<BadgeVariant, string> = {
  neutral: "border border-border-emphasized bg-transparent text-fg",
  info: "border border-info bg-transparent text-info",
  success: "border border-success bg-transparent text-success",
  warning: "border border-warning bg-transparent text-warning",
  destructive: "border border-error bg-transparent text-error",
};

/**
 * The surface fill with ink text and no edge — a pill set over a picture (a rank on a post's thumbnail). The
 * text carries the meaning at 4.5:1 on the fill, so the pill needs no border (an edge would read as a button).
 */
export const badgeOnSurfaceClasses: Record<BadgeVariant, string> = {
  neutral: "bg-surface text-fg",
  info: "bg-surface text-info",
  success: "bg-surface text-success",
  warning: "bg-surface text-warning",
  destructive: "bg-surface text-error",
};

export function badgeSurfaceClasses(variant: BadgeVariant, emphasis: BadgeEmphasis): string {
  if (emphasis === "outline") return badgeOutlineClasses[variant];
  if (emphasis === "surface") return badgeOnSurfaceClasses[variant];
  return emphasis === "muted" ? badgeMutedClasses[variant] : badgeSolidClasses[variant];
}

/**
 * Mono uppercase label, per size. `sm` and `md` are the face, size and tracking of **Button** `mono` (12px);
 * `xs` is one step under (10px, `--font-size-xs`) in its 16px pill — a tab's "Pro". `!` beats the sans medium shell.
 */
export const badgeMonoClasses: Record<BadgeSize, string> = {
  xs: "!font-mono !text-[length:var(--font-size-xs)] !font-normal !uppercase !tracking-[0.12em]",
  sm: "!font-mono !text-[length:var(--font-size-sm)] !font-normal !uppercase !tracking-[0.12em]",
  md: "!font-mono !text-[length:var(--font-size-sm)] !font-normal !uppercase !tracking-[0.12em]",
};

/**
 * `textSize="sm"` — sans text at `--font-size-sm` (12px), the size **`mono`** takes at `sm` and `md`, in the badge's
 * own box: the 24px `md` pill with 12px sans (a rank over a photo, beside a 24px icon chip). `sm` is already 12px and
 * `xs` keeps its 10px. `!` beats the size class's text size.
 */
export const badgeTextSizeSmClasses: Record<BadgeSize, string> = {
  xs: "",
  sm: "",
  md: "!text-[length:var(--font-size-sm)]",
};

/**
 * A badge composed onto a link (`render`): an underline on hover, the hairline darkens on an
 * outline badge, the focus ring, and a 44px-tall hit area around the 20–24px pill.
 */
export const badgeInteractiveClasses = cn(
  "relative cursor-pointer decoration-1 underline-offset-2 hover:underline",
  "after:absolute after:inset-x-0 after:top-1/2 after:h-11 after:-translate-y-1/2 after:content-['']",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-body",
  "transition-[border-color,text-decoration-color]",
  motionTransition("fast"),
);

export const badgeInteractiveOutlineClasses = "hover:border-fg";

/** Label sizing — text-only and icon patterns share the same padding shell. */
export const badgeLabelSizeClasses: Record<BadgeSize, string> = {
  xs: "h-4 rounded-[var(--radius-control)] px-1.5 text-[length:var(--font-size-xs)] leading-none",
  sm: "h-5 rounded-[var(--radius-control)] px-2 text-xs leading-none",
  md: "h-6 rounded-[var(--radius-control)] px-2.5 text-sm leading-none",
};

/**
 * `wrap` label sizing. One line is the same box as `badgeLabelSizeClasses` (the line height plus 2px above and
 * below is the 16 / 20 / 24px pill), so a label that fits is unchanged. A longer label wraps onto more lines at
 * that line height, the corners cap at 14px (a rounded rectangle, not a lozenge), and a word longer than the
 * line breaks anywhere so nothing is clipped. The height follows the content; the parent anchors it. A fill with a
 * 1px edge (neutral solid and muted, outline) takes 1px less padding, so its one-line box is the usual height too.
 */
export const badgeWrapLabelSizeClasses: Record<BadgeSize, string> = {
  xs: "min-h-4 rounded-[min(var(--radius-control),14px)] px-1.5 py-0.5 [&.border]:py-px text-[length:var(--font-size-xs)] leading-3",
  sm: "min-h-5 rounded-[min(var(--radius-control),14px)] px-2 py-0.5 [&.border]:py-px text-xs leading-4",
  md: "min-h-6 rounded-[min(var(--radius-control),14px)] px-2.5 py-0.5 [&.border]:py-px text-sm leading-5",
};

/**
 * `wrap` on a status pill. The cluster height (28 / 36px) is the least height: one line is the box of
 * `badgeStatusSizeClasses`, more lines grow it, with the corners kept at the one-line pill's radius.
 */
const badgeWrapStatusSmClasses =
  "min-h-7 gap-1.5 rounded-[min(var(--radius-control),0.875rem)] px-2.5 py-1.5 [&.border]:py-[calc(0.375rem-1px)] text-xs leading-4 tabular-nums";

export const badgeWrapStatusSizeClasses: Record<BadgeSize, string> = {
  xs: badgeWrapStatusSmClasses,
  sm: badgeWrapStatusSmClasses,
  md: "min-h-9 gap-2 rounded-[min(var(--radius-control),1.125rem)] px-3 py-2 [&.border]:py-[calc(0.5rem-1px)] text-sm leading-5 tabular-nums",
};

/**
 * `wrap` shell in place of `badgeBaseClasses` — shrinks to its container, text starts at the inline start, lines
 * break at spaces (and after commas), and a word longer than the line breaks anywhere.
 */
export const badgeWrapBaseClasses =
  "inline-flex max-w-full min-w-0 items-start justify-start text-start whitespace-normal [overflow-wrap:anywhere] font-sans font-medium normal-case tracking-normal";

/** The label text in a `wrap` badge — may shrink below its longest word. */
export const badgeWrapTextClasses = "min-w-0";

/** A leading icon or status dot in a `wrap` badge sits in a box one line tall, so it lines up with the first line. */
export const badgeWrapIconLineClasses: Record<BadgeSize, string> = {
  xs: "inline-flex h-3 shrink-0 items-center",
  sm: "inline-flex h-4 shrink-0 items-center",
  md: "inline-flex h-5 shrink-0 items-center",
};

/** The same box in a `wrap` status pill, which draws `xs` as `sm`. */
export const badgeWrapStatusLineClasses: Record<BadgeSize, string> = {
  ...badgeWrapIconLineClasses,
  xs: badgeWrapIconLineClasses.sm,
};

/** Gap between leading icon and label — only when `icon` is set. */
export const badgeIconGapClasses: Record<BadgeSize, string> = {
  xs: "gap-1",
  sm: "gap-1",
  md: "gap-1.5",
};

/**
 * Label shell when a leading Avatar fills the pill height.
 * sm pairs with Avatar `xsm` (20px); md pairs with Avatar `sm` (24px).
 */
export const badgeAvatarLabelSizeClasses: Record<BadgeSize, string> = {
  /** An avatar badge keeps the 20px circle: `xs` draws as `sm`. */
  xs: "h-5 gap-1 rounded-[var(--radius-control)] py-0 pl-0 pr-2 text-xs leading-none",
  sm: "h-5 gap-1 rounded-[var(--radius-control)] py-0 pl-0 pr-2 text-xs leading-none",
  md: "h-6 gap-1.5 rounded-[var(--radius-control)] py-0 pl-0 pr-2.5 text-sm leading-none",
};

export const badgeIconSizeClasses: Record<BadgeSize, string> = {
  xs: "size-2.5 shrink-0 stroke-current",
  sm: "size-3 shrink-0 stroke-current",
  md: "size-3.5 shrink-0 stroke-current",
};

/** Compact numeric pill — notifications, totals. */
export const badgeCountSizeClasses: Record<BadgeSize, string> = {
  xs: "min-h-4 min-w-4 rounded-full px-1 text-[length:var(--font-size-xs)] leading-none tabular-nums",
  sm: "min-h-[1.125rem] min-w-[1.125rem] rounded-full px-1 text-xs leading-none tabular-nums",
  md: "min-h-[1.25rem] min-w-[1.25rem] rounded-full px-1 text-sm leading-none tabular-nums",
};

/**
 * Icon-only circle per size. `sm` (the default) and `xs` are the 22px circle with a 12px glyph — **TaskRows**
 * leading done/failed, **Notice**, **Toast**. `md` is a 24px circle with a 14px glyph — the post type chip over a
 * photo, the height of an `md` label badge beside it.
 */
export const badgeIconOnlySizeClasses: Record<BadgeSize, string> = {
  xs: "size-[1.375rem] rounded-full p-0",
  sm: "size-[1.375rem] rounded-full p-0",
  md: "size-6 rounded-full p-0",
};

/** Glyph size inside the icon-only circle — `md` takes the 14px `md` icon, the 22px circle keeps 12px. */
export const badgeIconOnlyGlyphSize: Record<BadgeSize, BadgeSize> = {
  xs: "sm",
  sm: "sm",
  md: "md",
};

/** Internal — trailing count on secondary/primary buttons. */
export const badgeOnButtonCountClasses =
  "border border-transparent bg-surface text-fg shadow-raised";

/** Segment filter count — Chip / Tab trailing totals (not notification count). */
export function badgeSegmentCountClasses(active: boolean): string {
  return cn(
    "rounded px-[length:var(--spacing-1)] text-[10.5px] leading-none tabular-nums text-muted",
    active && "bg-secondary",
  );
}

export function isBadgeVariant(value: string): value is BadgeVariant {
  return (badgeVariants as readonly string[]).includes(value);
}

export type { SemanticVariant };
