/** Whole seconds as `0:12`, `12:05` or `1:02:05`. */
export function videoPlayerClock(seconds: number): string {
  const whole = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const rest = String(whole % 60).padStart(2, "0");
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}` : `${minutes}:${rest}`;
}

/** The time in steps of a four-hundredth of the video: finer than a track can show, and few enough to draw. */
export function videoPlayerStep(time: number, duration: number): number {
  const step = duration / 400;
  return step > 0 ? Math.min(duration, Math.round(time / step) * step) : 0;
}
