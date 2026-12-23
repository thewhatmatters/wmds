import {
  forwardRef,
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { CircleAlert } from "lucide-react";
import { ButtonIcon } from "../../atoms/Button/ButtonIcon";
import { cn } from "../../../lib/cn";
import {
  activeCodeCells,
  caretAfterNormalize,
  completesCode,
  normalizeCodeDigits,
  resolveCodeInputGroups,
  resolveCodeInputLengths,
  splitCodeInputGroup,
} from "./codeInputMath";
import {
  codeInputCaretClasses,
  codeInputCellActiveClasses,
  codeInputCellClasses,
  codeInputCellReadOnlyClasses,
  codeInputCellSelectedClasses,
  codeInputCellSizeClasses,
  codeInputCellsClasses,
  codeInputCellsDividedClasses,
  codeInputDividerClasses,
  codeInputGroupClasses,
  codeInputGroupDefaultClasses,
  codeInputGroupDisabledClasses,
  codeInputGroupErrorClasses,
  codeInputMessageClasses,
  codeInputMessageErrorClasses,
  codeInputMessageNeutralClasses,
  codeInputMessageIconClasses,
  codeInputNativeClasses,
  codeInputRootClasses,
  codeInputRowClasses,
  codeInputRowSizeClasses,
  codeInputRunClasses,
  codeInputRunFirstClasses,
  codeInputRunSecondClasses,
  codeInputSlotCappedClasses,
  codeInputSlotClasses,
  type CodeInputSize,
} from "./codeInputStyles";

export { codeInputSizes, type CodeInputSize } from "./codeInputStyles";
export {
  codeInputMaxLength,
  codeInputMinLength,
  normalizeCodeDigits,
} from "./codeInputMath";

/** Layout-only — width, margin, placement. Not for colors, borders, or type. */
export type CodeInputLayoutClassName = string;

export const codeInputStatuses = ["error"] as const;
export type CodeInputStatus = (typeof codeInputStatuses)[number];

export interface CodeInputProps {
  /** Cells drawn, 4–8. Default `6`. */
  length?: number;
  /**
   * Digits kept, `length`–8. Default `length`. A 7- or 8-digit paste or autofill stays in the value
   * (and is what `onChange` / `onComplete` get); the cells show the first `length`.
   */
  maxLength?: number;
  /** Cell groups that add up to `length`, e.g. `[3, 3]` — a decorative divider sits between them. */
  groups?: readonly number[];
  /** Controlled value (digits). Pair with `onChange`. */
  value?: string;
  /** Uncontrolled starting value. */
  defaultValue?: string;
  /** Every edit, with non-digits already stripped. */
  onChange?: (value: string) => void;
  /**
   * The edit that leaves a new complete code — `length` digits typed, pasted or autofilled, or a
   * complete code replaced. Gets the whole value: 7 or 8 digits when that many arrived together.
   */
  onComplete?: (value: string) => void;
  /** `"error"` — error edge and ground on every group, `aria-invalid`. Pair with `message`. */
  status?: CodeInputStatus;
  /** Shown under the cells with an alert icon (`role="alert"`) and linked by `aria-describedby`. */
  message?: ReactNode;
  /** Native disabled — out of the tab order, dimmed. */
  disabled?: boolean;
  /** Read-only — "verifying": the digits stay, step back to muted and can't be edited. Focus stays. */
  readOnly?: boolean;
  /** `md` 48×56 cells, `lg` 58×64, `auto` (default) — `md` on phones, `lg` from `md` (768px). */
  size?: CodeInputSize;
  /** Set by **Field** (its label's `htmlFor`); give one when the field stands alone with `aria-labelledby`. */
  id?: string;
  name?: string;
  /** Needed when no **Field** label names the input — say how many digits ("Sign-in code, 6 digits"). */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** **Field** appends its hint here; the message id is added after it. */
  "aria-describedby"?: string;
  autoFocus?: boolean;
  onFocus?: (event: FocusEvent<HTMLInputElement>) => void;
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
  className?: CodeInputLayoutClassName;
}

function subscribeToNothing() {
  return () => undefined;
}

/** `false` on the server and in the hydration render, `true` from the render after it. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
}

interface CodeSelection {
  start: number;
  end: number;
}

/**
 * One-time code field — one real `<input inputMode="numeric" autoComplete="one-time-code">` laid
 * over drawn cells. Paste, autofill, password managers and screen readers see a single text field.
 */
export const CodeInput = forwardRef<HTMLInputElement, CodeInputProps>(function CodeInput(
  {
    length: lengthProp,
    maxLength: maxLengthProp,
    groups: groupsProp,
    value: valueProp,
    defaultValue,
    onChange,
    onComplete,
    status,
    message,
    disabled = false,
    readOnly = false,
    size = "auto",
    id,
    name,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    autoFocus,
    onFocus,
    onBlur,
    className,
  },
  forwardedRef,
) {
  const { length, maxLength } = resolveCodeInputLengths(lengthProp, maxLengthProp);
  const groups = resolveCodeInputGroups(length, groupsProp);
  const generatedId = useId();
  const inputId = id ?? `${generatedId}-input`;
  const messageId = message != null ? `${generatedId}-message` : undefined;
  const describedBy = [ariaDescribedBy, messageId].filter(Boolean).join(" ") || undefined;
  const invalid = status === "error";

  const isControlled = valueProp !== undefined;
  const [uncontrolled, setUncontrolled] = useState(() =>
    normalizeCodeDigits(defaultValue ?? "", maxLength),
  );
  const value = normalizeCodeDigits(isControlled ? valueProp : uncontrolled, maxLength);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const setRefs = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef != null) forwardedRef.current = node;
    },
    [forwardedRef],
  );

  const [focused, setFocused] = useState(false);
  const [selection, setSelection] = useState<CodeSelection>({ start: 0, end: 0 });
  /** Caret to restore after a strip re-renders the value (React moves it to the end). */
  const pendingCaret = useRef<number | null>(null);

  const readSelection = useCallback(() => {
    const input = inputRef.current;
    if (input == null) return;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? start;
    setSelection((current) =>
      current.start === start && current.end === end ? current : { start, end },
    );
  }, []);

  useLayoutEffect(() => {
    const input = inputRef.current;
    const caret = pendingCaret.current;
    if (input == null || caret == null) return;
    pendingCaret.current = null;
    if (document.activeElement === input) {
      input.setSelectionRange(caret, caret);
      readSelection();
    }
  }, [value, readSelection]);

  /**
   * Server HTML and no-JS: the row has no `data-ready`, so the real input shows as a plain field whenever
   * it holds focus or a value (always, with scripting off — `code-input-row` in the theme). Once hydrated
   * the cells take over in the same box. Digits typed before hydration are kept, and focus with them.
   */
  const hydrated = useHydrated();
  // On mount — straight after hydration commits, before the cells take over and React writes the value
  // back — keep what the browser holds: digits typed (or autofilled) into the server HTML, and focus.
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (input == null) return;
    const typed = normalizeCodeDigits(input.value, maxLength);
    if (typed !== value) {
      // The caret goes after the kept digits once the stripped value is written back.
      pendingCaret.current = typed.length;
      if (!isControlled) setUncontrolled(typed);
      onChange?.(typed);
      if (completesCode(value, typed, length)) onComplete?.(typed);
    }
    if (document.activeElement === input) {
      setFocused(true);
      readSelection();
    }
    // Once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    const next = normalizeCodeDigits(raw, maxLength);
    if (next !== raw) {
      pendingCaret.current = caretAfterNormalize(raw, event.target.selectionStart ?? raw.length, next.length);
    }
    if (next === value) {
      // Only stripped characters arrived: put the value (and caret) back.
      event.target.value = next;
      if (pendingCaret.current != null) {
        event.target.setSelectionRange(pendingCaret.current, pendingCaret.current);
        pendingCaret.current = null;
      }
      readSelection();
      return;
    }
    if (!isControlled) setUncontrolled(next);
    onChange?.(next);
    if (completesCode(value, next, length)) onComplete?.(next);
    readSelection();
  };

  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    setFocused(true);
    onFocus?.(event);
    // Select all on focus, so typing replaces a code that was wrong. After the pointer's own caret.
    const input = event.currentTarget;
    const atFocus = input.value;
    requestAnimationFrame(() => {
      // Skip when focus moved on, or typing already started in this frame.
      if (document.activeElement !== input || input.value !== atFocus) return;
      input.select();
      readSelection();
    });
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    setFocused(false);
    onBlur?.(event);
  };

  /** A press on a cell while focused puts the caret at that cell (or the end of the code). */
  const handlePointerUp = (event: PointerEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    if (document.activeElement !== input || input.selectionStart !== input.selectionEnd) return;
    const cell = (event.target as HTMLElement).ownerDocument
      .elementsFromPoint(event.clientX, event.clientY)
      .find((element) => element instanceof HTMLElement && element.dataset.codeCell != null) as
      | HTMLElement
      | undefined;
    if (cell == null) return;
    const index = Math.min(Number(cell.dataset.codeCell), value.length);
    input.setSelectionRange(index, index);
    readSelection();
  };

  const active = activeCodeCells(selection.start, selection.end, length);
  const hasRange = selection.end > selection.start;
  const showFocus = focused && !disabled && !readOnly;

  let cellIndex = 0;
  const renderCells = (count: number) =>
    Array.from({ length: count }, () => {
      const index = cellIndex++;
      const digit = value[index] ?? "";
      const isActive = showFocus && index >= active.start && index < active.end;
      const isCaretCell = showFocus && !hasRange && isActive && digit === "";
      return (
        <span
          key={index}
          data-code-cell={index}
          data-active={isActive || undefined}
          className={cn(
            codeInputCellClasses,
            codeInputCellSizeClasses[size],
            readOnly && codeInputCellReadOnlyClasses,
            isActive && (hasRange ? codeInputCellSelectedClasses : codeInputCellActiveClasses),
          )}
        >
          {digit}
          {isCaretCell ? <span className={codeInputCaretClasses} /> : null}
        </span>
      );
    });

  // Two equal groups (or one) fill the row when they stack; any others keep full-size cells there.
  const capped = groups.length > 2 || groups.some((groupSize) => groupSize !== groups[0]);
  const rendered = groups.map((groupSize, groupIndex) => {
    const runs = groups.length === 1 ? splitCodeInputGroup(groupSize) : [groupSize];
    return (
      <span
        key={`group-${groupIndex}`}
        className={cn(codeInputSlotClasses, capped && codeInputSlotCappedClasses)}
        style={{ "--code-input-group": groupSize } as CSSProperties}
      >
        {groupIndex > 0 ? <span aria-hidden data-code-divider="" className={codeInputDividerClasses[size]} /> : null}
        <span
          // The drawn cells are a picture of the input's value: hidden from assistive tech.
          aria-hidden
          data-code-group=""
          className={cn(
            codeInputGroupClasses,
            invalid ? codeInputGroupErrorClasses : codeInputGroupDefaultClasses,
            disabled && codeInputGroupDisabledClasses,
          )}
        >
          {runs.map((run, runIndex) => (
            <span
              key={runIndex}
              className={cn(
                codeInputRunClasses,
                runs.length > 1 && (runIndex === 0 ? codeInputRunFirstClasses : codeInputRunSecondClasses),
              )}
              style={{ "--code-input-run": run } as CSSProperties}
            >
              {renderCells(run)}
            </span>
          ))}
        </span>
      </span>
    );
  });

  return (
    <div className={cn(codeInputRootClasses, className)} data-status={status}>
      <div
        className={cn(codeInputRowClasses, codeInputRowSizeClasses[size])}
        style={{ "--code-input-length": length, "--code-input-groups": groups.length } as CSSProperties}
        data-code-row=""
        data-ready={hydrated ? "" : undefined}
      >
        <span
          data-code-cells=""
          className={cn(codeInputCellsClasses, groups.length > 1 && codeInputCellsDividedClasses)}
        >
          {rendered}
        </span>
        <input
          ref={setRefs}
          id={inputId}
          name={name}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="off"
          value={value}
          // Before hydration only: lets the theme tell an empty field from one that holds digits.
          placeholder={hydrated ? undefined : " "}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onSelect={readSelection}
          onKeyUp={readSelection}
          onPointerUp={handlePointerUp}
          disabled={disabled}
          readOnly={readOnly}
          autoFocus={autoFocus}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          data-length={length}
          className={codeInputNativeClasses}
        />
      </div>
      {message != null ? (
        <p
          id={messageId}
          role={invalid ? "alert" : undefined}
          className={cn(codeInputMessageClasses, invalid ? codeInputMessageErrorClasses : codeInputMessageNeutralClasses)}
        >
          {invalid ? (
            <span className={codeInputMessageIconClasses}>
              <ButtonIcon size="sm">
                <CircleAlert />
              </ButtonIcon>
            </span>
          ) : null}
          {/* A long word (an email address) breaks at the box's edge instead of running out of it. */}
          <span className="min-w-0 wrap-break-word">
            {invalid ? <span className="sr-only">Error: </span> : null}
            {message}
          </span>
        </p>
      ) : null}
    </div>
  );
});
