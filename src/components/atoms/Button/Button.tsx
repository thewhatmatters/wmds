import { useRender } from "@base-ui/react/use-render";
import { SquareArrowOutUpRight } from "lucide-react";
import {
  forwardRef,
  useId,
  useState,
  type ButtonHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";
import { cn } from "../../../lib/cn";
import { ButtonBadge } from "./ButtonBadge";
import { ButtonIcon } from "./ButtonIcon";
import { ButtonStatusAnnouncer, ButtonStatusFace, ButtonStatusLayer, ButtonStatusOver } from "./ButtonStatusFace";
import { getStatusPaint, getStatusShellClass } from "./buttonStatusMotion";
import {
  buttonStatusIconGapClasses,
  buttonStatusSizeClasses,
  buttonStatusTapOverflowClasses,
  buttonStatusWrapSizeClasses,
  resolveStatusLabels,
  restingLabelText,
  type ButtonStatus,
} from "./buttonStatusStyles";
import {
  buttonAlignClasses,
  buttonBaseClasses,
  buttonLayeredClasses,
  buttonLayeredIconColumnClasses,
  buttonDisabledReasonClasses,
  buttonEndIconSquareClasses,
  buttonExternalIconClasses,
  buttonOutlineQuietClasses,
  buttonRowWidthClasses,
  buttonMonoLabelClasses,
  buttonPillClass,
  buttonRoleClasses,
  buttonScale,
  buttonNavLayoutClasses,
  buttonNavStateClasses,
  buttonRowBaseClasses,
  buttonRowLayoutClasses,
  buttonSizeClasses,
  buttonWrapLabelClasses,
  buttonWrapSizeClasses,
  type ButtonAlign,
  type ButtonEmphasis,
  type ButtonLayout,
  type ButtonPhoneSize,
  type ButtonRole,
  type ButtonSize,
  type ButtonWidth,
} from "./buttonStyles";
import { tapAreaHeightClasses, tapAreaSpanClasses } from "../../../lib/tapArea";

export type { ButtonAlign, ButtonEmphasis, ButtonLayout, ButtonPhoneSize, ButtonRole, ButtonSize, ButtonWidth } from "./buttonStyles";
export { buttonAligns, buttonEmphases, buttonLayouts, buttonRoles, buttonWidths } from "./buttonStyles";
export type { ButtonStatus } from "./buttonStatusStyles";
export { buttonStatusHoldMs, defaultStatusLabels, getNextButtonStatus } from "./buttonStatusStyles";

/** Layout-only — not for colors, borders, or typography overrides. */
export type ButtonLayoutClassName = string;

/** How `endIcon` is drawn — on the accent square (default) or the glyph alone. */
export type ButtonEndIconAppearance = "square" | "plain";

export interface ButtonProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "children" | "className" | "role" | "size"
  > {
  /** Button label. */
  children: ReactNode;
  /**
   * Action role — primary, secondary, ghost, destructive, inverse, outline, or inverse-outline (on-brand hairline). Default: `primary`.
   * On a page background the secondary level is `outline` (a 3:1 edge, Buttons U1/U4); the filled `secondary` pill
   * sits near 1:1 against the page.
   */
  role?: ButtonRole;
  /** `pill` (default) or `row` — flat full-width lines for detail / settings rows. */
  layout?: ButtonLayout;
  /**
   * `layout="row"` only. `fill` (default) spans the container with label and value pushed apart;
   * `hug` sizes the row to its content with a tight gap — e.g. an inline disclosure trigger.
   */
  width?: ButtonWidth;
  /**
   * Pill content alignment. `center` (default); `start` left-aligns the label — full-width
   * suggestion or choice pills. Size the pill with `className` (`w-full`).
   */
  align?: ButtonAlign;
  /**
   * `role="outline"` only. `strong` (default) is the `border-fg` hairline; `quiet` uses the
   * `border-border` hairline for secondary choices such as follow-up suggestions.
   */
  emphasis?: ButtonEmphasis;
  /** Height: `xs` 28px, `sm` 36px, `md` 44px (default), `lg` 48px. On touch `xs` and `sm` take taps 44px high. */
  size?: ButtonSize;
  /**
   * The size below 640px, in place of `size`: `md` draws the whole 44px button there (its height, padding, text and
   * icon). For a small button inside a card, which should be a full touch height on a phone. Pill buttons only.
   */
  phone?: ButtonPhoneSize;
  /**
   * A button that may be narrow (a phone at 200% text): the side padding gives way and the label wraps between
   * words, centred, instead of breaking inside a word or being cut. The pill keeps its height as a least height.
   * With `status`, every status label wraps and the pill keeps one size through all of them.
   * Pill action buttons only (not `icon`-only, `count` or `layout="row"`).
   */
  wrap?: boolean;
  /**
   * Disabled (Buttons rule U6): stays in the tab order (`aria-disabled`), ignores presses, dims to 70%
   * with no hover or press feedback. Prefer an enabled button that explains the error on submit.
   */
  disabled?: boolean;
  /**
   * Why it's disabled, shown beside the button (`type-supporting`, muted) and read with it
   * (`aria-describedby`). Renders only while `disabled`. Pill, row and nav layouts.
   */
  disabledReason?: ReactNode;
  type?: "button" | "submit" | "reset";
  /**
   * Async / submit morph — whole pill animates idle → loading → success → error.
   * [Motion multi-state badge](https://motion.dev/examples/react-multi-state-badge).
   * With `icon`, the status glyphs morph out of the icon (a copy button's Copy glyph turns into the
   * check). Mutually exclusive with `count`, `endIcon`, `mono`, and `external`.
   * With `render={<a href />}` it stays that link in every status: the same element, and a press while it waits does
   * not leave the page.
   * Leave it out at rest and pass it while saving: the button is the same element throughout, keeps the focus, and is
   * never smaller than at rest.
   */
  status?: ButtonStatus;
  statusLabels?: Partial<Record<ButtonStatus, string>>;
  /**
   * Change it to announce the same status again — a second copy while "Copied" still shows. The polite
   * status beside the button re-inserts its words for each new key. Leave it out otherwise.
   */
  statusKey?: string | number;
  /** When true, error state is non-interactive. Default: clickable for retry. */
  disableOnError?: boolean;
  /** Leading Lucide icon — `import { … } from "lucide-react"`. With `status`, it morphs into the status glyph. */
  icon?: ReactElement;
  /** Trailing numeric count (inbox / notifications). Not combinable with `status`. */
  count?: number;
  /**
   * Mono uppercase label. Pairs with `role="outline"` for an eyebrow action.
   * Not with `status`.
   */
  mono?: boolean;
  /**
   * Trailing Lucide glyph on a filled accent square. Not with `status`, `count`,
   * or `layout="row"` / `layout="nav"`.
   */
  endIcon?: ReactElement;
  /**
   * How `endIcon` is drawn. `square` (default) puts the glyph on the filled accent square; `plain` draws the
   * glyph alone after the label in the label's colour, at the leading `icon` size — an arrow after "See the kit".
   */
  endIconAppearance?: ButtonEndIconAppearance;
  /** Inset nav row — `layout="nav"` only. Sets quiet selected fill + `aria-current`. */
  selected?: boolean;
  /**
   * Compose Button chrome onto another element (Base UI `render`) — e.g.
   * `render={<a href="/docs" />}` for navigation links. `pill` and `nav` layouts; with `status` on a pill only.
   * `disabled` maps to `aria-disabled` on non-button elements. Put `onClick` on the Button, not on the element: one on
   * the element also runs while the button is disabled or waits.
   */
  render?: ReactElement;
  /**
   * With `render={<a href />}` to another site: shows the trailing external icon **TextLink** uses and
   * opens in the same tab (Links K9). Add `newTab` to open a new tab. Not with `status`.
   */
  external?: boolean;
  /**
   * `external` only — opt in to a new tab (`target="_blank"`, a safe `rel`); adds "(opens in a new tab)"
   * to the accessible name. Only when leaving would lose the reader's work.
   */
  newTab?: boolean;
  /** `external` only — `false` drops the trailing icon. */
  externalIcon?: boolean;
  /** Layout-only: width, margin, flex placement. */
  className?: ButtonLayoutClassName;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  "aria-label"?: string;
  "aria-pressed"?: boolean;
  "aria-keyshortcuts"?: string;
  id?: string;
  name?: string;
  form?: string;
}

function assertActionPattern(
  props: Pick<
    ButtonProps,
    | "status"
    | "icon"
    | "count"
    | "layout"
    | "render"
    | "endIcon"
    | "mono"
    | "width"
    | "align"
    | "emphasis"
    | "role"
    | "external"
  >,
) {
  if (props.external && (props.render == null || props.layout !== "pill")) {
    console.warn('[WMDS Button] `external` needs `render={<a href />}` on a pill button.');
  }
  if (props.external && props.endIcon != null) {
    console.warn("[WMDS Button] `external` is mutually exclusive with `endIcon`.");
  }
  if (props.external && props.status != null) {
    console.warn("[WMDS Button] `external` is mutually exclusive with `status`.");
  }
  if (props.width != null && props.layout !== "row") {
    console.warn('[WMDS Button] `width` applies to `layout="row"` only.');
  }
  if (props.align != null && (props.layout === "row" || props.layout === "nav")) {
    console.warn('[WMDS Button] `align` applies to pill buttons only.');
  }
  if (props.emphasis != null && props.role !== "outline") {
    console.warn('[WMDS Button] `emphasis` applies to `role="outline"` only.');
  }

  if (
    (props.layout === "row" || props.layout === "nav") &&
    (props.status != null || props.icon != null || props.count != null || props.endIcon != null || props.mono)
  ) {
    console.warn(
      `[WMDS Button] \`layout="${props.layout}"\` is mutually exclusive with \`status\`, \`icon\`, \`count\`, \`endIcon\`, and \`mono\`.`,
    );
  }

  if (props.status != null) {
    if (props.count != null || props.endIcon != null || props.mono) {
      console.warn("[WMDS Button] `status` is mutually exclusive with `count`, `endIcon`, and `mono`.");
    }
  }

  if (props.endIcon != null && props.count != null) {
    console.warn("[WMDS Button] `endIcon` is mutually exclusive with `count`.");
  }

  if (props.render != null && props.layout === "row") {
    console.warn("[WMDS Button] `render` is supported on `layout=\"pill\"` and `layout=\"nav\"` only.");
  }
}

interface ButtonPillProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className" | "role"> {
  render?: ReactElement;
  /** A `status` in progress: ignores presses and stays focusable, like `disabled`, at full strength. */
  busy?: boolean;
  className: string;
  children: ReactNode;
  "data-role": ButtonRole;
  "data-size": ButtonSize;
  "data-status"?: ButtonStatus;
}

/** Swallows a press on a disabled button or link: no submit, no navigation, no handler. */
function preventActivation(event: React.MouseEvent) {
  event.preventDefault();
  event.stopPropagation();
}

/** Nav row — a `<button>` by default, or the same chrome on `render` (an `<a>` or a router link). */
const ButtonNav = forwardRef<HTMLButtonElement, ButtonPillProps>(function ButtonNav(
  { render, type, disabled, ...props },
  ref,
) {
  return useRender({
    render,
    ref,
    defaultTagName: "button",
    // Disabled stays in the tab order (Buttons rule U6): `aria-disabled` plus a click guard, never
    // native `disabled`, which would drop keyboard focus and hide the reason from screen readers.
    props: {
      ...props,
      ...(render ? null : { type }),
      "aria-disabled": disabled ? true : undefined,
      "data-disabled": disabled ? "" : undefined,
      onClick: disabled ? preventActivation : props.onClick,
    },
  });
});

/** Pill shell — a `<button>` by default, or Button chrome composed onto `render` (Base UI). */
const ButtonPill = forwardRef<HTMLButtonElement, ButtonPillProps>(function ButtonPill(
  { render, type, disabled, busy, ...props },
  ref,
) {
  return useRender({
    render,
    ref,
    defaultTagName: "button",
    // Disabled stays in the tab order (Buttons rule U6): `aria-disabled` plus a click guard, never
    // native `disabled`, which would drop keyboard focus and hide the reason from screen readers.
    props: {
      ...props,
      ...(render ? null : { type }),
      "aria-disabled": disabled || busy ? true : undefined,
      "aria-busy": props["data-status"] === "loading" ? true : props["aria-busy"],
      "data-disabled": disabled ? "" : undefined,
      onClick: disabled || busy ? preventActivation : props.onClick,
    },
  });
});

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({
    children,
    role = "primary",
    layout = "pill",
    width,
    align,
    emphasis,
    size = "md",
    phone,
    wrap = false,
    disabled,
    disabledReason,
    type = "button",
    status,
    statusLabels,
    statusKey,
    disableOnError,
    icon,
    count,
    mono = false,
    endIcon,
    endIconAppearance = "square",
    selected = false,
    render,
    external = false,
    newTab = false,
    externalIcon = true,
    className,
    onClick,
    "aria-label": ariaLabel,
    "aria-pressed": ariaPressed,
    "aria-keyshortcuts": ariaKeyShortcuts,
    id,
    name,
    form,
    ...buttonProps
  }, ref) {
  assertActionPattern({ status, icon, count, layout, render, endIcon, mono, width, align, emphasis, role, external });
  const reasonId = useId();
  const showReason = Boolean(disabled) && disabledReason != null && status == null;
  const describedBy =
    [buttonProps["aria-describedby"], showReason ? reasonId : undefined].filter(Boolean).join(" ") || undefined;
  // One shape with and without the reason, so the button is the same element (and keeps the focus) through both.
  const withReason = (button: ReactElement) => (
    <>
      {button}
      {showReason ? (
        <span id={reasonId} className={buttonDisabledReasonClasses} data-disabled-reason="">
          {disabledReason}
        </span>
      ) : null}
    </>
  );
  // A button that rests without a `status` and takes one while it saves keeps the box it rests in.
  const [held, setHeld] = useState(status == null);
  if (status == null && !held) setHeld(true);
  // The label it rests with holds its place under a status, even when the app changes the label too while it saves
  // ("Disconnect" to "Disconnecting…").
  const label = status != null ? (statusLabels?.idle ?? children) : children;
  const atRest = status == null || status === "idle";
  const [restLabel, setRestLabel] = useState<ReactNode>(() => label);
  if (atRest && !Object.is(restLabel, label)) setRestLabel(() => label);

  if (layout === "row" && status == null) {
    return withReason(
      <button
        {...buttonProps}
        ref={ref}
        type={type}
        aria-disabled={disabled || undefined}
        data-disabled={disabled ? "" : undefined}
        onClick={disabled ? preventActivation : onClick}
        aria-label={ariaLabel}
        aria-pressed={ariaPressed}
        aria-keyshortcuts={ariaKeyShortcuts}
        aria-describedby={describedBy}
        id={id}
        name={name}
        form={form}
        className={cn(
          buttonRowBaseClasses,
          buttonRoleClasses[role],
          buttonRowLayoutClasses,
          buttonRowWidthClasses[width ?? "fill"],
          className,
        )}
        data-role={role}
        data-layout="row"
        data-width={width ?? "fill"}
      >
        {children}
      </button>,
    );
  }

  if (layout === "nav" && status == null) {
    return withReason(
      <ButtonNav
        {...buttonProps}
        ref={ref}
        render={render}
        type={type}
        disabled={disabled}
        onClick={onClick}
        aria-label={ariaLabel}
        aria-pressed={ariaPressed}
        aria-keyshortcuts={ariaKeyShortcuts}
        aria-current={selected ? "page" : undefined}
        aria-describedby={describedBy}
        id={id}
        name={name}
        form={form}
        className={cn(
          buttonRowBaseClasses,
          buttonNavLayoutClasses,
          buttonNavStateClasses(selected),
          className,
        )}
        data-role={role}
        data-size={size}
        data-layout="nav"
        data-selected={selected ? "" : undefined}
      >
        {children}
      </ButtonNav>,
    );
  }

  const scale = buttonScale(size, phone);
  const small = size === "xs" || size === "sm";
  // Always with a status, `wrap` uses both pseudo-elements for its padding: the touch layer is an element there.
  const tapSpan = small && status != null && wrap && !held;
  const isExternal = external && render != null;
  const opensNewTab = isExternal && newTab;
  const labels = status != null ? resolveStatusLabels(statusLabels) : null;
  const resting = atRest ? label : restLabel;
  const restingText = held ? null : restingLabelText(resting);
  // The resting label stays in the button under the status, unless text and status morph into each other.
  const layered = status != null && restingText == null;
  const covered = layered && status !== "idle";
  // Such a changed label is not drawn (the status is); it never changes the button's size.
  const changed = atRest || restingLabelText(label) === restingLabelText(resting) ? null : restingLabelText(label);
  if (status === "loading" && statusLabels?.loading == null) {
    console.warn('[WMDS Button] `status="loading"` without `statusLabels.loading`: say what is happening ("Saving…").');
  }
  // Busy states keep the button focusable: `aria-disabled` plus the click guard, never native `disabled`, which would
  // drop keyboard focus to <body> mid-submit.
  const busy = status === "loading" || (status === "error" && Boolean(disableOnError));

  // What stands after the label. Under a status it is out of sight and holds its place.
  const trailing = (
    <>
      {endIcon ? (
        endIconAppearance === "plain" ? (
          <ButtonIcon size={scale}>{endIcon}</ButtonIcon>
        ) : (
          <span className={buttonEndIconSquareClasses}>
            <ButtonIcon size="xs">{endIcon}</ButtonIcon>
          </span>
        )
      ) : null}
      {count != null ? <ButtonBadge value={count} /> : null}
    </>
  );

  // The same component in the same place with and without `status`: one element from rest to saving, failed and saved,
  // so the focus stays on it and nothing around it is laid out without it.
  return (
    <>
      <ButtonPill
        {...buttonProps}
        {...(opensNewTab ? { target: "_blank", rel: "noopener noreferrer" } : null)}
        ref={ref}
        // A `row` or `nav` with a `status` (not supported, it warns) is a plain button here, as it was.
        render={layout === "pill" ? render : undefined}
        type={type}
        disabled={disabled}
        busy={busy}
        onClick={onClick}
        aria-label={ariaLabel}
        aria-pressed={ariaPressed}
        aria-keyshortcuts={ariaKeyShortcuts}
        aria-describedby={describedBy}
        id={id}
        name={name}
        form={form}
        style={status != null ? { ...buttonProps.style, ...getStatusPaint(status, role) } : buttonProps.style}
        className={
          status != null
            ? cn(
                held
                  ? cn(
                      // As it rests: the status lies over it. Zero specificity, so a `className` still places the button.
                      buttonBaseClasses,
                      buttonAlignClasses[align ?? "center"],
                      "gap-2 [:where(&)]:relative",
                      wrap ? buttonWrapSizeClasses[scale] : buttonSizeClasses[scale],
                      // Cuts like `hidden`, but the button still never narrows past its resting label.
                      "overflow-clip",
                      small && "pointer-coarse:overflow-y-visible",
                    )
                  : cn(
                      layered
                        ? cn(
                            buttonLayeredClasses,
                            icon != null && buttonLayeredIconColumnClasses[scale],
                            buttonStatusIconGapClasses[scale],
                          )
                        : cn(buttonBaseClasses, "justify-center"),
                      wrap ? buttonStatusWrapSizeClasses[scale] : buttonStatusSizeClasses[scale],
                      "overflow-hidden",
                      small && buttonStatusTapOverflowClasses,
                    ),
                tapSpan ? "pointer-coarse:[:where(&)]:relative" : small && tapAreaHeightClasses,
                buttonPillClass,
                getStatusShellClass(status, role, emphasis),
                // Busy, not disabled: keep the full fill (Y8). aria-disabled would otherwise dim it to 70%, which reads
                // as "can't press this" and drops the label under 4.5:1.
                busy && !disabled && "aria-disabled:!opacity-100",
                className,
              )
            : cn(
                buttonBaseClasses,
                buttonAlignClasses[align ?? "center"],
                role === "outline" && emphasis === "quiet" ? buttonOutlineQuietClasses : buttonRoleClasses[role],
                wrap ? buttonWrapSizeClasses[scale] : buttonSizeClasses[scale],
                small && tapAreaHeightClasses,
                buttonPillClass,
                "gap-2",
                className,
              )
        }
        data-role={role}
        data-size={size}
        data-phone={phone}
        data-wrap={wrap ? "" : undefined}
        data-status={status}
        data-align={align}
        data-emphasis={role === "outline" ? (emphasis ?? "strong") : undefined}
        data-mono={mono ? "" : undefined}
        data-end-icon={endIcon ? endIconAppearance : undefined}
        data-external={isExternal ? "" : undefined}
      >
        {status != null && labels != null && restingText != null ? (
          <ButtonStatusFace status={status} labels={labels} text={restingText} changed={changed} size={scale} icon={icon} wrap={wrap} />
        ) : (
          <>
            {icon ? (
              <ButtonIcon size={scale} className={cn(layered && !held && "col-start-1 row-start-1", covered && "invisible") || undefined}>
                {icon}
              </ButtonIcon>
            ) : null}
            <span
              aria-hidden={covered || undefined}
              data-button-status-copy={layered ? "idle" : undefined}
              className={
                cn(
                  mono && buttonMonoLabelClasses,
                  wrap && buttonWrapLabelClasses,
                  layered && !held && (icon != null ? "col-start-2 row-start-1" : "col-start-1 row-start-1"),
                  layered && !held && !wrap && "whitespace-nowrap",
                  covered && "invisible",
                ) || undefined
              }
            >
              {resting}
              {opensNewTab ? <span className="sr-only"> (opens in a new tab)</span> : null}
            </span>
            {status != null && labels != null && held ? <ButtonStatusOver status={status} labels={labels} size={scale} /> : null}
            {status != null && labels != null && !held ? (
              <ButtonStatusLayer
                status={status}
                labels={labels}
                changed={changed}
                hasIcon={icon != null}
                size={scale}
                wrap={wrap}
              />
            ) : null}
            {isExternal && externalIcon ? (
              <SquareArrowOutUpRight className={buttonExternalIconClasses} strokeWidth={2} aria-hidden />
            ) : null}
            {/* Out of sight under a status, in their place. */}
            {status == null ? trailing : null}
            {status != null && held ? <span className={cn("contents", covered && "invisible")}>{trailing}</span> : null}
          </>
        )}
        {tapSpan ? <span aria-hidden className={tapAreaSpanClasses} /> : null}
      </ButtonPill>
      {status != null && labels != null ? (
        <ButtonStatusAnnouncer status={status} statusKey={statusKey} label={status === "idle" ? "" : labels[status]} />
      ) : null}
      {showReason ? (
        <span id={reasonId} className={buttonDisabledReasonClasses} data-disabled-reason="">
          {disabledReason}
        </span>
      ) : null}
    </>
  );
});
