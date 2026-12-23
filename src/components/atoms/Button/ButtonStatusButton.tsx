import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";
import { motion } from "motion/react";
import { cn } from "../../../lib/cn";
import { ButtonStatusIcon, ButtonStatusLabel } from "./ButtonStatusContent";
import { buttonIconSizeClasses, buttonWrapLabelClasses } from "./buttonStyles";
import {
  getStatusPaint,
  getStatusShellClass,
  statusMorphTransition,
} from "./buttonStatusMotion";
import {
  buttonStatusIconGapClasses,
  buttonStatusSizeClasses,
  buttonStatusWrapSizeClasses,
  resolveStatusLabels,
  type ButtonStatus,
} from "./buttonStatusStyles";
import {
  buttonBaseClasses,
  buttonPillClass,
  type ButtonRole,
  type ButtonSize,
} from "./buttonStyles";

export interface ButtonStatusButtonProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "children" | "className" | "role" | "size"
  > {
  status: ButtonStatus;
  role?: ButtonRole;
  size?: ButtonSize;
  statusLabels?: Partial<Record<ButtonStatus, string>>;
  /** A new key re-announces the same status. */
  statusKey?: string | number;
  /** Leading icon while idle; the status glyphs morph out of it. */
  icon?: ReactElement;
  disableOnError?: boolean;
  /** A label that does not fit wraps between words, in every status. */
  wrap?: boolean;
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit" | "reset";
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  "aria-label"?: string;
  "aria-pressed"?: boolean;
  "aria-keyshortcuts"?: string;
  id?: string;
  name?: string;
  form?: string;
  children: ReactNode;
}

const buttonStatusOrder = ["idle", "loading", "success", "error"] as const;

export const ButtonStatusButton = forwardRef<
  HTMLButtonElement,
  ButtonStatusButtonProps
>(function ButtonStatusButton({
    status,
    role = "primary",
    size = "md",
    statusLabels,
    statusKey,
    icon,
    disableOnError = false,
    wrap = false,
    disabled,
    className,
    children,
    type = "button",
    onClick,
    "aria-label": ariaLabel,
    "aria-pressed": ariaPressed,
    "aria-keyshortcuts": ariaKeyShortcuts,
    id,
    name,
    form,
    ...buttonProps
  }, ref) {
  const labels = resolveStatusLabels(children, statusLabels);
  if (status === "loading" && statusLabels?.loading == null) {
    console.warn('[WMDS Button] `status="loading"` without `statusLabels.loading`: say what is happening ("Saving…").');
  }
  const label = labels[status];
  // Busy states keep the button focusable: native `disabled` would drop keyboard focus to <body>
  // mid-submit. `aria-disabled` plus the click guard below block activation instead.
  const isBusyDisabled = !disabled && (status === "loading" || (status === "error" && disableOnError));
  const isDisabled = disabled || isBusyDisabled;
  const paint = getStatusPaint(status, role);

  return (
    <>
      <motion.button
        {...(buttonProps as unknown as ComponentProps<typeof motion.button>)}
        ref={ref}
        type={type}
        disabled={disabled}
        aria-disabled={isBusyDisabled || undefined}
        aria-busy={status === "loading" || undefined}
        aria-label={ariaLabel}
        aria-pressed={ariaPressed}
        aria-keyshortcuts={ariaKeyShortcuts}
        data-role={role}
        data-size={size}
        data-wrap={wrap ? "" : undefined}
        data-status={status}
        animate={paint}
        initial={false}
        className={cn(
          buttonBaseClasses,
          "justify-center",
          wrap ? buttonStatusWrapSizeClasses[size] : buttonStatusSizeClasses[size],
          buttonPillClass,
          getStatusShellClass(status, role),
          "overflow-hidden",
          // Busy, not disabled: keep the full fill (Y8). aria-disabled would otherwise dim it to 70%, which reads
          // as "can't press this" and drops the label under 4.5:1.
          isBusyDisabled && "aria-disabled:!opacity-100",
          className,
        )}
        whileTap={isDisabled ? undefined : { scale: 0.98 }}
        transition={statusMorphTransition}
        onClick={(event) => {
          if (isBusyDisabled) {
            // Also stops a submit button from submitting its form again.
            event.preventDefault();
            return;
          }
          onClick?.(event);
        }}
        id={id}
        name={name}
        form={form}
      >
        {/* Loading states Y8: the button keeps one width through idle, loading, success and error. Hidden
            copies of every state size one grid cell; the live state sits on top of them. With `wrap` they wrap
            too, so the height is the tallest state's in every state. */}
        <span className={cn("inline-grid items-center justify-items-center", wrap && "min-w-0")}>
          {buttonStatusOrder.map((each) => (
            <span
              key={each}
              aria-hidden
              className={cn(
                "invisible col-start-1 row-start-1 inline-flex items-center",
                wrap ? "min-w-0 max-w-full" : "whitespace-nowrap",
                (each !== "idle" || icon != null) && buttonStatusIconGapClasses[size],
              )}
            >
              {each !== "idle" || icon != null ? <span className={cn("shrink-0", buttonIconSizeClasses[size])} /> : null}
              {/* Generated text: sizes the cell without adding words to the button's text. */}
              <span data-label={labels[each]} className={cn("before:content-[attr(data-label)]", wrap && buttonWrapLabelClasses)} />
            </span>
          ))}
          <span
            className={cn(
              "col-start-1 row-start-1 inline-flex items-center",
              wrap && "min-w-0 max-w-full",
              (status !== "idle" || icon != null) && buttonStatusIconGapClasses[size],
            )}
          >
            <ButtonStatusIcon status={status} size={size} icon={icon} />
            <ButtonStatusLabel label={label} wrap={wrap} />
          </span>
        </span>
      </motion.button>
      {/* The announcement: a polite status beside the button, empty while idle, so mounting a button (or
          swapping one in) says nothing; "Sending…", "Sent" and the error are read as they arrive. Not inside
          the button, where it would join its name. */}
      <span role="status" className="sr-only" data-button-status-announcer="">
        {/* Keyed, so a new `statusKey` puts the same words in again and they are read again. */}
        {status === "idle" ? "" : <span key={statusKey ?? status}>{label}</span>}
      </span>
    </>
  );
});
