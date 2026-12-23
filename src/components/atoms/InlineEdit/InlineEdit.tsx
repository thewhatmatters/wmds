import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "../../../lib/cn";
import {
  inlineEditCount,
  inlineEditCounterClasses,
  inlineEditCounterTones,
  inlineEditFieldClasses,
  inlineEditFootClasses,
  inlineEditFootSpaceClasses,
  inlineEditMessageClasses,
  inlineEditMessageTones,
  inlineEditPlaceholderClasses,
  inlineEditReadClasses,
  inlineEditReadHoverClasses,
  inlineEditRootClasses,
} from "./inlineEditStyles";

export { inlineEditCount, type InlineEditCounterTone } from "./inlineEditStyles";

/** Layout-only — width, margin, grid placement. The type comes from the element around it. */
export type InlineEditLayoutClassName = string;

/** `idle` read state · `editing` field open · `saving` waiting on `onSave` · `error` a failed save or `status="error"`. */
export type InlineEditState = "idle" | "editing" | "saving" | "error";

/** Every word InlineEdit adds, for another language. */
export interface InlineEditLabels {
  /** Read state description. Default "Press Enter to edit". */
  hint?: string;
  /** Counter text. Default `(count, limit) => \`${count} of ${limit}\``. */
  counter?: (count: number, limit: number) => string;
  /** Past the soft `target`, announced once. Default `(count, target) => \`Over ${target}. It still saves.\``. */
  overTarget?: (count: number, target: number) => string;
  /** Past `maxLength`, shown under the field (live). Default `(over) => \`${over} characters too long. Shorten it to save.\`` ("1 character" for one). */
  overMax?: (over: number) => string;
  /** A rejected `onSave` with no `message` from the app. Default "Couldn't save. Try again." */
  saveFailed?: string;
}

export interface InlineEditProps {
  /** The saved text. The app owns it: update it in `onSave`. */
  value: string;
  /**
   * Called with the new text on Enter, on blur, or on Done on a phone keyboard — only when it
   * changed and fits `maxLength`. Return a promise to show the field as busy until it settles;
   * a rejection keeps the field open with the typed text (show why in `status` / `message`).
   */
  onSave: (next: string) => void | Promise<void>;
  /** What the text is — "Intro". Names the field and starts the read state's name. */
  label: string;
  /** Shown in the muted ink when `value` is empty, so there is something to press: "Add an intro". */
  placeholder?: string;
  /**
   * Wraps and grows line by line as people type. Enter still saves; Shift+Enter starts a new line.
   * Default `false` (one line; long text scrolls inside the field).
   */
  multiline?: boolean;
  /** Hard limit. Past it the counter and the field turn to the error tone and the text doesn't save until it fits. */
  maxLength?: number;
  /** Soft target, under `maxLength`. Past it the counter turns to the warning tone; the text still saves. */
  target?: number;
  /** `error` — a failed save or a rule the app checks. Pair with `message`. */
  status?: "error";
  /** Shown under the field in the tone of `status`, and read as the field's description. */
  message?: ReactNode;
  /** Every state change: `idle` → `editing` → `saving` → `idle` (or `error`). Drive a "Saving…" / "Saved" line from it. */
  onStateChange?: (state: InlineEditState) => void;
  /** After a save that went through (the promise resolved), with the saved text. */
  onSaved?: (value: string) => void;
  /** Text can't be edited (read state only, no well, no button). */
  readOnly?: boolean;
  /**
   * Show the well and a text cursor on hover, as a hint that the text can be edited. Default
   * `false`: hovering changes nothing; the focus ring and the editing state are the same either way.
   */
  hoverHint?: boolean;
  labels?: InlineEditLabels;
  className?: InlineEditLayoutClassName;
}

const defaultLabels: Required<InlineEditLabels> = {
  hint: "Press Enter to edit",
  counter: (count, limit) => `${count} of ${limit}`,
  overTarget: (_count, target) => `Over ${target}. It still saves.`,
  overMax: (over) => `${over} ${over === 1 ? "character" : "characters"} too long. Shorten it to save.`,
  saveFailed: "Couldn't save. Try again.",
};

/**
 * Text that edits in place and keeps its own type. At rest it is the text; hover and keyboard
 * focus show a well; Enter or a press opens a borderless field in the same face and size; Enter or
 * leaving saves; Escape puts the text back. A counter shows from 80% of the limit.
 */
export function InlineEdit({
  value,
  onSave,
  label,
  placeholder,
  multiline = false,
  maxLength,
  target,
  status,
  message,
  onStateChange,
  onSaved,
  readOnly = false,
  hoverHint = false,
  labels: labelsProp,
  className,
}: InlineEditProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [draft, setDraft] = useState(value);
  const fieldRef = useRef<HTMLTextAreaElement & HTMLInputElement>(null);
  const readRef = useRef<HTMLButtonElement>(null);
  /** After a keyboard save or Escape, focus goes back to the read state. Not after a blur save. */
  const returnFocus = useRef(false);
  const hintId = useId();
  const counterId = useId();
  const messageId = useId();
  const announceId = useId();

  const state: InlineEditState = saving ? "saving" : failed || status === "error" ? "error" : editing ? "editing" : "idle";
  const lastState = useRef<InlineEditState>(state);
  useEffect(() => {
    if (lastState.current === state) return;
    lastState.current = state;
    onStateChange?.(state);
  }, [state, onStateChange]);

  const length = [...draft].length;
  const count = inlineEditCount(length, maxLength, target);

  // Announce once when the text crosses the target or the limit, not on every keystroke.
  const [announcement, setAnnouncement] = useState("");
  const crossed = count.overMax ? "max" : count.overTarget ? "target" : "none";
  const lastCrossed = useRef(crossed);
  useEffect(() => {
    if (!editing || lastCrossed.current === crossed) {
      lastCrossed.current = crossed;
      return;
    }
    lastCrossed.current = crossed;
    // Past the limit the message under the field is live and says it; past the target only the counter changes, so say it here.
    if (crossed === "target" && target != null) setAnnouncement(labels.overTarget(length, target));
    else setAnnouncement("");
  }, [crossed, editing, length, maxLength, target, labels]);

  // Grow a multi-line field to its content where `field-sizing: content` is missing.
  const grow = useCallback(() => {
    const field = fieldRef.current;
    if (!field || !multiline || CSS.supports?.("field-sizing", "content")) return;
    field.style.height = "auto";
    field.style.height = `${field.scrollHeight}px`;
  }, [multiline]);

  useLayoutEffect(() => {
    if (!editing) return;
    const field = fieldRef.current;
    if (!field) return;
    grow();
    field.focus();
    const end = field.value.length;
    field.setSelectionRange(end, end);
  }, [editing, grow]);

  useEffect(() => {
    if (editing || !returnFocus.current) return;
    returnFocus.current = false;
    readRef.current?.focus();
  }, [editing]);

  function open() {
    if (readOnly) return;
    setDraft(value);
    setFailed(false);
    setEditing(true);
  }

  function close(refocus: boolean) {
    returnFocus.current = refocus;
    setEditing(false);
    setAnnouncement("");
  }

  function cancel() {
    setDraft(value);
    setFailed(false);
    close(true);
  }

  async function commit(refocus: boolean) {
    if (saving) return;
    if (count.overMax) return;
    if (draft === value) {
      setFailed(false);
      close(refocus);
      return;
    }
    const next = draft;
    let result: void | Promise<void>;
    try {
      result = onSave(next);
    } catch {
      setFailed(true);
      return;
    }
    if (result && typeof (result as Promise<void>).then === "function") {
      setSaving(true);
      try {
        await result;
      } catch {
        setSaving(false);
        setFailed(true);
        return;
      }
      setSaving(false);
    }
    setFailed(false);
    onSaved?.(next);
    close(refocus);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      cancel();
      return;
    }
    if (event.key === "Enter" && !(multiline && event.shiftKey)) {
      event.preventDefault();
      void commit(true);
    }
  }

  function onChange(event: ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) {
    setDraft(event.target.value);
    if (failed) setFailed(false);
    grow();
  }

  if (readOnly) {
    return <span className={cn(inlineEditRootClasses, "whitespace-pre-wrap", className)}>{value}</span>;
  }

  const empty = value.length === 0;
  const messageTone = status === "error" || failed || count.overMax ? "error" : count.overTarget ? "warning" : "muted";
  // In the field: the length problem first (it blocks the save), else the app's message, else a failed save's own words.
  const shownMessage =
    count.overMax && maxLength != null ? labels.overMax(length - maxLength) : (message ?? (failed ? labels.saveFailed : undefined));
  const describedBy = [count.shown ? counterId : null, shownMessage != null ? messageId : null].filter(Boolean).join(" ") || undefined;

  return (
    <span className={cn(inlineEditRootClasses, className)} data-slot="inline-edit" data-state={state} aria-busy={saving || undefined}>
      {editing ? (
        <>
          {multiline ? (
            <textarea
              ref={fieldRef}
              rows={1}
              aria-label={label}
              aria-describedby={describedBy}
              aria-invalid={count.overMax || status === "error" || failed || undefined}
              value={draft}
              readOnly={saving}
              enterKeyHint="done"
              className={inlineEditFieldClasses}
              onChange={onChange}
              onKeyDown={onKeyDown}
              onBlur={() => void commit(false)}
            />
          ) : (
            <input
              ref={fieldRef}
              type="text"
              aria-label={label}
              aria-describedby={describedBy}
              aria-invalid={count.overMax || status === "error" || failed || undefined}
              value={draft}
              readOnly={saving}
              enterKeyHint="done"
              className={inlineEditFieldClasses}
              onChange={onChange}
              onKeyDown={onKeyDown}
              onBlur={() => void commit(false)}
            />
          )}
          {/* Always mounted while editing, so its live message is heard when it first appears. */}
          {(
            <span className={cn(inlineEditFootClasses, (count.shown || shownMessage != null) && inlineEditFootSpaceClasses)}>
              {/* Live, so a failed save or a status the app sets while the field is open is heard. */}
              <span id={messageId} aria-live="polite" className={cn(inlineEditMessageClasses, inlineEditMessageTones[messageTone])}>
                {shownMessage}
              </span>
              {count.shown && count.limit != null ? (
                <span id={counterId} className={cn(inlineEditCounterClasses, inlineEditCounterTones[count.tone])}>
                  {labels.counter(length, count.limit)}
                </span>
              ) : null}
            </span>
          )}
        </>
      ) : (
        <>
          <button
            ref={readRef}
            type="button"
            className={cn(inlineEditReadClasses, hoverHint && inlineEditReadHoverClasses)}
            aria-describedby={[hintId, message != null ? messageId : null].filter(Boolean).join(" ")}
            onClick={open}
          >
            <span className="sr-only">{label}: </span>
            {empty ? <span className={inlineEditPlaceholderClasses}>{placeholder}</span> : value}
          </button>
          <span id={hintId} hidden>
            {labels.hint}
          </span>
          {message != null ? (
            <span className={cn(inlineEditFootClasses, inlineEditFootSpaceClasses)}>
              <span id={messageId} className={cn(inlineEditMessageClasses, inlineEditMessageTones[status === "error" ? "error" : "muted"])}>
                {message}
              </span>
            </span>
          ) : null}
        </>
      )}
      <span id={announceId} className="sr-only" aria-live="polite">
        {announcement}
      </span>
    </span>
  );
}
