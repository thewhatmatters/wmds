import { useDelayedLoading } from "../../../lib/useDelayedLoading";
import {
  forwardRef,
  useCallback,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
} from "react";
import { Check, Loader2 } from "lucide-react";
import { cn } from "../../../lib/cn";
import { useMergedRefs } from "../../../lib/useMergedRefs";
import { InputStatusBanner, warnStatusWithoutMessage } from "../inputShared/InputStatusBanner";
import {
  checkboxBoxClassesFor,
  checkboxCheckIconSizeClasses,
  checkboxCountClasses,
  checkboxCountStretchClasses,
  checkboxCountTitleLineClasses,
  checkboxDescriptionClasses,
  checkboxDescriptionRowClasses,
  checkboxHiddenInputClasses,
  checkboxHitTargetDescriptionAlignClasses,
  checkboxHitTargetSizeClasses,
  checkboxIndeterminateBarSizeClasses,
  checkboxLabelClassesFor,
  checkboxMarkClasses,
  checkboxRowBaseClasses,
  checkboxRowDisabledClasses,
  checkboxRowLabelOnlyClasses,
  checkboxRowSizeClasses,
  checkboxTextColumnClasses,
  checkboxStatusBannerClassesFor,
  type CheckboxSize,
} from "./checkboxStyles";
import type { InputSize, InputStatus } from "../Input/inputShellStyles";

export { checkboxSizes, type CheckboxSize } from "./checkboxStyles";
export { inputStatuses, type InputStatus } from "../Input/inputShellStyles";

/** Layout-only — width/margin on the row wrapper. */
export type CheckboxLayoutClassName = string;

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  size?: CheckboxSize;
  /** Visible label — always rendered; use `labelHidden` to visually hide. */
  label: string;
  /** Visually hide label — still available to assistive tech. */
  labelHidden?: boolean;
  /** Neutral helper below the label. */
  description?: string;
  /**
   * Trailing count — for example how many posts a filter option matches. Muted, at the row's end.
   * Screen readers hear it after the label in parentheses: "Guides (2)".
   */
  count?: number;
  /** What screen readers hear for `count`, for example "2 posts". Default: the number. */
  countLabel?: string;
  /** Mixed selection — sets native `indeterminate` on the input. */
  indeterminate?: boolean;
  /** Validation status — tints box border; pair with `message`. */
  status?: InputStatus;
  /** Validation copy below the row — requires `status`. */
  message?: string;
  /** Spinner inside the box — async validation. */
  loading?: boolean;
  className?: CheckboxLayoutClassName;
}

/** Maps checkbox size to status banner density — matches Input `md` band scale. */
const statusBannerSizeForCheckbox: Record<CheckboxSize, InputSize> = {
  sm: "sm",
  md: "md",
};

function assertCheckboxPattern(props: Pick<CheckboxProps, "status" | "message">) {
  if (props.message != null && props.status == null) {
    console.warn("[WMDS Checkbox] `message` requires `status`.");
  }
}

/**
 * Boolean toggle — box + label row.
 * Label + optional description beside the box; validation message below the row.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  {
    size = "md",
    label,
    labelHidden = false,
    description,
    count,
    countLabel,
    indeterminate = false,
    status,
    message,
    loading = false,
    className,
    disabled,
    readOnly,
    checked,
    defaultChecked,
    id: idProp,
    onChange,
    ...rest
  },
  ref,
) {
  warnStatusWithoutMessage("Checkbox", status, message);
  const generatedId = useId();
  const controlId = idProp ?? generatedId;
  assertCheckboxPattern({ status, message });

  const isControlled = checked !== undefined;
  const [uncontrolledChecked, setUncontrolledChecked] = useState(defaultChecked ?? false);
  const resolvedChecked = isControlled ? Boolean(checked) : uncontrolledChecked;
  const isDisabled = disabled || loading;
  // Loading keeps the input focusable: native `disabled` would drop keyboard focus to <body>
  // mid-toggle. `aria-disabled` plus the change guard below block toggling instead.
  const isBusyDisabled = loading && !disabled;
  // Loading states Y7: the spinner waits 400ms and stays at least 400ms; busy and blocked from the start.
  const spinnerShown = useDelayedLoading(loading);
  const hasMessage = message != null && message.length > 0 && status != null;
  const messageId = hasMessage ? `${controlId}-message` : undefined;
  const descriptionId =
    description != null && !labelHidden ? `${controlId}-description` : undefined;
  const describedBy =
    [rest["aria-describedby"], descriptionId, messageId].filter(Boolean).join(" ") || undefined;

  const inputRef = useRef<HTMLInputElement | null>(null);
  const mergeRefs = useMergedRefs(inputRef, ref);
  const setIndeterminateRef = useCallback(
    (node: HTMLInputElement | null) => {
      if (node) {
        node.indeterminate = indeterminate;
      }
      return mergeRefs(node);
    },
    [indeterminate, mergeRefs],
  );

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (readOnly || isBusyDisabled) {
      event.preventDefault();
      return;
    }
    if (!isControlled) {
      setUncontrolledChecked(event.target.checked);
    }
    onChange?.(event);
  };

  const boxClasses = checkboxBoxClassesFor(
    size,
    resolvedChecked,
    indeterminate,
    isDisabled,
    hasMessage ? undefined : status,
  );

  const hasDescription = description != null && !labelHidden;
  const hasCount = count != null;
  const countText = count?.toLocaleString("en-US");
  // The visible number is decorative; the label carries the spoken count in parentheses.
  const spokenCount = hasCount ? <span className="sr-only">{` (${countLabel ?? countText})`}</span> : null;
  const visibleCount = hasCount ? (
    <span className={checkboxCountClasses} aria-hidden>
      {countText}
    </span>
  ) : null;

  const renderControl = (hitTargetClassName?: string) => (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center",
        checkboxHitTargetSizeClasses[size],
        hitTargetClassName,
      )}
    >
      <input
        {...rest}
        ref={setIndeterminateRef}
        id={controlId}
        type="checkbox"
        checked={isControlled ? checked : undefined}
        defaultChecked={!isControlled ? defaultChecked : undefined}
        disabled={disabled}
        aria-disabled={isBusyDisabled || undefined}
        readOnly={readOnly}
        aria-invalid={status === "error" || undefined}
        aria-describedby={describedBy}
        aria-checked={indeterminate ? "mixed" : undefined}
        aria-busy={loading || undefined}
        onChange={handleChange}
        className={checkboxHiddenInputClasses}
      />
      <span className={boxClasses} aria-hidden>
        {spinnerShown ? (
          <Loader2
            className={cn(
              checkboxCheckIconSizeClasses[size],
              checkboxMarkClasses,
              "animate-spin motion-reduce:animate-none",
            )}
            strokeWidth={2}
          />
        ) : indeterminate ? (
          <span
            className={cn(
              checkboxIndeterminateBarSizeClasses[size],
              checkboxMarkClasses,
              "rounded-full bg-current forced-mark",
            )}
          />
        ) : resolvedChecked ? (
          <Check
            className={cn(checkboxCheckIconSizeClasses[size], checkboxMarkClasses)}
            strokeWidth={3}
            aria-hidden
          />
        ) : null}
      </span>
    </span>
  );

  const row = (
    <label
      htmlFor={controlId}
      className={cn(
        checkboxRowBaseClasses,
        !hasDescription && checkboxRowLabelOnlyClasses,
        !hasDescription && checkboxRowSizeClasses[size],
        isDisabled && checkboxRowDisabledClasses,
        className,
      )}
    >
      {labelHidden ? (
        <>
          {renderControl()}
          <span className="sr-only">
            {label}
            {spokenCount}
          </span>
        </>
      ) : hasDescription ? (
        <span className={cn(checkboxDescriptionRowClasses[size], hasCount && checkboxCountStretchClasses)}>
          {renderControl(checkboxHitTargetDescriptionAlignClasses[size])}
          <span className={cn(checkboxTextColumnClasses, hasCount && checkboxCountStretchClasses)}>
            {hasCount ? (
              <span className={checkboxCountTitleLineClasses}>
                <span className={checkboxLabelClassesFor(isDisabled, true)}>
                  {label}
                  {spokenCount}
                </span>
                {visibleCount}
              </span>
            ) : (
              <span className={checkboxLabelClassesFor(isDisabled, true)}>{label}</span>
            )}
            <span id={descriptionId} className={checkboxDescriptionClasses}>
              {description}
            </span>
          </span>
        </span>
      ) : (
        <>
          {renderControl()}
          <span className={checkboxLabelClassesFor(isDisabled)}>
            {label}
            {spokenCount}
          </span>
          {visibleCount}
        </>
      )}
    </label>
  );

  if (!hasMessage || status == null || messageId == null) {
    return row;
  }

  return (
    <div className="flex w-full flex-col gap-1.5">
      {row}
      <InputStatusBanner
        status={status}
        message={message}
        messageId={messageId}
        size={statusBannerSizeForCheckbox[size]}
        messagePosition="bottom"
        bannerClassName={checkboxStatusBannerClassesFor(status)}
      />
    </div>
  );
});
