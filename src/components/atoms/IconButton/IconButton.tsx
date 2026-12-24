import { useDelayedLoading } from "../../../lib/useDelayedLoading";
import { useRender } from "@base-ui/react/use-render";
import { forwardRef, type ButtonHTMLAttributes, type ReactElement } from "react";
import { cn } from "../../../lib/cn";
import { ButtonIcon } from "../Button/ButtonIcon";
import { ButtonSpinner } from "../Button/ButtonSpinner";
import {
  buttonBaseClasses,
  buttonRoleClasses,
  buttonScale,
  iconButtonSizeClasses,
  type ButtonPhoneSize,
  type ButtonRole,
  type IconButtonSize,
} from "../Button/buttonStyles";
import { tapAreaAlwaysClasses, tapAreaIconClasses } from "../../../lib/tapArea";
import {
  iconButtonExpandedStyle,
  iconButtonFabClasses,
  iconButtonInsetFocusClasses,
  iconButtonInsetHitClasses,
  iconButtonInsetIconSizeClasses,
  iconButtonMutedToneClasses,
  iconButtonOnPictureClasses,
  iconButtonOpenSignSizeClasses,
  iconButtonPressedClasses,
  iconButtonShapeClass,
} from "./iconButtonStyles";

export type { ButtonRole, IconButtonSize } from "../Button/buttonStyles";
export { buttonRoles } from "../Button/buttonStyles";

export type IconButtonInsetSize = "sm" | "md" | "lg";

/** Layout-only — not for colors, borders, or typography overrides. */
export type IconButtonLayoutClassName = string;

export type IconButtonTone = "default" | "muted";

/** `surface`: the surface circle of **Badge** `emphasis="surface"`, for a button on a picture. */
export type IconButtonEmphasis = "default" | "surface";

export interface IconButtonProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "aria-label" | "children" | "className" | "role" | "size" | "title"
  > {
  /** Lucide icon — `import { … } from "lucide-react"`. */
  icon: ReactElement;
  /** Required — specific action name for screen readers (e.g. "Delete conversation"). */
  "aria-label": string;
  /** Action role. Default: `ghost` (toolbars). FAB pattern forces `primary`. */
  role?: ButtonRole;
  /**
   * Glyph colour of the `ghost` role. `muted`: the secondary text colour at rest (an always-visible
   * edit pencil), the ink on hover and press. Default `default`. Ghost only; not with `fab`.
   */
  tone?: IconButtonTone;
  /**
   * `surface`: the button on a picture, in every theme: the circle, ink and glyph of the icon **Badge**
   * `emphasis="surface"`, a hover and a press on top of it, and a two-tone focus ring that stands out on any picture.
   * It replaces the look of `role`. Not with `fab`, `inset`, `pressed` or `tone`. Default `default`.
   */
  emphasis?: IconButtonEmphasis;
  /**
   * Toolbar / FAB size — or inset dismiss tier when `inset` is set. Default: `md`. `2xs` is for `emphasis="surface"`
   * only: the 24px circle with a 14px glyph of **Badge** `iconOnly` `size="md"`, with a 44 × 44px target for a mouse
   * and a finger. Keep it 10px or more from the picture's edge and 20px or more from another control.
   */
  size?: IconButtonSize | IconButtonInsetSize | "2xs";
  /**
   * The size below 640px, in place of `size`: `md` draws the whole 44px circle there. For a small button inside a
   * card, which should be a full touch height on a phone. Not for a card's header, and not with `inset`.
   */
  phone?: ButtonPhoneSize;
  /** Inset dismiss — compact hit target for chip innards; `size` uses sm | md | lg inset scale. */
  inset?: boolean;
  /** Native tooltip for sighted users — defaults to `aria-label`. Pass `""` to suppress. */
  title?: string;
  /** FAB pattern — primary fill + elevated shadow. */
  fab?: boolean;
  /** Shows spinner instead of icon — async feedback. */
  loading?: boolean;
  /**
   * Toggle pattern — the on/off state of a toggle such as a vote. Sets `aria-pressed`, and the
   * selected fill while `true`. Omit for a plain action. Not with `fab` or `inset`.
   */
  pressed?: boolean;
  /**
   * Don't disable an icon button in WhatMatters work (Buttons rule U6): it has nowhere to show why. Hide
   * the action while it isn't available, or leave it enabled and explain on press (a toast or inline
   * message). Kept for parity with Button; it stays focusable through `aria-disabled`.
   */
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  /**
   * Compose IconButton chrome onto another element (Base UI `render`) — e.g.
   * `render={<a href="/" />}` for a circular brand mark. Not with `fab` or `inset`.
   * `disabled` maps to `aria-disabled` on non-button elements.
   */
  render?: ReactElement;
  className?: IconButtonLayoutClassName;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLButtonElement>;
  "aria-current"?: React.AriaAttributes["aria-current"];
  "aria-haspopup"?: boolean | "menu" | "dialog" | "listbox" | "tree" | "grid";
  "aria-expanded"?: boolean;
  "aria-controls"?: string;
  id?: string;
  name?: string;
  form?: string;
}

function assertIconButtonPattern(
  props: Pick<IconButtonProps, "fab" | "role" | "render" | "inset" | "pressed" | "tone" | "emphasis" | "size">,
) {
  if (props.tone === "muted" && (props.fab || (props.role != null && props.role !== "ghost"))) {
    console.warn("[WMDS IconButton] `tone=\"muted\"` is for the ghost role — omit `role` and `fab`.");
  }
  if (props.emphasis === "surface" && (props.fab || props.inset || props.pressed !== undefined || props.tone === "muted")) {
    console.warn("[WMDS IconButton] `emphasis=\"surface\"` is one look — omit `fab`, `inset`, `pressed` and `tone`.");
  }
  if (props.size === "2xs" && props.emphasis !== "surface") {
    console.warn("[WMDS IconButton] `size=\"2xs\"` is for `emphasis=\"surface\"` (a button on a picture).");
  }
  if (props.fab && props.role != null && props.role !== "primary") {
    console.warn("[WMDS IconButton] `fab` uses primary role — omit `role` or set `primary`.");
  }
  if (props.render != null && (props.fab || props.inset)) {
    console.warn("[WMDS IconButton] `render` is not supported with `fab` or `inset`.");
  }
  if (props.pressed !== undefined && (props.fab || props.inset)) {
    console.warn("[WMDS IconButton] `pressed` (toggle) is not supported with `fab` or `inset`.");
  }
}

/**
 * Icon-only action control — circular hit target; **`aria-label` required**.
 * Use when space is tight and the icon is universally understood; otherwise use `Button` with a label.
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  {
    icon,
    "aria-label": ariaLabel,
    role: roleProp,
    tone = "default",
    emphasis = "default",
    size = "md",
    phone,
    inset = false,
    title,
    fab = false,
    loading = false,
    pressed,
    disabled,
    type = "button",
    render,
    className,
    onClick,
    onKeyDown,
    "aria-current": ariaCurrent,
    "aria-haspopup": ariaHasPopup,
    "aria-expanded": ariaExpanded,
    "aria-controls": ariaControls,
    id,
    name,
    form,
    ...buttonProps
  },
  ref,
) {
  assertIconButtonPattern({ fab, role: roleProp, render, inset, pressed, tone, emphasis, size });

  const role = fab ? "primary" : (roleProp ?? "ghost");
  const isDisabled = disabled || loading;
  // Loading states Y7: the spinner waits 400ms and stays at least 400ms; busy and blocked from the start.
  const spinnerShown = useDelayedLoading(loading);
  // Loading keeps the button focusable: native `disabled` would drop keyboard focus to <body>.
  // `aria-disabled` plus this guard block activation instead.
  // Disabled behaves the same way (Buttons rule U6): it stays in the tab order and ignores presses.
  const isBusyDisabled = isDisabled;
  const guardedClick: React.MouseEventHandler<HTMLButtonElement> | undefined = isBusyDisabled
    ? (event) => {
        event.preventDefault();
        event.stopPropagation();
      }
    : onClick;
  const tooltip = title === undefined ? ariaLabel : title;
  const insetSize = inset ? (size as IconButtonInsetSize) : null;
  const openSign = size === "2xs";
  const scale = buttonScale(openSign ? "xs" : (size as IconButtonSize), inset ? undefined : phone);
  const hitClass = inset
    ? iconButtonInsetHitClasses[insetSize ?? "md"]
    : openSign
      ? iconButtonOpenSignSizeClasses
      : iconButtonSizeClasses[scale];

  const classNameMerged = cn(
    buttonBaseClasses,
    "justify-center",
    pressed === true
      ? iconButtonPressedClasses
      : tone === "muted" && role === "ghost"
        ? iconButtonMutedToneClasses
        : buttonRoleClasses[role],
    hitClass,
    !inset && (size === "xs" || size === "sm") && tapAreaIconClasses,
    openSign && tapAreaAlwaysClasses,
    emphasis === "surface" && iconButtonOnPictureClasses,
    iconButtonShapeClass,
    inset && iconButtonInsetFocusClasses,
    fab && iconButtonFabClasses,
    className,
  );

  const content = spinnerShown ? (
    <ButtonSpinner size={inset ? "xs" : scale} />
  ) : inset ? (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center text-inherit [&>svg]:size-full",
        iconButtonInsetIconSizeClasses[insetSize ?? "md"],
      )}
      aria-hidden
    >
      {icon}
    </span>
  ) : (
    <ButtonIcon size={scale}>{icon}</ButtonIcon>
  );

  return useRender({
    render,
    ref,
    defaultTagName: "button",
    props: render
      ? {
          ...buttonProps,
          className: classNameMerged,
          "aria-label": ariaLabel,
          "aria-current": ariaCurrent,
          "aria-haspopup": ariaHasPopup,
          "aria-expanded": ariaExpanded,
          "aria-controls": ariaControls,
          "aria-pressed": pressed ?? buttonProps["aria-pressed"],
          "data-pressed": pressed === true ? "" : undefined,
          "aria-busy": loading || undefined,
          "aria-disabled": isDisabled ? true : undefined,
          "data-disabled": isDisabled ? "" : undefined,
          "data-role": role,
          "data-tone": tone === "muted" ? "muted" : undefined,
          "data-emphasis": emphasis === "surface" ? "surface" : undefined,
          "data-size": size,
          "data-phone": inset ? undefined : phone,
          "data-pattern": fab ? "fab" : inset ? "inset" : "icon",
          "data-loading": loading || undefined,
          title: tooltip === "" ? undefined : tooltip,
          onClick: guardedClick,
          onKeyDown,
          id,
          name,
          form,
          style: ariaExpanded && role === "ghost" ? iconButtonExpandedStyle : undefined,
          children: content,
        }
      : {
          ...buttonProps,
          className: classNameMerged,
          type,
          "aria-disabled": isBusyDisabled || undefined,
          "data-disabled": isDisabled ? "" : undefined,
          "aria-busy": loading || undefined,
          "aria-label": ariaLabel,
          "aria-current": ariaCurrent,
          "aria-haspopup": ariaHasPopup,
          "aria-expanded": ariaExpanded,
          "aria-controls": ariaControls,
          "aria-pressed": pressed ?? buttonProps["aria-pressed"],
          "data-pressed": pressed === true ? "" : undefined,
          title: tooltip === "" ? undefined : tooltip,
          onClick: guardedClick,
          onKeyDown,
          id,
          name,
          form,
          style: ariaExpanded && role === "ghost" ? iconButtonExpandedStyle : undefined,
          "data-role": role,
          "data-tone": tone === "muted" ? "muted" : undefined,
          "data-emphasis": emphasis === "surface" ? "surface" : undefined,
          "data-size": size,
          "data-phone": inset ? undefined : phone,
          "data-pattern": fab ? "fab" : inset ? "inset" : "icon",
          "data-loading": loading || undefined,
          children: content,
        },
  });
});
