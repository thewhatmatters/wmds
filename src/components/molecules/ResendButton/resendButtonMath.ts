/** Pure helpers for **ResendButton** — no React, unit-tested. */

/** Whole seconds left until `endsAt` (rounded up; never below 0). */
export function secondsUntil(endsAt: number, now: number): number {
  return Math.max(0, Math.ceil((endsAt - now) / 1000));
}

/** "0:58", "1:00", "12:05" — minutes, then two-digit seconds. */
export function formatCountdown(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}
