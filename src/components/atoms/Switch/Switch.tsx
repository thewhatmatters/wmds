import { useDelayedLoading } from "../../../lib/useDelayedLoading";
import {
  forwardRef,
  useId,
  useState,
  type ChangeEvent,
  type MouseEvent,
  type InputHTMLAttributes,
} from "react";
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "../../../lib/cn";
import { motionTransitionProp } from "../../../lib/motion";
import { InputStatusBanner, warnStatusWithoutMessage } from "../inputShared/InputStatusBanner";
import {
  switchDescriptionClasses,
  switchDescriptionRowClasses,
  switchHiddenInputClasses,
  switchHitTargetDescriptionAlignClasses,
  switchCoarseTapAreaClasses,
  switchHitTargetSizeClasses,
  switchLabelClassesFor,
  switchRowBaseClasses,
  switchRowDisabledClasses,
  switchRowLabelOnlyClasses,
  switchRowSizeClasses,
  switchSettingsRowClasses,
  switchStatusBannerClassesFor,
  switchSettingsTextColumnClasses,
  switchTextColumnClasses,
  switchSpinnerCheckedClasses,
  switchThumbClasses,
  switchThumbRest,
  switchThumbSizeClasses,
  switchThumbTravel,
  switchThumbUncheckedClasses,
  switchTrackClassesFor,
  type SwitchLayout,
  type SwitchSize,
} from "./switchStyles";
import type { InputSize, InputStatus } from "../Input/inputShellStyles";

export { switchLayouts, switchSizes, type SwitchLayout, type SwitchSize } from "./switchStyles";
export { inputStatuses, type InputStatus } from "../Input/inputShellStyles";

/** Layout-only — width/margin on the row wrapper. */
export type SwitchLayoutClassName = string;

export interface SwitchProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "role"> {
  size?: SwitchSize;
  /** `inline` — control leading (Checkbox rhythm). `settings` — label left, switch trailing. */
  layout?: SwitchLayout;
  /** Visible label — always rendered; use `labelHidden` to visually hide. */
  label: string;
  labelHidden?: boolean;
  /** Neutral helper below the label. */
  description?: string;
  status?: InputStatus;
  message?: string;
  loading?: boolean;
  /**
   * Unavailable but still reachable: the switch stays in the tab order, ignores clicks, Space
   * and Enter, and takes the `disabled` look. Say why in `description` or `aria-describedby`.
   * Use `disabled` only when it should leave the tab order.
   */
  "aria-disabled"?: InputHTMLAttributes<HTMLInputElement>["aria-disabled"];
  className?: SwitchLayoutClassName;
}

const statusBannerSizeForSwitch: Record<SwitchSize, InputSize> = {
  sm: "sm",
  md: "md",
};

function assertSwitchPattern(props: Pick<SwitchProps, "status" | "message">) {
  if (props.message != null && props.status == null) {
    console.warn("[WMDS Switch] `message` requires `status`.");
  }
}

/**
 * Boolean toggle — pill track + sliding thumb.
 * Pill track + sliding thumb; `layout="settings"` for label-left / switch-right rows.
 */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  {
    size = "md",
    layout = "inline",
    label,
    labelHidden = false,
    description,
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
    onClick,
    ...rest
  },
  ref,
) {
  warnStatusWithoutMessage("Switch", status, message);
  const generatedId = useId();
  const controlId = idProp ?? generatedId;
  assertSwitchPattern({ status, message });

  const isControlled = checked !== undefined;
  const [uncontrolledChecked, setUncontrolledChecked] = useState(defaultChecked ?? false);
  const resolvedChecked = isControlled ? Boolean(checked) : uncontrolledChecked;
  // A caller's `aria-disabled` marks the switch unavailable while it stays in the tab order,
  // so keyboard and screen reader users still reach it and hear why (pair it with
  // `aria-describedby`). It blocks change the way `readOnly` does and takes the disabled look.
  const ariaDisabledProp = rest["aria-disabled"];
  const isAriaDisabled = !disabled && (ariaDisabledProp === true || ariaDisabledProp === "true");
  const isDisabled = disabled || loading || isAriaDisabled;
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

  // An uncontrolled checkbox flips before React's change handler runs, and React only restores
  // controlled inputs, so an `aria-disabled` switch cancels the click itself (click, Space and a
  // label click all arrive as one).
  const handleClick = (event: MouseEvent<HTMLInputElement>) => {
    if (isAriaDisabled) {
      event.preventDefault();
    }
    onClick?.(event);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (readOnly || isBusyDisabled || isAriaDisabled) {
      event.preventDefault();
      return;
    }
    if (!isControlled) {
      setUncontrolledChecked(event.target.checked);
    }
    onChange?.(event);
  };

  const trackClasses = switchTrackClassesFor(
    size,
    resolvedChecked,
    isDisabled,
    hasMessage ? undefined : status,
    isAriaDisabled,
  );

  const hasDescription = description != null && !labelHidden;

  const thumbSlideTransition = motionTransitionProp("fast");
  const thumbOffset = switchThumbTravel[size];

  const renderControl = (hitTargetClassName?: string) => (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center",
        switchHitTargetSizeClasses[size],
        hitTargetClassName,
      )}
    >
      <input
        {...rest}
        ref={ref}
        id={controlId}
        type="checkbox"
        role="switch"
        checked={isControlled ? checked : undefined}
        defaultChecked={!isControlled ? defaultChecked : undefined}
        disabled={disabled}
        aria-disabled={isBusyDisabled || isAriaDisabled || undefined}
        readOnly={readOnly}
        aria-invalid={status === "error" || undefined}
        aria-describedby={describedBy}
        aria-busy={loading || undefined}
        onChange={handleChange}
        onClick={handleClick}
        className={cn(switchHiddenInputClasses, switchCoarseTapAreaClasses[size])}
      />
      <span className={trackClasses} aria-hidden>
        {spinnerShown ? (
          <motion.span
            className={cn(switchThumbSizeClasses[size], "flex items-center justify-center")}
            animate={{ x: resolvedChecked ? thumbOffset : switchThumbRest }}
            transition={thumbSlideTransition}
          >
            <Loader2
              className={cn(
                "size-full animate-spin motion-reduce:animate-none text-fg",
                resolvedChecked && switchSpinnerCheckedClasses,
              )}
              strokeWidth={2}
            />
          </motion.span>
        ) : (
          <motion.span
            className={cn(switchThumbClasses, !resolvedChecked && switchThumbUncheckedClasses, switchThumbSizeClasses[size])}
            animate={{ x: resolvedChecked ? thumbOffset : switchThumbRest }}
            transition={thumbSlideTransition}
          />
        )}
      </span>
    </span>
  );

  const labelColumn = labelHidden ? (
    <span className="sr-only">{label}</span>
  ) : (
    <span className={cn(switchTextColumnClasses, layout === "settings" && switchSettingsTextColumnClasses)}>
      <span className={switchLabelClassesFor(isDisabled, hasDescription)}>{label}</span>
      {hasDescription ? (
        <span id={descriptionId} className={switchDescriptionClasses}>
          {description}
        </span>
      ) : null}
    </span>
  );

  const row = (
    <label
      htmlFor={controlId}
      className={cn(
        switchRowBaseClasses,
        layout === "settings" ? switchSettingsRowClasses : switchRowLabelOnlyClasses,
        layout === "inline" && !hasDescription && switchRowSizeClasses[size],
        layout === "inline" && hasDescription && undefined,
        isDisabled && switchRowDisabledClasses,
        className,
      )}
    >
      {labelHidden ? (
        <>
          {renderControl()}
          <span className="sr-only">{label}</span>
        </>
      ) : layout === "settings" ? (
        <>
          {labelColumn}
          {renderControl()}
        </>
      ) : hasDescription ? (
        <span className={switchDescriptionRowClasses[size]}>
          {renderControl(switchHitTargetDescriptionAlignClasses[size])}
          {labelColumn}
        </span>
      ) : (
        <>
          {renderControl()}
          {!labelHidden ? (
            <span className={switchLabelClassesFor(isDisabled)}>{label}</span>
          ) : null}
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
        size={statusBannerSizeForSwitch[size]}
        messagePosition="bottom"
        bannerClassName={switchStatusBannerClassesFor(status)}
      />
    </div>
  );
});
