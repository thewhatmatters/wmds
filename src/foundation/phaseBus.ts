import { useSyncExternalStore } from "react";

/**
 * A state a story's play function sets from outside, by a window event: `new CustomEvent(name, { detail: phase })`.
 * It listens from the moment the file loads and keeps the last state. A listener added in an effect came too late when
 * a story was opened on its own in WebKit: the play function sent the first state before the effect ran, and the story
 * stayed at rest. Give the file's meta `beforeEach: bus.reset`, so each story starts at rest.
 */
export function phaseBus<Phase>(name: string, rest: Phase) {
  let now = rest;
  const changed = new Set<() => void>();
  const set = (phase: Phase) => {
    now = phase;
    for (const notify of changed) notify();
  };
  const subscribe = (notify: () => void) => {
    changed.add(notify);
    return () => void changed.delete(notify);
  };
  if (typeof window !== "undefined") window.addEventListener(name, (event) => set((event as CustomEvent<Phase>).detail));
  return {
    usePhase: () => [useSyncExternalStore(subscribe, () => now, () => rest), set] as const,
    send: (phase: Phase) => void window.dispatchEvent(new CustomEvent(name, { detail: phase })),
    reset: () => set(rest),
  };
}
