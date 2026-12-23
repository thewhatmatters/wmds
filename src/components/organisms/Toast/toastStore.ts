import type { ReactNode } from "react";
import type { ToastActionPlacement, ToastShape } from "./toastStyles";

export const toastTones = [
  "neutral",
  "success",
  "info",
  "warning",
  "error",
  /** Work in progress ("Saving…"): a spinner. Give it `duration: null` and update it with the result. */
  "loading",
] as const;

export type ToastTone = (typeof toastTones)[number];
export type ToastId = string;

export interface ToastAction {
  label: string;
  onClick: (id: ToastId) => void;
  /** Close after the action runs. Default `true`. */
  dismiss?: boolean;
}

export interface ToastOptions {
  id?: ToastId;
  title: ReactNode;
  description?: ReactNode;
  tone?: ToastTone;
  action?: ToastAction;
  /**
   * Where a card puts its action. `beside` (default): at the end of the row, a quiet button. `below`: under
   * the words and in line with them, a filled button, with the dismiss button on the title's line. For a
   * message that stays until someone acts on it. A pill keeps its action beside the words.
   */
  actionPlacement?: ToastActionPlacement;
  /** Auto-dismiss delay in milliseconds. `null` keeps the toast open. Default `5000`. */
  duration?: number | null;
  /** Show the dismiss IconButton. Default `true`. */
  dismissible?: boolean;
  /** This toast's own shape, in place of the **Toaster**'s: a message with a second line among pills. */
  shape?: ToastShape;
  /**
   * `false`: with `above` on the **Toaster** and no place there now (a dialog that stays open), show at once
   * at the Toaster's `position` instead. When the place is free again (the dialog closes), it fades out and
   * comes back there for the time it has left. Default `true`: wait for the place.
   */
  wait?: boolean;
  /**
   * What screen readers hear, when that is more than the words on screen ("Featured posts moved, 1 of 4").
   * Default: the title and description.
   */
  announcement?: string;
  /**
   * Where focus goes when the toast closes with focus inside it, or on a press of its buttons. Read as the
   * toast closes, so it may name a control the action brought back. Default (and when it returns nothing or
   * a control that is gone): the control that had focus before the toast took it.
   */
  returnFocus?: () => HTMLElement | null | undefined;
  /** Runs once the toast has closed, however it closed. Not when `add` with the same `id` replaces it. */
  onClose?: (id: ToastId) => void;
}

export interface ToastRecord
  extends Omit<ToastOptions, "id" | "tone" | "duration" | "dismissible"> {
  id: ToastId;
  tone: ToastTone;
  duration: number | null;
  dismissible: boolean;
  /** Goes up with each new message, so the same words sent twice are announced twice. */
  revision: number;
}

type ToastListener = () => void;

let nextToastId = 0;
let records: ToastRecord[] = [];
const listeners = new Set<ToastListener>();
/** Toasts whose time is stopped, with the number of reasons (pointer, focus, no place to show). */
const holds = new Map<ToastId, number>();
let focusRequest: ToastId | null = null;
let nextRevision = 0;
const timers = new Map<ToastId, ReturnType<typeof setTimeout>>();
/** When each running time ends, and what was left of one stopped by a move (`holdToast` `keepTime`). */
const endsAt = new Map<ToastId, number>();
const timeLeft = new Map<ToastId, number>();
const emptyServerSnapshot: ToastRecord[] = [];

function emit() {
  listeners.forEach((listener) => listener());
}

function stopTimer(id: ToastId) {
  const timer = timers.get(id);
  if (timer != null) clearTimeout(timer);
  timers.delete(id);
  endsAt.delete(id);
}

function scheduleDismiss(record: ToastRecord, time = record.duration) {
  stopTimer(record.id);
  timeLeft.delete(record.id);
  if (time == null || time <= 0 || holds.has(record.id)) return;

  endsAt.set(record.id, Date.now() + time);
  timers.set(
    record.id,
    setTimeout(() => {
      dismiss(record.id);
    }, time),
  );
}

/**
 * Stop a toast's time. The returned call lets go; when nothing holds it, the full time starts again, or with
 * `keepTime` (the toast only changes place) what was left of a time that was running.
 */
export function holdToast(id: ToastId, { keepTime = false }: { keepTime?: boolean } = {}): () => void {
  holds.set(id, (holds.get(id) ?? 0) + 1);
  const end = endsAt.get(id);
  if (!keepTime) timeLeft.delete(id);
  else if (end != null) timeLeft.set(id, Math.max(1, end - Date.now()));
  stopTimer(id);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    const left = (holds.get(id) ?? 1) - 1;
    if (left > 0) {
      holds.set(id, left);
      return;
    }
    holds.delete(id);
    const record = getToastRecord(id);
    if (record != null) scheduleDismiss(record, timeLeft.get(id));
  };
}

function add(options: ToastOptions): ToastId {
  const id = options.id ?? `wmds-toast-${++nextToastId}`;
  const record: ToastRecord = {
    id,
    title: options.title,
    description: options.description,
    tone: options.tone ?? "neutral",
    action: options.action,
    actionPlacement: options.actionPlacement,
    duration: options.duration === undefined ? 5000 : options.duration,
    dismissible: options.dismissible ?? true,
    shape: options.shape,
    wait: options.wait,
    announcement: options.announcement,
    returnFocus: options.returnFocus,
    onClose: options.onClose,
    revision: ++nextRevision,
  };
  const existingIndex = records.findIndex((item) => item.id === id);

  records =
    existingIndex === -1
      ? [...records, record]
      : records.map((item) => (item.id === id ? record : item));
  scheduleDismiss(record);
  emit();
  return id;
}

function dismiss(id?: ToastId) {
  const closed = id == null ? records : records.filter((record) => record.id === id);
  if (id == null) {
    records.forEach((record) => stopTimer(record.id));
  } else {
    stopTimer(id);
  }
  closed.forEach((record) => timeLeft.delete(record.id));
  records =
    id == null ? [] : records.filter((record) => record.id !== id);
  emit();
  closed.forEach((record) => record.onClose?.(record.id));
}

/**
 * Move focus to the toast's action (its dismiss button when it has none) — for a press that removes the
 * control it was on. Call it right after `add`. Does nothing for a toast that is waiting for a place to show.
 */
function focus(id: ToastId) {
  if (getToastRecord(id) == null) return;
  focusRequest = id;
  emit();
}

/** A new duration or handler alone is not a new message: nothing to fade or to announce. */
function changesMessage(record: ToastRecord, options: Partial<ToastOptions>): boolean {
  return (["title", "description", "tone", "announcement"] as const).some(
    (key) => key in options && options[key] !== record[key],
  );
}

function update(id: ToastId, options: Partial<Omit<ToastOptions, "id">>) {
  records = records.map((record) =>
    record.id === id
      ? {
          ...record,
          ...options,
          id,
          tone: options.tone ?? record.tone,
          duration:
            options.duration === undefined ? record.duration : options.duration,
          dismissible: options.dismissible ?? record.dismissible,
          revision: changesMessage(record, options) ? ++nextRevision : record.revision,
        }
      : record,
  );
  const updated = records.find((record) => record.id === id);
  if (updated != null) scheduleDismiss(updated);
  emit();
}

export const toast = {
  add,
  dismiss,
  update,
  focus,
};

export function subscribeToToasts(listener: ToastListener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getToastSnapshot() {
  return records;
}

export function getServerToastSnapshot(): ToastRecord[] {
  return emptyServerSnapshot;
}

export function getToastRecord(id: ToastId): ToastRecord | undefined {
  return records.find((record) => record.id === id);
}

export function getToastFocusRequest(): ToastId | null {
  return focusRequest;
}

export function clearToastFocusRequest() {
  if (focusRequest == null) return;
  focusRequest = null;
  emit();
}
