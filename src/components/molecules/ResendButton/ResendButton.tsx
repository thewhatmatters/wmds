import { useEffect, useRef, useState } from "react";
import { Clock, RotateCw } from "lucide-react";
import { Button } from "../../atoms/Button/Button";
import { ButtonIcon } from "../../atoms/Button/ButtonIcon";
import { cn } from "../../../lib/cn";
import { formatCountdown, secondsUntil } from "./resendButtonMath";
import {
  resendButtonBleedClasses,
  resendButtonRootClasses,
  resendButtonWaitClasses,
} from "./resendButtonStyles";

export { formatCountdown } from "./resendButtonMath";

/** Layout-only — margin and placement. Not for colors, borders, or type. */
export type ResendButtonLayoutClassName = string;

export interface ResendButtonLabels {
  /** The button. Default "Resend code". */
  resend?: string;
  /** While the resend is in flight. Default "Sending…". */
  pending?: string;
  /** The wait. Default `(time) => \`Resend code in ${time}\``. */
  countdown?: (time: string) => string;
  /** Said once, politely, when the wait ends. Default "You can resend the code now." */
  ready?: string;
  /**
   * The rate-limit line. `time` is the formatted `lockedUntil`, or `null` when it's unknown.
   * Default "Resend available at {time}" / "Resend available in about an hour".
   */
  locked?: (time: string | null) => string;
}

export const resendButtonDefaultLabels: Required<ResendButtonLabels> = {
  resend: "Resend code",
  pending: "Sending…",
  countdown: (time) => `Resend code in ${time}`,
  ready: "You can resend the code now.",
  locked: (time) => (time == null ? "Resend available in about an hour" : `Resend available at ${time}`),
};

export interface ResendButtonProps {
  /** The wait before a resend, in seconds — at mount, after each resend, and on `restartKey`. Default `60`. */
  seconds?: number;
  /**
   * Sends a new code. Return a promise to show the pending state until it settles: when it fulfils
   * the wait starts again; when it rejects the button comes back so the visitor can retry.
   */
  onResend: () => void | Promise<unknown>;
  /** Pending, controlled — e.g. while a server action runs. Shows "Sending…" on the button. */
  pending?: boolean;
  /**
   * Rate limit: no resend until this time. `true` when the limit is known but its end isn't
   * ("in about an hour"). The countdown and the button are replaced by one line; past the time, the
   * button comes back.
   */
  lockedUntil?: Date | true | null;
  /** Change to start the wait again from `seconds` — e.g. after "Send a new code" elsewhere. */
  restartKey?: string | number;
  /** How `lockedUntil` is written. Default: the visitor's locale, hour and minute ("4:05 PM"). */
  formatTime?: (date: Date) => string;
  labels?: ResendButtonLabels;
  className?: ResendButtonLayoutClassName;
}

function defaultFormatTime(date: Date): string {
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(date);
}

/**
 * "Resend code in 0:58", then a **Button** that sends a new code. The countdown is not a live
 * region; the end of the wait is announced once.
 */
export function ResendButton({
  seconds = 60,
  onResend,
  pending: pendingProp,
  lockedUntil,
  restartKey,
  formatTime = defaultFormatTime,
  labels: labelsProp,
  className,
}: ResendButtonProps) {
  const labels = { ...resendButtonDefaultLabels, ...labelsProp };
  const wait = Math.max(0, Math.round(seconds));
  const [remaining, setRemaining] = useState(wait);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [inFlight, setInFlight] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [now, setNow] = useState<number | null>(null);
  const mounted = useRef(true);
  const rootRef = useRef<HTMLDivElement | null>(null);
  /** The button had focus when the wait restarted: hand focus to the wait line. */
  const buttonHadFocus = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // Start (or restart) the wait. The clock starts after mount, so the server and first render agree.
  useEffect(() => {
    setEndsAt(Date.now() + wait * 1000);
    setRemaining(wait);
    setAnnouncement("");
  }, [wait, restartKey]);

  useEffect(() => {
    if (endsAt == null) return;
    const tick = () => {
      const left = secondsUntil(endsAt, Date.now());
      setRemaining(left);
      if (left === 0) {
        setAnnouncement(wait > 0 ? labels.ready : "");
        window.clearInterval(timer);
      }
    };
    const timer = window.setInterval(tick, 250);
    tick();
    return () => window.clearInterval(timer);
    // `labels.ready` is read when the wait ends; a new label mid-wait need not restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endsAt, wait]);

  // A rate limit with a known end: check the clock until it passes.
  const lockedAt = lockedUntil instanceof Date ? lockedUntil.getTime() : null;
  useEffect(() => {
    if (lockedAt == null) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [lockedAt]);

  const locked =
    lockedUntil === true || (lockedAt != null && (now == null || now < lockedAt));
  const pending = pendingProp === true || inFlight;

  /** Start the wait again; remember whether the button (about to leave) has focus. */
  const restartWait = () => {
    const root = rootRef.current;
    buttonHadFocus.current = root != null && root.contains(document.activeElement);
    setEndsAt(Date.now() + wait * 1000);
    setRemaining(wait);
  };

  const handleResend = () => {
    if (pending) return;
    setAnnouncement("");
    const result = onResend();
    if (result == null || typeof (result as Promise<unknown>).then !== "function") {
      if (pendingProp == null) restartWait();
      return;
    }
    setInFlight(true);
    (result as Promise<unknown>).then(
      () => {
        if (!mounted.current) return;
        setInFlight(false);
        restartWait();
      },
      () => {
        if (mounted.current) setInFlight(false);
      },
    );
  };

  // A controlled `pending` that ends restarts the wait (the app's send went through).
  const wasPending = useRef(pendingProp === true);
  useEffect(() => {
    if (wasPending.current && pendingProp === false) restartWait();
    wasPending.current = pendingProp === true;
    // `restartWait` reads refs and setters only; re-running on its identity would restart the wait.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingProp, wait]);

  const state: "locked" | "waiting" | "pending" | "ready" = locked
    ? "locked"
    : pending
      ? "pending"
      : remaining > 0
        ? "waiting"
        : "ready";

  // The button leaves when the wait starts again; if it had focus, the wait line takes it, so focus
  // doesn't drop to the page.
  useEffect(() => {
    const root = rootRef.current;
    if (root == null) return;
    if (state === "waiting" || state === "locked") {
      if (buttonHadFocus.current) root.querySelector<HTMLElement>("[data-resend-wait]")?.focus();
      buttonHadFocus.current = false;
    }
  }, [state]);

  let content;
  if (state === "locked" || state === "waiting") {
    const time = lockedUntil instanceof Date ? formatTime(lockedUntil) : null;
    content = (
      <p className={resendButtonWaitClasses} data-resend-wait="" tabIndex={-1}>
        <ButtonIcon size="md">
          <Clock />
        </ButtonIcon>
        {state === "locked" ? (
          <span suppressHydrationWarning>{labels.locked(time)}</span>
        ) : (
          <span>{labels.countdown(formatCountdown(remaining))}</span>
        )}
      </p>
    );
  } else {
    content = (
      <Button
        role="ghost"
        size="md"
        icon={<RotateCw />}
        status={pending ? "loading" : "idle"}
        statusLabels={{ idle: labels.resend, loading: labels.pending }}
        onClick={handleResend}
        // Bleed the pill's inset so its glyph lines up with the clock on the wait line.
        className={resendButtonBleedClasses}
      >
        {labels.resend}
      </Button>
    );
  }

  return (
    <div
      ref={rootRef}
      className={cn(resendButtonRootClasses, className)}
      data-resend-state={state}
    >
      {content}
      {/* Polite, and said once: the countdown itself is never announced second by second. */}
      <span className="sr-only" role="status">
        {announcement}
      </span>
    </div>
  );
}
