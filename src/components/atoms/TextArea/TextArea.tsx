import { forwardRef, useCallback, useId, useRef, type TextareaHTMLAttributes } from "react";
import { cn } from "../../../lib/cn";
import { typographyClass } from "../../../lib/typography";
import { useNameWarning } from "../../../lib/useNameWarning";
import { InputStatusBanner, warnStatusWithoutMessage } from "../inputShared/InputStatusBanner";
import { InputTrailingAffordance } from "../inputShared/InputTrailingAffordance";
import {
  inputAttachedFieldClasses,
  inputAttachedInputClasses,
  inputCompoundShellClassesFor,
  inputControlStackClasses,
  inputDisabledClasses,
  inputDisabledLabelClasses,
  inputFieldStackClasses,
  inputStatusGapClasses,
  textareaBaseClasses,
  textareaCompoundFieldPaddingClasses,
  textareaInlineClasses,
  textareaCompoundInnerFieldClassesFor,
  textareaFixedPaddingClasses,
  textareaMinHeightClasses,
  textareaResizeClasses,
  textareaShellFieldClasses,
  textareaSoloShellClassesFor,
  textareaStatusBannerClassesFor,
  textareaTrailingInsetClasses,
  textareaTrailingInsetPositionClasses,
  type InputMessagePosition,
  type InputSize,
  type InputStatus,
  type TextAreaResize,
} from "./textareaShellStyles";

export type { InputMessagePosition, InputSize, InputStatus, TextAreaResize } from "./textareaShellStyles";
export { inputMessagePositions, inputSizes, inputStatuses, textareaResizes } from "./textareaShellStyles";

/** Layout-only — not for colors, borders, or typography overrides. */
export type TextAreaLayoutClassName = string;

export interface TextAreaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "size"> {
  size?: InputSize;
  /** Optional visible label — omit for bare controls. */
  label?: string;
  /** Neutral helper below the control — hidden when validation `message` is shown. */
  description?: string;
  /** Validation status — border + trailing icon. */
  status?: InputStatus;
  /** Validation copy in integrated status band — requires `status`. */
  message?: string;
  /** Status band placement when `message` is set — default `bottom`. */
  messagePosition?: InputMessagePosition;
  /**
   * Progress text under the field, announced politely as it changes — "Saving…", "Saved".
   * The live region stays mounted while the prop is a string (pass `""` when idle), so a change is
   * heard. Not validation — use `status` + `message` for that. Omitted with `inline`.
   */
  liveStatus?: string;
  /** Trailing spinner — async validation. */
  loading?: boolean;
  /** Read out while `loading` (Loading states Y4). Default "Checking…". */
  loadingLabel?: string;
  /** Visible row count — default **4**. */
  rows?: number;
  /** Native resize — default **`vertical`**. */
  resize?: TextAreaResize;
  /**
   * Inside **PromptBar** — no outer shell. The parent pill owns border, radius, and focus.
   * Not for standalone forms.
   */
  inline?: boolean;
  className?: TextAreaLayoutClassName;
}

function assertTextAreaPattern(
  props: Pick<TextAreaProps, "status" | "message" | "inline" | "label" | "description" | "liveStatus">,
) {
  if (props.message != null && props.status == null) {
    console.warn("[WMDS TextArea] `message` requires `status`.");
  }
  if (props.inline && (props.label != null || props.description != null || props.liveStatus != null || props.status != null || props.message != null)) {
    console.warn("[WMDS TextArea] `inline` is for PromptBar only — omit label, description, and validation.");
  }
}

/**
 * Multiline text control — same optional label / validation chrome as **Input** (ADR-0006).
 * Element-radius shell (not pill); status band + trailing icon match Input patterns.
 */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  {
    size = "md",
    label,
    description,
    status,
    message,
    liveStatus,
    messagePosition = "bottom",
    loading = false,
    loadingLabel = "Checking…",
    rows = 4,
    resize = "vertical",
    inline = false,
    className,
    disabled,
    id: idProp,
    "aria-describedby": ariaDescribedBy,
    ...rest
  },
  ref,
) {
  warnStatusWithoutMessage("TextArea", status, message);
  const generatedId = useId();
  const controlId = idProp ?? generatedId;
  const innerRef = useRef<HTMLTextAreaElement | null>(null);
  const setRefs = useCallback(
    (node: HTMLTextAreaElement | null) => {
      innerRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref != null) ref.current = node;
    },
    [ref],
  );
  useNameWarning(
    innerRef,
    (label ?? rest["aria-label"] ?? rest["aria-labelledby"]) != null,
    "[WMDS TextArea] Provide `label`, `aria-label`, or `aria-labelledby`.",
  );
  assertTextAreaPattern({ status, message, inline, label, description, liveStatus });

  const hasMessage = message != null && message.length > 0 && status != null;
  const showTrailingStatusIcon = !hasMessage && (loading || status != null);
  // Labels and placeholders F8: the hint sits between the label and the field and stays when a message shows.
  const descriptionId = description != null ? `${controlId}-description` : undefined;
  const messageId = hasMessage ? `${controlId}-message` : undefined;
  const describedBy =
    [ariaDescribedBy, descriptionId, messageId].filter(Boolean).join(" ") || undefined;

  if (inline) {
    return (
      <textarea
        {...rest}
        ref={setRefs}
        id={controlId}
        rows={rows}
        disabled={disabled}
        aria-invalid={status === "error" || undefined}
        aria-busy={loading || undefined}
        aria-describedby={describedBy}
        className={cn(inputDisabledClasses, textareaInlineClasses, className)}
      />
    );
  }

  const textareaElement = (
    <textarea
      {...rest}
      ref={setRefs}
      id={controlId}
      rows={rows}
      disabled={disabled}
      aria-invalid={status === "error" || undefined}
        aria-busy={loading || undefined}
      aria-describedby={describedBy}
      className={cn(
        inputDisabledClasses,
        textareaResizeClasses[resize],
        textareaBaseClasses,
        textareaFixedPaddingClasses[size],
        textareaMinHeightClasses[size],
        textareaShellFieldClasses,
        showTrailingStatusIcon && inputStatusGapClasses[size],
        hasMessage && cn(inputAttachedFieldClasses, inputAttachedInputClasses, "rounded-none"),
      )}
    />
  );

  const trailingIcon = showTrailingStatusIcon ? (
    <span
      className={cn(textareaTrailingInsetClasses, textareaTrailingInsetPositionClasses[size])}
    >
      <InputTrailingAffordance
        size={size}
        status={loading ? undefined : status}
        loading={loading}
      />
    </span>
  ) : null;

  const fieldBody = (
    <>
      {textareaElement}
      {trailingIcon}
      {/* Loading states Y4: words with the spinner; the field itself carries aria-busy. */}
      {loading ? (
        <span role="status" className="sr-only">
          {loadingLabel}
        </span>
      ) : null}
    </>
  );

  const soloShell = (
    // Errors and validation V8: a status-only success is the tick alone, on the plain shell.
    <div data-field-shell="" className={cn(textareaSoloShellClassesFor(size, status === "success" ? undefined : status, resize), className)}>
      {fieldBody}
    </div>
  );

  const compoundField = (
    <div
      className={cn(
        "relative w-full",
        textareaCompoundFieldPaddingClasses(resize, size),
      )}
    >
      {fieldBody}
    </div>
  );

  const statusBanner =
    hasMessage && status != null && messageId != null ? (
      <TextAreaStatusBanner
        status={status}
        message={message}
        messageId={messageId}
        size={size}
        messagePosition={messagePosition}
      />
    ) : null;

  const control =
    hasMessage && status != null ? (
      <div data-field-shell="" className={inputCompoundShellClassesFor(size, status)}>
        {messagePosition === "top" ? statusBanner : null}
        <div data-field-shell="" className={textareaCompoundInnerFieldClassesFor(size, status, messagePosition)}>
          {compoundField}
        </div>
        {messagePosition === "bottom" ? statusBanner : null}
      </div>
    ) : (
      <div className={inputControlStackClasses}>{soloShell}</div>
    );

  if (label == null && description == null && liveStatus == null) {
    return control;
  }

  return (
    <div className={inputFieldStackClasses}>
      {label != null ? (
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
      {liveStatus != null ? (
        <p role="status" aria-live="polite" id={`${controlId}-live-status`} className={typographyClass("caption")}>
          {liveStatus}
        </p>
      ) : null}
    </div>
  );
});

function TextAreaStatusBanner({
  status,
  message,
  messageId,
  size,
  messagePosition,
}: {
  status: InputStatus;
  message: string;
  messageId: string;
  size: InputSize;
  messagePosition: InputMessagePosition;
}) {
  return (
    <InputStatusBanner
      status={status}
      message={message}
      messageId={messageId}
      size={size}
      messagePosition={messagePosition}
      bannerClassName={textareaStatusBannerClassesFor(status, size, messagePosition)}
    />
  );
}
