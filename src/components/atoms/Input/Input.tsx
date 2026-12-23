import {
  forwardRef,
  useCallback,
  useId,
  useRef,
  type MouseEvent,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";
import { cn } from "../../../lib/cn";
import { typographyClass } from "../../../lib/typography";
import { InputStatusBanner, warnStatusWithoutMessage } from "../inputShared/InputStatusBanner";
import { InputTrailingAffordance } from "../inputShared/InputTrailingAffordance";
import {
  inputAffixClasses,
  inputAffixFieldClasses,
  inputAffixFocusRingColorClasses,
  inputAffixIconClasses,
  inputAffixShellClasses,
  inputAffixShellSizeClasses,
  inputAffixTextClasses,
  inputAffixTrailingClasses,
  inputAttachedFieldClasses,
  inputAttachedInputClasses,
  inputBaseClasses,
  inputCompoundInnerFieldClassesFor,
  inputCompoundShellClassesFor,
  inputControlStackClasses,
  inputDisabledClasses,
  inputDisabledLabelClasses,
  inputEndActionAndStatusGapClasses,
  inputEndActionGapClasses,
  inputEndActionWrapperClasses,
  inputEndBadgeAndStatusGapClasses,
  inputEndBadgeGapClasses,
  inputEndBadgeWrapperClasses,
  inputFieldStackClasses,
  inputIconGapClasses,
  inputIconPositionClasses,
  inputLabelEndClasses,
  inputLabelRowClasses,
  inputIconSizeClasses,
  inputInlineClasses,
  inputMonoFaceClasses,
  inputShellClasses,
  inputMutedClasses,
  inputSizeClasses,
  inputSoloFocusRingBaseClasses,
  inputSoloFocusRingColorClasses,
  inputSoloRadiusClasses,
  inputStatusGapClasses,
  inputStatusShellClasses,
  inputTrailingInsetClasses,
  inputTrailingInsetPositionClasses,
  type InputMessagePosition,
  type InputSize,
  type InputStatus,
} from "./inputShellStyles";
import { isAutofillField } from "./autofillFields";
import {
  fieldOuterWidthBandStyle,
  fieldOuterWidthStyle,
  fieldWidthBandStyle,
  fieldWidthStyle,
  type FieldWidth,
} from "./fieldWidth";

export { fieldWidths, type FieldWidth } from "./fieldWidth";

export type { InputMessagePosition, InputSize, InputStatus } from "./inputShellStyles";
export { inputMessagePositions, inputSizes, inputStatuses } from "./inputShellStyles";

/** Layout-only — not for colors, borders, or typography overrides. */
export type InputLayoutClassName = string;

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "width"> {
  size?: InputSize;
  /**
   * Optional visible label — omit for bare inputs. No label asterisk; use `endBadge` for Required.
   * Text or inline markup (`<strong>`, `<code>`). It names the field, so keep it to phrasing content.
   */
  label?: ReactNode;
  /**
   * Short muted text at the end of the label's line — a count such as "3 of 5". Tabular figures; screen
   * readers hear it as part of the field's description. Needs `label`.
   */
  labelEnd?: ReactNode;
  /** Neutral helper below the control — hidden when validation `message` is shown. */
  description?: string;
  /** Validation status — border + trailing icon. */
  status?: InputStatus;
  /** Validation copy in integrated status band — requires `status`; omit for status-only (border + icon). */
  message?: string;
  /** Status band placement when `message` is set — default `bottom`. */
  messagePosition?: InputMessagePosition;
  /** Trailing spinner — async validation. Combinable with `endBadge`. */
  loading?: boolean;
  /** Read out while `loading` (Loading states Y4). Default "Checking…". */
  loadingLabel?: string;
  /** Leading Lucide icon. */
  icon?: ReactElement;
  /** Monospace value — `type-code` instead of the sans face. For a read-only key or id. */
  mono?: boolean;
  /**
   * A field that is switched off but still takes typing (a rate whose toggle is off): the muted fill and the
   * muted value ink. It stays focusable and editable and is not `disabled` — use `disabled` for a field
   * people can't change.
   */
  muted?: boolean;
  /**
   * Trailing inset inside the shell — pass {@link Badge} ("Optional" or "Required", whichever is the
   * exception in the form). Atoms cannot import Badge; compose at call site. Combinable with
   * `status` / `loading`: the status icon comes first, then the badge. Screen readers hear it as part
   * of the field's description. Not on autofill fields (name, email, tel, password, address,
   * organization): autofill paints over it, so put "(optional)" in the label there.
   */
  endBadge?: ReactElement;
  /**
   * Trailing control inside the shell, after the status icon — an **IconButton** `inset` (the
   * **Combobox** clear). Atoms cannot import IconButton; compose at call site. It is a control, not part
   * of the field's description. Not with `endBadge`.
   */
  endAction?: ReactElement;
  /**
   * Field width in characters for fixed-length answers (ZIP `5ch`, year `4ch`, phone `10ch`); default
   * `full`. Free-form answers stay full width (Form layout L7). The label and hint keep their own width.
   */
  width?: FieldWidth;
  /**
   * The whole pill's width as a CSS length ("6.25rem"), the prefix, suffix, icon and padding inside it —
   * so fields with different affixes line up in a row. Wins over `width`; never wider than the container.
   */
  fieldWidth?: string;
  /**
   * `false` hides the status icon at the field's trailing end while the edge keeps the status colour —
   * when the app's own message under the field already shows one. Default `true`; `loading` still spins.
   */
  statusIcon?: boolean;
  /**
   * Short text drawn inside the pill before the value — a currency sign or a sign ("$", "+"). Muted,
   * never part of `value`. Not with `icon` (the leading slot is one or the other) or `inline`.
   */
  prefix?: string;
  /** Short text drawn inside the pill at the trailing end — a unit or a period ("%", "/day"). */
  suffix?: string;
  /** What screen readers hear for `prefix` ("dollars"); default the drawn text. Read after the value. */
  prefixLabel?: string;
  /** What screen readers hear for `suffix` ("per day"); default the drawn text. Read after the value. */
  suffixLabel?: string;
  /** Inside a parent pill (Search, CopyField) — no outer shell; the parent owns border and focus ring. */
  inline?: boolean;
  className?: InputLayoutClassName;
}

function assertInputA11y(
  props: Pick<InputProps, "label" | "aria-label" | "aria-labelledby">,
) {
  if (props.label == null && props["aria-label"] == null && props["aria-labelledby"] == null) {
    console.warn("[WMDS Input] Provide `label`, `aria-label`, or `aria-labelledby`.");
  }
}

function assertEndBadge(hasEndBadge: boolean, autoComplete: string | undefined) {
  if (hasEndBadge && isAutofillField(autoComplete)) {
    console.warn(
      `[WMDS Input] No \`endBadge\` on an autofill field (autocomplete="${autoComplete}"): put "(optional)" in the label.`,
    );
  }
}

const inputAffixMaxLength = 6;

function assertInputAffix(prefix: string | undefined, suffix: string | undefined, icon: unknown, inline: boolean) {
  if (prefix == null && suffix == null) return;
  if (prefix != null && icon != null) {
    console.warn("[WMDS Input] `prefix` and `icon` share the leading slot — use one.");
  }
  if (inline) {
    console.warn("[WMDS Input] No `prefix` / `suffix` on an `inline` field — the parent pill owns its shell.");
  }
  for (const affix of [prefix, suffix]) {
    if (affix != null && affix.length > inputAffixMaxLength) {
      console.warn(
        `[WMDS Input] Keep \`prefix\` / \`suffix\` to ${inputAffixMaxLength} characters ("${affix}") — longer words belong in the label.`,
      );
    }
  }
}

function assertInputPattern(
  props: Pick<
    InputProps,
    "status" | "message" | "messagePosition" | "loading" | "inline" | "label" | "description" | "endAction" | "endBadge"
  >,
) {
  if (props.endAction != null && props.endBadge != null) {
    console.warn("[WMDS Input] `endAction` and `endBadge` don't share the trailing inset — use one.");
  }
  if (props.message != null && props.status == null) {
    console.warn("[WMDS Input] `message` requires `status`.");
  }
  if (props.inline && (props.label != null || props.description != null || props.status != null || props.message != null)) {
    console.warn(
      "[WMDS Input] `inline` is for a parent pill (Search, CopyField) — omit label, description, and validation.",
    );
  }
}

/** Rem of shell around the characters, per size: side padding, insets for icons and badge, and the border. */
const inputSidePaddingRem: Record<InputSize, number> = { sm: 0.75, md: 0.75, lg: 1 };
const inputLeadingIconRem: Record<InputSize, number> = { sm: 2.125, md: 2.5, lg: 2.75 };
const inputTrailingRem: Record<string, number> = {
  [inputStatusGapClasses.sm]: 2.125,
  [inputStatusGapClasses.md]: 2.5,
  [inputStatusGapClasses.lg]: 2.75,
  [inputEndBadgeGapClasses.sm]: 4.625,
  [inputEndBadgeGapClasses.md]: 5,
  [inputEndBadgeGapClasses.lg]: 6,
  [inputEndBadgeAndStatusGapClasses.sm]: 6.625,
  [inputEndBadgeAndStatusGapClasses.md]: 7,
  [inputEndBadgeAndStatusGapClasses.lg]: 8,
  [inputEndActionGapClasses.sm]: 2.375,
  [inputEndActionGapClasses.md]: 2.75,
  [inputEndActionGapClasses.lg]: 3,
  [inputEndActionAndStatusGapClasses.sm]: 3.875,
  [inputEndActionAndStatusGapClasses.md]: 4.5,
  [inputEndActionAndStatusGapClasses.lg]: 5,
};

function inputWidthChrome(size: InputSize, leadingIcon: boolean, trailingPadding: string | false): string {
  const side = inputSidePaddingRem[size];
  const start = leadingIcon ? inputLeadingIconRem[size] : side;
  const end = trailingPadding === false ? side : (inputTrailingRem[trailingPadding] ?? side);
  return `${start + end}rem + 2px`;
}

/** Rem of shell around the characters with an affix: side padding, the 4px gaps, the in-row icons, the border. */
function inputAffixWidthChrome(
  size: InputSize,
  prefix: string | undefined,
  suffix: string | undefined,
  leadingIcon: boolean,
  trailingPadding: string | false,
): string {
  const side = inputSidePaddingRem[size];
  const gap = 0.25;
  const start = side + (prefix != null ? gap : 0) + (leadingIcon ? inputLeadingIconRem[size] - side : 0);
  const end = trailingPadding === false ? side : (inputTrailingRem[trailingPadding] ?? side);
  const chars = (prefix?.length ?? 0) + (suffix?.length ?? 0);
  return `${start + end + (suffix != null ? gap : 0)}rem + ${chars}ch + 2px`;
}

function resolveTrailingPadding(
  size: InputSize,
  hasEndBadge: boolean,
  hasStatusAffordance: boolean,
  hasEndAction = false,
): string | false {
  if (hasEndAction) {
    return hasStatusAffordance ? inputEndActionAndStatusGapClasses[size] : inputEndActionGapClasses[size];
  }
  if (hasEndBadge && hasStatusAffordance) {
    return inputEndBadgeAndStatusGapClasses[size];
  }
  if (hasEndBadge) {
    return inputEndBadgeGapClasses[size];
  }
  if (hasStatusAffordance) {
    return inputStatusGapClasses[size];
  }
  return false;
}

/**
 * Single-line pill text input — validation via `status`, `message`, and trailing icon.
 * Bare by default; optional `label` (ADR-0006). Required fields: `endBadge` + `required`, not asterisks.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    size = "md",
    label,
    labelEnd,
    description,
    status,
    message,
    messagePosition = "bottom",
    loading = false,
    loadingLabel = "Checking…",
    icon,
    endBadge,
    endAction,
    width = "full",
    fieldWidth,
    statusIcon = true,
    mono = false,
    muted = false,
    inline = false,
    prefix,
    suffix,
    prefixLabel,
    suffixLabel,
    className,
    disabled,
    id: idProp,
    "aria-describedby": ariaDescribedBy,
    ...rest
  },
  ref,
) {
  const innerRef = useRef<HTMLInputElement | null>(null);
  const setRefs = useCallback(
    (node: HTMLInputElement | null) => {
      innerRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref != null) ref.current = node;
    },
    [ref],
  );
  // The app's own message, linked by aria-describedby, stands in for `message` when the icon is off.
  if (statusIcon || ariaDescribedBy == null) warnStatusWithoutMessage("Input", status, message);
  const generatedId = useId();
  const controlId = idProp ?? generatedId;
  assertInputA11y({ label, "aria-label": rest["aria-label"], "aria-labelledby": rest["aria-labelledby"] });
  assertInputPattern({ status, message, messagePosition, loading, inline, label, description, endAction, endBadge });

  const hasMessage = message != null && message.length > 0 && status != null;
  const hasEndAction = endAction != null;
  const hasEndBadge = endBadge != null && !hasEndAction;
  assertEndBadge(hasEndBadge, rest.autoComplete);
  assertInputAffix(prefix, suffix, icon, inline);
  const hasAffix = !inline && (prefix != null || suffix != null);
  const showTrailingStatusIcon = !hasMessage && (loading || (status != null && statusIcon));
  const showLeadingIcon = icon != null && !(hasAffix && prefix != null);
  const trailingPadding = resolveTrailingPadding(size, hasEndBadge, showTrailingStatusIcon, hasEndAction);
  // Labels and placeholders F8: the hint sits between the label and the field and stays when a message shows.
  const descriptionId = description != null ? `${controlId}-description` : undefined;
  const messageId = hasMessage ? `${controlId}-message` : undefined;
  // Required and optional Q8: the badge is read with the field, after the hint.
  const badgeId = hasEndBadge ? `${controlId}-badge` : undefined;
  // The spoken unit, read after the value; the name stays the visible label (WCAG 2.5.3).
  const affixId = hasAffix ? `${controlId}-affix` : undefined;
  const affixSpoken = hasAffix
    ? [prefix != null ? (prefixLabel ?? prefix) : null, suffix != null ? (suffixLabel ?? suffix) : null]
        .filter(Boolean)
        .join(", ")
    : "";
  // The count beside the label is read with the field, before the hint.
  const labelEndId = label != null && labelEnd != null ? `${controlId}-label-end` : undefined;
  const describedBy =
    [affixId, ariaDescribedBy, labelEndId, descriptionId, badgeId, messageId].filter(Boolean).join(" ") || undefined;

  const trailingItems = (
    <>
      {/* Q8: the status icon first, then the badge. */}
      {showTrailingStatusIcon ? (
        <InputTrailingAffordance size={size} status={loading ? undefined : status} loading={loading} />
      ) : null}
      {hasEndBadge ? (
        <span id={badgeId} className={inputEndBadgeWrapperClasses}>
          {endBadge}
        </span>
      ) : null}
      {hasEndAction ? <span className={inputEndActionWrapperClasses}>{endAction}</span> : null}
    </>
  );
  const hasTrailing = hasEndBadge || hasEndAction || showTrailingStatusIcon;
  const loadingStatus = loading ? (
    <span role="status" className="sr-only">
      {loadingLabel}
    </span>
  ) : null;

  // A press on the prefix, the suffix or the padding focuses the field, caret at the end.
  function focusFromShell(event: MouseEvent<HTMLDivElement>) {
    const input = innerRef.current;
    if (input == null || disabled || event.target === input) return;
    if ((event.target as HTMLElement).closest("button, a, [role='button']") != null) return;
    event.preventDefault();
    input.focus();
    const end = input.value.length;
    try {
      input.setSelectionRange(end, end);
    } catch {
      // Some input types (number, email) have no selection.
    }
  }

  const affixFace = cn(inputAffixTextClasses[size], mono && inputMonoFaceClasses);
  const affixRow = hasAffix ? (
    <>
      {showLeadingIcon ? (
        <span className={cn(inputAffixIconClasses, inputIconSizeClasses[size], "me-1.5")} aria-hidden>
          {icon}
        </span>
      ) : null}
      {prefix != null ? (
        <span data-input-prefix="" className={cn(inputAffixClasses, affixFace)} aria-hidden>
          {prefix}
        </span>
      ) : null}
      <input
        {...rest}
        ref={setRefs}
        id={controlId}
        disabled={disabled}
        aria-invalid={status === "error" || rest["aria-invalid"] || undefined}
        aria-busy={loading || undefined}
        aria-describedby={describedBy}
        className={cn(inputAffixFieldClasses, affixFace)}
      />
      {suffix != null ? (
        <span data-input-suffix="" className={cn(inputAffixClasses, affixFace)} aria-hidden>
          {suffix}
        </span>
      ) : null}
      <span id={affixId} className="sr-only">
        {affixSpoken}
      </span>
      {loadingStatus}
      {hasTrailing ? <span className={inputAffixTrailingClasses}>{trailingItems}</span> : null}
    </>
  ) : null;

  const inputRow = (
    <>
      {showLeadingIcon ? (
        <span
          className={cn(
            "pointer-events-none absolute top-1/2 inline-flex -translate-y-1/2 [&>svg]:size-full [&>svg]:shrink-0 [&>svg]:stroke-current",
            inputIconPositionClasses[size],
            inputIconSizeClasses[size],
          )}
          aria-hidden
        >
          {icon}
        </span>
      ) : null}
      <input
        {...rest}
        ref={setRefs}
        id={controlId}
        disabled={disabled}
        // An inline field (inside Search) takes its invalid state from the parent pill.
        aria-invalid={status === "error" || rest["aria-invalid"] || undefined}
        aria-busy={loading || undefined}
        aria-describedby={describedBy}
        className={cn(
          inputDisabledClasses,
          mono && inputMonoFaceClasses,
          hasMessage
            ? cn(
                inputAttachedFieldClasses,
                inputSizeClasses[size],
                showLeadingIcon && inputIconGapClasses[size],
                trailingPadding,
                inputAttachedInputClasses,
              )
            : cn(
                inputBaseClasses,
                inline
                  ? cn(
                      inputInlineClasses,
                      showLeadingIcon && inputIconGapClasses[size],
                      className ?? inputSizeClasses[size],
                    )
                  : cn(
                      inputSizeClasses[size],
                      showLeadingIcon && inputIconGapClasses[size],
                      trailingPadding,
                      // Errors and validation V8: a status-only success is the tick alone, on the plain shell.
                      status != null && status !== "success"
                        ? cn("border", inputStatusShellClasses[status])
                        : inputShellClasses[size],
                      inputSoloRadiusClasses[size],
                      inputSoloFocusRingBaseClasses,
                      status != null && status !== "success"
                        ? inputSoloFocusRingColorClasses[status]
                        : inputSoloFocusRingColorClasses.default,
                      className,
                    ),
              ),
        )}
      />
      {/* Loading states Y4: words with the spinner; the field itself carries aria-busy. */}
      {loadingStatus}
      {hasTrailing ? (
        <span className={cn(inputTrailingInsetClasses, inputTrailingInsetPositionClasses[size])}>
          {trailingItems}
        </span>
      ) : null}
    </>
  );

  const statusBanner =
    hasMessage && status != null && messageId != null ? (
      <InputStatusBanner
        status={status}
        message={message}
        messageId={messageId}
        size={size}
        messagePosition={messagePosition}
        // Under a short field the band runs past it, so its far corner rounds too.
        className={
          width === "full" && fieldWidth == null ? undefined : messagePosition === "bottom" ? "rounded-tr-[1.375rem]" : "rounded-br-[1.375rem]"
        }
      />
    ) : null;

  // One tree whether or not a message shows (top slot, field, bottom slot), so React keeps the same
  // <input> when a status appears: what people typed and the focus survive (Errors and validation V4).
  const withMessage = hasMessage && status != null;
  const widthChrome = hasAffix
    ? inputAffixWidthChrome(size, prefix, suffix, showLeadingIcon, trailingPadding)
    : inputWidthChrome(size, showLeadingIcon, trailingPadding);
  const solidStatus = status != null && status !== "success" ? status : undefined;
  const affixShellClasses = withMessage
    ? cn(inputAffixShellSizeClasses[size], "cursor-text has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50")
    : cn(
        inputAffixShellClasses,
        inputAffixShellSizeClasses[size],
        solidStatus != null ? cn("border", inputStatusShellClasses[solidStatus]) : inputShellClasses[size],
        inputSoloRadiusClasses[size],
        inputAffixFocusRingColorClasses[solidStatus ?? "default"],
        className,
      );
  const widthStyle = inline
    ? undefined
    : fieldWidth != null
      ? fieldOuterWidthStyle(fieldWidth)
      : fieldWidthStyle(width, widthChrome);
  const bandStyle =
    fieldWidth != null ? fieldOuterWidthBandStyle(fieldWidth) : fieldWidthBandStyle(width, widthChrome);
  const control = (
    <div
      // With a message the shell takes the band's width and the field inside keeps its own.
      style={withMessage && !inline ? bandStyle : widthStyle}
      className={cn(
        withMessage
          ? inputCompoundShellClassesFor(size, status)
          : cn(inline ? "relative flex min-w-0 flex-1 items-center" : inputControlStackClasses),
        muted && inputMutedClasses,
      )}
      data-muted={muted ? "" : undefined}
      data-field-shell={withMessage ? "" : undefined}
    >
      {withMessage && messagePosition === "top" ? statusBanner : null}
      <div
        style={withMessage ? widthStyle : undefined}
        onMouseDown={hasAffix ? focusFromShell : undefined}
        data-input-shell={hasAffix ? "" : undefined}
        data-field-shell={hasAffix ? "" : undefined}
        className={cn(
          withMessage
            ? inputCompoundInnerFieldClassesFor(size, status, messagePosition)
            : !hasAffix && "relative flex w-full items-center",
          hasAffix && affixShellClasses,
        )}
      >
        {hasAffix ? affixRow : inputRow}
      </div>
      {withMessage && messagePosition === "bottom" ? statusBanner : null}
    </div>
  );

  if (inline || (label == null && description == null)) {
    return control;
  }

  return (
    <div className={inputFieldStackClasses}>
      {label != null && labelEndId != null ? (
        <div className={inputLabelRowClasses}>
          <label
            htmlFor={controlId}
            className={cn(typographyClass("ui-label"), "min-w-0", disabled && inputDisabledLabelClasses)}
          >
            {label}
          </label>
          <span id={labelEndId} className={inputLabelEndClasses}>
            {labelEnd}
          </span>
        </div>
      ) : label != null ? (
        <label
          htmlFor={controlId}
          className={cn(typographyClass("ui-label"), disabled && inputDisabledLabelClasses)}
        >
          {label}
        </label>
      ) : null}
      {descriptionId != null ? (
        <p id={descriptionId} className={typographyClass("caption")}>
          {description}
        </p>
      ) : null}
      {control}
    </div>
  );
});
