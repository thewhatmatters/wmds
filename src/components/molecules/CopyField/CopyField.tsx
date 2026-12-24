import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ClipboardEventHandler,
  type FocusEventHandler,
  type KeyboardEventHandler,
  type MouseEventHandler,
  type ReactNode,
} from "react";
import { Copy } from "lucide-react";
import { Button, buttonStatusHoldMs, type ButtonStatus } from "../../atoms/Button/Button";
import { Input } from "../../atoms/Input/Input";
import { DisabledReason } from "../../atoms/Tooltip/DisabledReason";
import { cn } from "../../../lib/cn";
import { useFit } from "../../../lib/useFit";
import {
  copyFieldButtonClasses,
  copyFieldClasses,
  copyFieldDrawnSelectionClasses,
  copyFieldDrawnValueClasses,
  copyFieldDrawnValueDisabledClasses,
  copyFieldHintClasses,
  copyFieldLabelClasses,
  copyFieldShellClasses,
  copyFieldShellStackedClasses,
  copyFieldStackMaxRem,
  copyFieldValueBoxClasses,
  copyFieldValueClasses,
  copyFieldValueMinRem,
} from "./copyFieldStyles";

export const copyFieldStates = ["idle", "copied", "fallback"] as const;

export type CopyFieldState = (typeof copyFieldStates)[number];

/** Idle button label. */
export const copyFieldCopyLabel = "Copy key";

/** Confirmation label. Holds for {@link buttonStatusHoldMs}, then returns to idle. */
export const copyFieldCopiedLabel = "Copied";

/** Shown when the Clipboard API is missing or blocked. */
export const copyFieldFallbackHint = "Press Cmd/Ctrl+C to copy.";

/** Layout-only — width, margin, flex placement. Not for color or type. */
export type CopyFieldLayoutClassName = string;

export interface CopyFieldProps {
  /** Read-only value to copy, and to show unless `displayValue` is set. Never logged. */
  value: string;
  /**
   * What the field shows in place of `value` — `pitchkit.app/k/noor` for `https://pitchkit.app/k/noor`. The button, and
   * Cmd/Ctrl+C on the whole field, still copy `value`; screen readers are told so (`copyDescription`).
   * Use it only when the short and the full address open the same page; show an address in full when shortening it would
   * hide something, such as a tracking part.
   */
  displayValue?: string;
  /**
   * With a `displayValue`: what screen readers hear with the field and the button. Set it when `value` should not be
   * read out (a masked key: "Copies the whole key") or in another language. @default "Copies {value}"
   */
  copyDescription?: string;
  /**
   * There is nothing to copy yet. The button stays in the tab order (`aria-disabled`) and copies nothing; the value is
   * dimmed and can't be selected. Say why in `disabledReason`.
   */
  disabled?: boolean;
  /** Why it is disabled: a **Tooltip** on the button (hover, keyboard focus, a tap), and read with it. */
  disabledReason?: ReactNode;
  /** Visible label. Provide this or `aria-label`. */
  label?: string;
  /** Accessible name when `label` is omitted. */
  "aria-label"?: string;
  /** Idle button label. @default "Copy key" */
  copyLabel?: string;
  /** Confirmation label. @default "Copied" */
  copiedLabel?: string;
  /**
   * Hint when the Clipboard API is missing or blocked.
   * @default "Press Cmd/Ctrl+C to copy."
   */
  fallbackHint?: string;
  /**
   * Pin the appearance. Omit so a click copies and "Copied" returns to idle
   * after `buttonStatusHoldMs` (2s). `"copied"` and `"fallback"` are for specimens.
   */
  state?: CopyFieldState;
  id?: string;
  className?: CopyFieldLayoutClassName;
}

function clipboardWrite(): ((text: string) => Promise<void>) | null {
  if (typeof navigator === "undefined") return null;
  const clipboard = navigator.clipboard;
  if (clipboard == null || typeof clipboard.writeText !== "function") return null;
  return (text) => clipboard.writeText(text);
}

function selectFieldText(field: HTMLInputElement) {
  field.select();
  const length = field.value.length;
  try {
    field.setSelectionRange(0, length);
  } catch {
    // `setSelectionRange` rejects some input types. This field is text.
  }
}

/**
 * `stacked` when the value is cut and has less than {@link copyFieldValueMinRem} beside the button, in a field
 * narrower than {@link copyFieldStackMaxRem}.
 */
function chooseCopyFit(shell: HTMLElement): "stacked" | null {
  const field = shell.querySelector("input");
  if (field == null) return null;
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  if (shell.offsetWidth >= copyFieldStackMaxRem * rem) return null;
  const cut = field.scrollWidth > field.clientWidth;
  return cut && field.clientWidth < copyFieldValueMinRem * rem ? "stacked" : null;
}

/**
 * Read-only monospace value plus a button that copies it.
 * The button sits inside the pill, at the trailing end, the way PromptBar seats send.
 * The value is never written to the console.
 */
export const CopyField = forwardRef<HTMLInputElement, CopyFieldProps>(function CopyField(
  {
    value,
    displayValue,
    copyDescription,
    disabled = false,
    disabledReason,
    label,
    "aria-label": ariaLabel,
    copyLabel = copyFieldCopyLabel,
    copiedLabel = copyFieldCopiedLabel,
    fallbackHint = copyFieldFallbackHint,
    state,
    id,
    className,
  },
  ref,
) {
  const hintId = useId();
  const labelId = useId();
  const copiesId = useId();
  const reasonId = useId();
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const fieldRef = useRef<HTMLInputElement | null>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const [stacked, setStacked] = useState(false);
  useFit(shellRef, chooseCopyFit, (shape) => setStacked(shape === "stacked"));
  const mountedRef = useRef(true);
  const [internal, setInternal] = useState<CopyFieldState>("idle");
  // One count per attempt: each copy (or each refused copy) is announced again, even with the same words.
  const [attempts, setAttempts] = useState(0);
  const controlled = state !== undefined;
  // Disabled drops a "Copied" or a hint still showing, and neither comes back when it is enabled again.
  if (disabled && internal !== "idle") setInternal("idle");
  const phase = disabled ? "idle" : (state ?? internal);
  const shown = displayValue ?? value;
  const differs = !disabled && shown !== value;
  const reason = disabled ? disabledReason : null;

  const setField = useCallback(
    (node: HTMLInputElement | null) => {
      fieldRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref != null) ref.current = node;
    },
    [ref],
  );

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // The hold restarts with every copy, so a second copy keeps "Copied" up for a full hold.
  useEffect(() => {
    if (controlled || internal !== "copied") return;
    const timer = window.setTimeout(() => setInternal("idle"), buttonStatusHoldMs);
    return () => window.clearTimeout(timer);
  }, [attempts, controlled, internal]);

  useEffect(() => {
    if (phase !== "fallback") return;
    const field = fieldRef.current;
    if (field == null) return;
    field.focus();
    selectFieldText(field);
  }, [phase]);

  const buttonStatus: ButtonStatus = phase === "copied" ? "success" : "idle";

  async function copy() {
    const write = clipboardWrite();
    if (write != null) {
      try {
        await write(value);
        if (!mountedRef.current || controlled) return;
        setInternal("copied");
        setAttempts((count) => count + 1);
        return;
      } catch {
        // Clipboard API blocked. Do not log — a rejection can include the value.
      }
    }

    if (!mountedRef.current) return;
    const field = fieldRef.current;
    if (field != null) {
      field.focus();
      selectFieldText(field);
      try {
        document.execCommand("copy");
      } catch {
        // The hint tells the visitor to press the shortcut.
      }
    }
    if (!mountedRef.current || controlled) return;
    setInternal("fallback");
    setAttempts((count) => count + 1);
  }

  const onFocus: FocusEventHandler<HTMLInputElement> = () => {
    const field = fieldRef.current;
    if (field != null) selectFieldText(field);
  };

  // The whole field selected is the value, not the words shown for it. A part of it is copied as it is.
  const onCopy: ClipboardEventHandler<HTMLInputElement> = (event) => {
    const field = event.currentTarget;
    if (!differs || field.selectionStart !== 0 || field.selectionEnd !== field.value.length) return;
    event.preventDefault();
    event.clipboardData.setData("text/plain", value);
  };

  const onMouseUp: MouseEventHandler<HTMLInputElement> = (event) => {
    event.preventDefault();
  };

  const onButtonKeyDown: KeyboardEventHandler<HTMLButtonElement> = (event) => {
    if (event.repeat) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    // preventDefault stops the browser from clicking again, so Enter and Space copy once.
    event.preventDefault();
    event.currentTarget.click();
  };

  return (
    <div className={cn(copyFieldClasses, className)}>
      {label != null ? (
        <label id={labelId} htmlFor={fieldId} className={copyFieldLabelClasses}>
          {label}
        </label>
      ) : null}
      <div ref={shellRef} data-field-shell="" className={cn(copyFieldShellClasses, copyFieldShellStackedClasses)}>
        <span className={copyFieldValueBoxClasses}>
          <span aria-hidden className={cn(copyFieldDrawnValueClasses, disabled && copyFieldDrawnValueDisabledClasses)} data-slot="copy-field-lines">
            <span className={copyFieldDrawnSelectionClasses}>{shown}</span>
          </span>
          <Input
            ref={setField}
            id={fieldId}
            inline
            mono
            readOnly
            disabled={disabled}
            value={shown}
            aria-labelledby={label != null ? labelId : undefined}
            aria-label={label == null ? ariaLabel : undefined}
            spellCheck={false}
            autoComplete="off"
            aria-describedby={[differs && copiesId, phase === "fallback" && hintId].filter(Boolean).join(" ") || undefined}
            className={copyFieldValueClasses}
            onFocus={onFocus}
            onCopy={onCopy}
            onMouseUp={onMouseUp}
          />
        </span>
        <DisabledReason id={reasonId} reason={reason}>
          <Button
            type="button"
            role="secondary"
            size="sm"
            // Under the value: a label wider than the field wraps instead of being cut.
            wrap={stacked}
            icon={<Copy strokeWidth={2} />}
            status={buttonStatus}
            statusLabels={{ success: copiedLabel }}
            statusKey={attempts}
            // The name stays the action ("Copy key") while the label shows "Copied"; the polite status
            // beside the button says "Copied", once per copy.
            aria-label={copyLabel}
            aria-describedby={reason != null ? reasonId : differs ? copiesId : undefined}
            disabled={disabled}
            className={copyFieldButtonClasses}
            onKeyDown={onButtonKeyDown}
            onClick={() => {
              void copy();
            }}
          >
            {copyLabel}
          </Button>
        </DisabledReason>
      </div>
      {differs ? (
        <span id={copiesId} className="sr-only">
          {copyDescription ?? `Copies ${value}`}
        </span>
      ) : null}
      <p
        id={hintId}
        role="status"
        aria-live="polite"
        className={cn(copyFieldHintClasses, phase !== "fallback" && "sr-only")}
      >
        {phase === "fallback" ? <span key={attempts}>{fallbackHint}</span> : ""}
      </p>
    </div>
  );
});
