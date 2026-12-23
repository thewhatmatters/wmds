import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  clearToastFocusRequest,
  getToastFocusRequest,
  holdToast,
  type ToastId,
  type ToastRecord,
} from "./toastStore";

/** Space kept to the far edge of the window; the near one is the list's own place. */
const edgePx = 16;

interface Fit {
  shown: ToastId[];
  /** The messages this was measured for. */
  measured: string;
  maxHeight?: number;
}

function keyOf(records: ToastRecord[]): string {
  return JSON.stringify(records.map((record) => record.id));
}

/**
 * How many messages of a list fit in the window, oldest first, so one that shows is never pushed out by a new
 * one. The oldest always shows. The others wait until there is room. They were read out already, so the time of
 * one that waits runs on, and it closes unseen when that has passed; one without a time keeps waiting.
 */
export function useToastListFit({
  enabled,
  records,
  candidates,
}: {
  enabled: boolean;
  records: ToastRecord[];
  /** The oldest ones, up to the Toaster's maximum: all are laid out, so their height is known. */
  candidates: ToastRecord[];
}): { regionRef: (element: HTMLElement | null) => void; shown: ToastId[]; maxHeight?: number } {
  const regionElement = useRef<HTMLElement | null>(null);
  const regionRef = useCallback((element: HTMLElement | null) => {
    regionElement.current = element;
  }, []);
  const [fit, setFit] = useState<Fit>({ shown: [], measured: keyOf([]) });
  const candidateKey = keyOf(candidates);

  const measure = useCallback(() => {
    const region = regionElement.current;
    const list = region?.querySelector("ol");
    if (region == null || list == null) return;
    const box = region.getBoundingClientRect();
    const near = region.dataset.position?.startsWith("top") ? box.top : window.innerHeight - box.bottom;
    const room = Math.max(0, Math.floor(window.innerHeight - near - Math.min(near, edgePx)));
    const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
    const items = Array.from(list.querySelectorAll<HTMLElement>(":scope > li"));
    const height = (item: HTMLElement) => item.offsetHeight + gap;
    // One that is fading out still takes its place.
    let used = items.filter((item) => "leaving" in item.dataset).reduce((sum, item) => sum + height(item), -gap);
    const ids = JSON.parse(candidateKey) as ToastId[];
    const shown: ToastId[] = [];
    for (const id of ids) {
      const item = items.find((node) => node.dataset.toastId === id && !("leaving" in node.dataset));
      if (item == null) break;
      used += height(item);
      if (shown.length > 0 && used > room) break;
      shown.push(id);
    }
    setFit((current) =>
      current.measured === candidateKey && current.maxHeight === room && current.shown.join() === shown.join()
        ? current
        : { shown, measured: candidateKey, maxHeight: room },
    );
  }, [candidateKey]);

  // Before the first paint of a new message, and again when its words change.
  useLayoutEffect(() => {
    if (enabled) measure();
  }, [enabled, measure, records]);

  useEffect(() => {
    const list = regionElement.current?.querySelector("ol");
    if (!enabled || list == null) return undefined;
    // Larger text, or a message that has left.
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [enabled, measure]);

  const settled = enabled && fit.measured === candidateKey;
  const waiting = settled ? records.filter((record) => !fit.shown.includes(record.id)) : [];
  const waitingKey = keyOf(waiting);

  // One that gets its room before its time has passed is seen for its full time.
  const waited = useRef<ToastId[]>([]);
  useEffect(() => {
    if (!settled) return;
    waited.current.filter((id) => fit.shown.includes(id)).forEach((id) => holdToast(id)());
    waited.current = JSON.parse(waitingKey) as ToastId[];
  }, [settled, waitingKey, fit.shown]);

  // Focus asked for a toast with no room now is dropped: it must not jump there later.
  useEffect(() => {
    const request = getToastFocusRequest();
    if (request != null && (JSON.parse(waitingKey) as ToastId[]).includes(request)) clearToastFocusRequest();
  }, [waitingKey, records]);

  return { regionRef, shown: fit.shown, maxHeight: fit.maxHeight };
}
