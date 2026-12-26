import { forwardRef, useId, useRef, useState, type InputHTMLAttributes, type ReactElement } from "react";
import { cn } from "../../../lib/cn";
import { useFit } from "../../../lib/useFit";
import { useNameWarning } from "../../../lib/useNameWarning";
import { Button, type ButtonRole } from "../../atoms/Button/Button";
import { type ButtonStatus } from "../../atoms/Button/buttonStatusStyles";
import { Input } from "../../atoms/Input/Input";
import { type InputStatus } from "../../atoms/Input/inputShellStyles";
import { InputStatusBanner, warnStatusWithoutMessage } from "../../atoms/inputShared/InputStatusBanner";
import {
  searchBannerSizes,
  searchButtonSizeClasses,
  searchButtonStackedClasses,
  searchFieldMinRem,
  searchFieldPillClasses,
  searchInlineInputClasses,
  searchInlineInputVariantClasses,
  searchInputStackedClasses,
  searchInsetButtonClasses,
  searchShellClasses,
  searchShellFillClasses,
  searchShellRestBorderClasses,
  searchShellStackedClasses,
  searchShellStatusBorderClasses,
  type SearchSize,
  type SearchVariant,
} from "./searchStyles";

export type { SearchSize, SearchVariant } from "./searchStyles";
export { searchSizes, searchVariants } from "./searchStyles";

/** Layout-only — width, margin, flex placement. */
export type SearchLayoutClassName = string;

export interface SearchProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "width"> {
  size?: SearchSize;
  /**
   * `glass` frosts the pill over whatever sits behind it (a picture, a scene), with a hairline edge:
   * the same glass as Card and PromptBar (`--card-glass-tint`, `--card-glass-blur`). Default `surface`.
   */
  variant?: SearchVariant;
  /**
   * The field's name, read by screen readers (Labels and placeholders F7, F10). It may stay visually
   * hidden: a search field alone with its button is the one place a hidden label is allowed.
   */
  label?: string;
  /** Trailing inset action — e.g. "Use my location", "GO". */
  actionLabel: string;
  onAction?: () => void;
  actionRole?: ButtonRole;
  actionDisabled?: boolean;
  /**
   * `submit` makes the inset action the form's submit button, so Enter and a click both send the form (a
   * newsletter or waitlist signup). Default `button`: it calls `onAction` only.
   */
  actionType?: "button" | "submit";
  /**
   * The inset action's send state: `loading` shows a spinner beside `actionStatusLabels.loading`, marks the
   * button busy and blocks a second press or Enter; `success` and `error` confirm. The button keeps its
   * width, its height and the keyboard focus through all four. Pass `"idle"` at rest (not `undefined`), so
   * the button stays the same element when a send starts.
   */
  actionStatus?: ButtonStatus;
  /** The action's words per state, kept short ("Subscribing…", "Subscribed", "Retry"). `idle` defaults to `actionLabel`. */
  actionStatusLabels?: Partial<Record<ButtonStatus, string>>;
  /** Leading Lucide icon on the input. */
  icon?: ReactElement;
  /** Validation status: the pill's border takes the colour and, with `message`, the band opens under it. */
  status?: InputStatus;
  /** What's wrong and how to fix it, in the band under the pill (Errors and validation V6, V10). Needs `status`. */
  message?: string;
  className?: SearchLayoutClassName;
}

/** `stacked` when the field, without the button, has less than {@link searchFieldMinRem} beside it. */
function chooseSearchFit(root: HTMLElement): "stacked" | null {
  const field = root.querySelector("input");
  if (field == null) return null;
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return field.offsetWidth < searchFieldMinRem * rem ? "stacked" : null;
}

/**
 * Inline search pill — bare {@link Input} + inset {@link Button} in one shell.
 * Expanded search row — input + inset action button. Parent owns collapse/expand when morphing.
 * Where the field would have under 6.5rem beside the button, the button goes under it at the field's width and height.
 */
export const Search = forwardRef<HTMLInputElement, SearchProps>(function Search(
  {
    size = "md",
    variant = "surface",
    label,
    actionLabel,
    onAction,
    actionRole = "primary",
    actionDisabled,
    actionType = "button",
    actionStatus,
    actionStatusLabels,
    icon,
    status,
    message,
    className,
    disabled,
    ...inputProps
  },
  ref,
) {
  const buttonSize = searchButtonSizeClasses[size];
  const messageId = `${useId()}-message`;
  const rootRef = useRef<HTMLDivElement>(null);
  const [stacked, setStacked] = useState(false);
  const [restsWithStatus] = useState(actionStatus != null);
  useFit(rootRef, chooseSearchFit, (shape) => setStacked(shape === "stacked"));
  warnStatusWithoutMessage("Search", status, message);
  const hasMessage = status != null && message != null && message.length > 0;
  const describedBy = [inputProps["aria-describedby"], hasMessage ? messageId : undefined].filter(Boolean).join(" ") || undefined;
  useNameWarning(
    rootRef,
    (label ?? inputProps["aria-label"] ?? inputProps["aria-labelledby"]) != null,
    "[WMDS Search] Provide `label` (it can stay hidden), `aria-label`, or `aria-labelledby`.",
  );

  // One tree whether or not a message shows, so React keeps the same <input>: what people typed and the focus
  // survive the band opening (Errors and validation V4).
  const pillClasses = cn(
    searchShellClasses[size],
    searchShellFillClasses[variant],
    status != null ? searchShellStatusBorderClasses[status] : searchShellRestBorderClasses[variant],
  );
  return (
    <div ref={rootRef} className={cn("group/search relative flex w-full flex-col", className)}>
      <div data-variant={variant} data-field-shell="" className={cn(pillClasses, searchShellStackedClasses)}>
        <div data-field-shell="" className={cn(pillClasses, searchFieldPillClasses)}>
          <Input
            {...inputProps}
            aria-label={inputProps["aria-label"] ?? label}
            aria-describedby={describedBy}
            aria-invalid={status === "error" || inputProps["aria-invalid"] || undefined}
            ref={ref}
            inline
            size={size}
            disabled={disabled}
            icon={icon}
            className={cn(searchInlineInputClasses[size], searchInlineInputVariantClasses[variant], searchInputStackedClasses[size])}
          />
        </div>
        <Button
          type={actionType}
          role={actionRole}
          size={buttonSize}
          // Under the field, a label wider than the field wraps instead of being cut. A plain button's does already, and
          // `wrap` would make it narrower beside the field too, where the choice is measured.
          wrap={stacked && restsWithStatus}
          disabled={disabled || actionDisabled}
          status={actionStatus}
          statusLabels={actionStatus != null ? actionStatusLabels : undefined}
          className={cn(searchInsetButtonClasses, searchButtonStackedClasses[size])}
          onClick={onAction}
        >
          {actionLabel}
        </Button>
      </div>
      {hasMessage ? (
        <InputStatusBanner status={status} message={message} messageId={messageId} size={searchBannerSizes[size]} messagePosition="bottom" />
      ) : null}
    </div>
  );
});
