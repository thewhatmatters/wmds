import { useRender } from "@base-ui/react/use-render";
import { forwardRef, type HTMLAttributes, type ReactElement, type ReactNode } from "react";
import { cn } from "../../../lib/cn";
import { Avatar, type AvatarSize } from "../Avatar/Avatar";
import { Tooltip, type TooltipAlignment, type TooltipSide } from "../Tooltip/Tooltip";
import { BadgeIcon } from "./BadgeIcon";
import {
  badgeAvatarLabelSizeClasses,
  badgeBaseClasses,
  badgeCountSizeClasses,
  badgeIconGapClasses,
  badgeIconOnlyGlyphSize,
  badgeIconOnlySizeClasses,
  badgeInteractiveClasses,
  badgeInteractiveOutlineClasses,
  badgeLabelSizeClasses,
  badgeMonoClasses,
  badgeStatusDotClasses,
  badgeStatusDotPulseClass,
  badgeStatusDotToneClasses,
  badgeStatusSizeClasses,
  badgeStatusSurfaceClasses,
  badgeSurfaceClasses,
  badgeTextSizeSmClasses,
  badgeWrapBaseClasses,
  badgeWrapIconLineClasses,
  badgeWrapLabelSizeClasses,
  badgeWrapStatusLineClasses,
  badgeWrapStatusSizeClasses,
  badgeWrapTextClasses,
  type BadgeEmphasis,
  type BadgeSize,
  type BadgeStatus,
  type BadgeVariant,
} from "./badgeStyles";

export type { BadgeEmphasis, BadgeSize, BadgeStatus, BadgeVariant } from "./badgeStyles";
export { badgeEmphases, badgeStatuses, badgeVariants } from "./badgeStyles";

/** Layout-only — not for colors, borders, or typography overrides. */
export type BadgeLayoutClassName = string;

/** Leading round image. `alt` is the Avatar name; pass `""` when the badge label already speaks the word. */
export interface BadgeAvatar {
  src: string;
  alt: string;
}

/**
 * Avatar size for each badge size — the circle matches the pill height.
 * sm → 20px (`xsm`), md → 24px (`sm`).
 */
export const badgeAvatarSize: Record<BadgeSize, AvatarSize> = {
  xs: "xsm",
  sm: "xsm",
  md: "sm",
};

/**
 * Where an icon-only badge's tooltip sits. Default: below the badge, its end edge on the badge's end edge
 * (`side="bottom"`, `align="end"`), with no arrow.
 */
export interface BadgeTooltipOptions {
  side?: TooltipSide;
  align?: TooltipAlignment;
  /** Draw the tooltip's arrow. Default: `false`. */
  arrow?: boolean;
}

/** DOM props that reach the badge's element (`data-*`, `aria-*`, pointer and mouse handlers, `title`). */
type BadgeDomProps = Omit<HTMLAttributes<HTMLSpanElement>, "children" | "className" | "id">;

export interface BadgeProps extends BadgeDomProps {
  /** Status or category label. Omit for `count` or `iconOnly`. */
  children?: ReactNode;
  /** Semantic color — solid or muted fills. Default: `neutral`. */
  variant?: BadgeVariant;
  /**
   * `sm` (default, 20px) / `md` (24px) labels. `xs` is a 16px pill with 6px sides and 10px text — a tag inside a
   * control, such as a tab's `mono` "Pro". Use `xs` for text labels only; a status pill and `avatar` draw at `sm`.
   */
  size?: BadgeSize;
  /**
   * `solid` (default), `muted` soft fills for trailing status copy, `outline` — a hairline and a
   * transparent fill, for author and category tags — or `surface`: the surface fill and ink text with
   * no edge, for a pill over a photo (a rank on a thumbnail) in light and dark.
   */
  emphasis?: BadgeEmphasis;
  /**
   * Text size. `default` follows `size` (`md` is 14px). `sm` sets 12px sans at any size — the 24px `md` pill with the
   * 12px text `mono` uses, for a rank over a photo beside a 24px icon chip. Label, icon, avatar and count badges.
   */
  textSize?: "default" | "sm";
  /** Mono uppercase label with 0.12em tracking. `sm` and `md` are 12px (as **Button** `mono`); `xs` is 10px in its 16px pill. Label patterns only. */
  mono?: boolean;
  /**
   * Compose the badge onto another element (Base UI `render`) — `render={<a href="/blog?topic=guides" />}`
   * makes a tag a link, with a hover underline, the focus ring, and a 44px-tall hit area. Label,
   * icon, and avatar patterns only.
   */
  render?: ReactElement;
  /** Compact numeric pill — notifications, unread totals. Not combinable with `icon`. */
  count?: number;
  /** Leading Lucide icon — label pattern, or required for `iconOnly`. Not with `avatar`. */
  icon?: ReactElement;
  /**
   * Status pill — run state (`active`), cadence, or freshness. Owns the fill:
   * `active` is the brand-tint pill; the others are muted. Not with `count`, `iconOnly`, or `avatar`.
   */
  status?: BadgeStatus;
  /** Leading 8px dot on a status pill. Pulses when `status` is `active`. */
  dot?: boolean;
  /**
   * Leading round image — renders **Avatar** at `badgeAvatarSize` for this badge's `size`.
   * Mutually exclusive with `icon`, `iconOnly`, and `count`.
   */
  avatar?: BadgeAvatar;
  /**
   * Circular icon-only badge. Requires `icon`; no `children`. `size` `sm` (default) is the 22px circle with a 12px
   * glyph (**TaskRows** leading done/failed); `md` is a 24px circle with a 14px glyph (a post type chip over a
   * photo). It takes `variant` and `emphasis` (`surface` over a photo). Without `label` it is decorative
   * (`aria-hidden`).
   */
  iconOnly?: boolean;
  /**
   * Accessible name of an `iconOnly` badge ("Reel"). The badge becomes `role="img"` named by it and is read in
   * place; the glyph stays hidden. Leave it out when the words beside the badge already say it.
   */
  label?: string;
  /**
   * Show `label` in a tooltip for a mouse — `iconOnly` with `label` only. Hover opens it after the
   * **Tooltip.Provider** delay; it adds no tab stop, never opens on touch, and screen readers hear the name once
   * (the tip is not a description). `true` places it below the badge, end-aligned, with no arrow; pass
   * `{ side, align, arrow }` to move it.
   */
  tooltip?: boolean | BadgeTooltipOptions;
  /**
   * Let a long label wrap instead of being clipped — a place name in a narrow tile. A label that fits stays one
   * line at the usual height; a longer one grows to more lines with the corners capped at 14px, and a word longer
   * than the line breaks anywhere. The height follows the content, so anchor the badge in its parent (pin it to
   * the bottom to grow upward). On a `status` pill the usual height is the least height, and the dot and the icon
   * stay beside the first line. Label, icon and status badges (with `mono` and `render`); not `avatar`, `count`, or
   * `iconOnly`.
   */
  wrap?: boolean;
  /** DOM id — section `aria-labelledby` targets this badge. */
  id?: string;
  /** Layout-only: margin in prose, flex placement. */
  className?: BadgeLayoutClassName;
}

function assertBadgePattern(
  props: Pick<
    BadgeProps,
    | "count"
    | "icon"
    | "avatar"
    | "iconOnly"
    | "children"
    | "render"
    | "mono"
    | "status"
    | "dot"
    | "wrap"
    | "label"
    | "tooltip"
  >,
) {
  if (props.label != null && !props.iconOnly) {
    console.warn("[WMDS Badge] `label` names an `iconOnly` badge — a label badge speaks its own text.");
  }

  if (props.tooltip && (!props.iconOnly || !props.label)) {
    console.warn("[WMDS Badge] `tooltip` shows the `label` of an `iconOnly` badge — set `iconOnly` and `label`.");
  }

  if (props.wrap && (props.avatar || props.count != null || props.iconOnly)) {
    console.warn("[WMDS Badge] `wrap` applies to label, icon and status badges — not `avatar`, `count`, or `iconOnly`.");
  }

  if ((props.render != null || props.mono) && (props.count != null || props.iconOnly)) {
    console.warn("[WMDS Badge] `render` and `mono` apply to label, icon, and avatar badges — not `count` or `iconOnly`.");
  }

  if (props.avatar && (props.icon || props.iconOnly || props.count != null)) {
    console.warn("[WMDS Badge] `avatar` is mutually exclusive with `icon`, `iconOnly`, and `count`.");
  }

  if (props.count != null && props.icon) {
    console.warn("[WMDS Badge] `count` is mutually exclusive with `icon`.");
  }

  if (props.status && (props.count != null || props.iconOnly || props.avatar)) {
    console.warn("[WMDS Badge] `status` is a label pill — not with `count`, `iconOnly`, or `avatar`.");
  }

  if (props.dot && !props.status) {
    console.warn("[WMDS Badge] `dot` applies to a `status` pill.");
  }

  if (props.iconOnly) {
    if (!props.icon) {
      console.warn("[WMDS Badge] `iconOnly` requires `icon`.");
    }
    if (props.count != null || props.children != null) {
      console.warn("[WMDS Badge] `iconOnly` is mutually exclusive with `children` and `count`.");
    }
    return;
  }

  if (props.children == null && props.count == null) {
    console.warn("[WMDS Badge] Provide `children`, `count`, or `iconOnly` + `icon`.");
  }
}

interface BadgeLabelProps extends BadgeDomProps {
  render?: ReactElement;
  id?: string;
  className: string;
  children: ReactNode;
  "data-variant": BadgeVariant;
  "data-size": BadgeSize;
  "data-emphasis": BadgeEmphasis;
  "data-pattern": string;
  "data-mono"?: string;
  "data-status"?: BadgeStatus;
  "data-wrap"?: string;
}

/** Label shell — a `<span>` by default, or badge chrome composed onto `render` (Base UI). */
const BadgeLabel = forwardRef<HTMLSpanElement, BadgeLabelProps>(function BadgeLabel({ render, ...props }, ref) {
  return useRender({ render, defaultTagName: "span", props, ref });
});

/**
 * Short status, count, or category label — solid, muted, outline, or surface fills.
 * `status` is the pill for run state, cadence, and freshness (a dot and an optional icon).
 * Pattern-first: label, count, icon + label, avatar + label, icon-only, muted, outline and surface emphasis,
 * mono caps, links (`render`), and the status pill.
 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge({
  children,
  variant = "neutral",
  size = "sm",
  emphasis = "solid",
  mono = false,
  textSize = "default",
  render,
  count,
  icon,
  avatar,
  iconOnly = false,
  status,
  dot = false,
  wrap = false,
  label,
  tooltip = false,
  id,
  className,
  ...domProps
}, ref) {
  assertBadgePattern({ count, icon, avatar, iconOnly, children, render, mono, status, dot, wrap, label, tooltip });

  const isCount = count != null && avatar == null && status == null;
  const isIconOnly = iconOnly && icon != null && !isCount && avatar == null && status == null;
  const hasAvatar = avatar != null && !isCount && !isIconOnly && status == null;
  const isStatus = status != null && !isCount && !isIconOnly && !hasAvatar;
  const isIconLabel = icon != null && !isCount && !isIconOnly && !hasAvatar;
  const showDot = isStatus && dot;
  const isWrap = wrap && !hasAvatar;
  const lineClasses = (isStatus ? badgeWrapStatusLineClasses : badgeWrapIconLineClasses)[size];
  const surface = isStatus ? badgeStatusSurfaceClasses[status] : badgeSurfaceClasses(variant, emphasis);

  if (isCount) {
    return (
      <span
        {...domProps}
        ref={ref}
        id={id}
        className={cn(
          badgeBaseClasses,
          surface,
          badgeCountSizeClasses[size],
          textSize === "sm" && badgeTextSizeSmClasses[size],
          className,
        )}
        data-variant={variant}
        data-size={size}
        data-emphasis={emphasis}
        data-pattern="count"
      >
        {count}
      </span>
    );
  }

  if (isIconOnly) {
    const named = label != null && label !== "";
    const chip = (
      <span
        {...domProps}
        ref={ref}
        id={id}
        className={cn(badgeBaseClasses, surface, badgeIconOnlySizeClasses[size], className)}
        data-variant={variant}
        data-size={size}
        data-emphasis={emphasis}
        data-pattern="icon-only"
        role={named ? "img" : undefined}
        aria-label={named ? label : undefined}
        aria-hidden={named ? undefined : true}
      >
        <BadgeIcon size={badgeIconOnlyGlyphSize[size]}>{icon}</BadgeIcon>
      </span>
    );
    if (!named || tooltip === false) return chip;
    const placement = tooltip === true ? {} : tooltip;
    return (
      <Tooltip repeatsTriggerName>
        <Tooltip.Trigger render={chip} />
        <Tooltip.Content
          side={placement.side ?? "bottom"}
          align={placement.align ?? "end"}
          arrow={placement.arrow ?? false}
        >
          {label}
        </Tooltip.Content>
      </Tooltip>
    );
  }

  const statusDot = showDot ? (
    <span
      className={cn(
        badgeStatusDotClasses,
        badgeStatusDotToneClasses[status],
        status === "active" && badgeStatusDotPulseClass,
      )}
      data-pulsing={status === "active" ? "" : undefined}
      aria-hidden
    />
  ) : null;

  return (
    <BadgeLabel
      {...domProps}
      ref={ref}
      render={render}
      id={id}
      className={cn(
        isWrap ? badgeWrapBaseClasses : badgeBaseClasses,
        surface,
        isStatus
          ? (isWrap ? badgeWrapStatusSizeClasses : badgeStatusSizeClasses)[size]
          : hasAvatar
            ? badgeAvatarLabelSizeClasses[size]
            : isWrap
              ? badgeWrapLabelSizeClasses[size]
              : badgeLabelSizeClasses[size],
        !isStatus && isIconLabel && badgeIconGapClasses[size],
        textSize === "sm" && badgeTextSizeSmClasses[size],
        mono && badgeMonoClasses[size],
        render != null && badgeInteractiveClasses,
        render != null && emphasis === "outline" && badgeInteractiveOutlineClasses,
        className,
      )}
      data-variant={variant}
      data-size={size}
      data-emphasis={isStatus ? "muted" : emphasis}
      data-pattern={isStatus ? "status" : hasAvatar ? "avatar" : isIconLabel ? "icon" : "label"}
      data-mono={mono ? "" : undefined}
      data-text-size={textSize === "sm" ? "sm" : undefined}
      data-status={isStatus ? status : undefined}
      data-wrap={isWrap ? "" : undefined}
    >
      {hasAvatar && avatar != null ? (
        <Avatar name={avatar.alt} src={avatar.src} size={badgeAvatarSize[size]} />
      ) : null}
      {statusDot != null && isWrap ? <span className={lineClasses}>{statusDot}</span> : statusDot}
      {isIconLabel && isWrap ? (
        <span className={lineClasses}>
          <BadgeIcon size={size}>{icon}</BadgeIcon>
        </span>
      ) : isIconLabel ? (
        <BadgeIcon size={size}>{icon}</BadgeIcon>
      ) : null}
      {isWrap ? <span className={badgeWrapTextClasses}>{children}</span> : children}
    </BadgeLabel>
  );
});
