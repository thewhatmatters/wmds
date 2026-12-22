import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { toastFadeSeconds } from "./toastStyles";

/**
 * `waiting`: looking for its place (first frames, or fading out to move). `shown`: in place.
 * `held`: nowhere to show: no element, an inert one, or no room above it.
 */
export type ToastPlaceStatus = "waiting" | "shown" | "held";

const gapPx = 12;
const edgePx = 16;
/** Free space kept over the toast: a 48px pill needs 72px above its element. */
const topPx = 12;
/** Frames the element must stand still before the toast comes in, and before measuring stops. */
const stillFrames = 3;
const restFrames = 20;
/** An element that never stops animating doesn't hold the toast back longer than this. */
const settleMs = 1000;

/** An element inside an open Popover, Sheet or Dialog stands for that panel. */
export function toastSurface(above: HTMLElement): HTMLElement {
  return above.closest<HTMLElement>('[role="dialog"], [role="alertdialog"]') ?? above;
}

function isModal(surface: HTMLElement): boolean {
  return surface.getAttribute("aria-modal") === "true";
}

/**
 * In a modal the toast goes last inside it (its focus loop, and what screen readers may reach); beside
 * anything else it goes right after it, which is also its place in the Tab order.
 */
function attach(host: HTMLElement, surface: HTMLElement) {
  if (isModal(surface)) surface.append(host);
  else surface.after(host);
}

function isAttached(host: HTMLElement, surface: HTMLElement): boolean {
  return isModal(surface) ? host.parentElement === surface : host.previousElementSibling === surface;
}

function isAnimating(surface: HTMLElement): boolean {
  return (surface.getAnimations?.() ?? []).some(
    (animation) =>
      animation.playState === "running" && Number.isFinite(Number(animation.effect?.getComputedTiming().endTime)),
  );
}

interface PlaceState {
  surface: HTMLElement | null;
  frame: number;
  leaveAt: number;
  since: number;
  still: number;
  last: string;
  left: number;
  top: number;
  status: ToastPlaceStatus;
  /** The element that can take a toast now; `null` while there is none, or it is behind a modal. */
  free: HTMLElement | null;
}

/**
 * Keeps a host element beside `above` and the region in it 12px above that element, centred. It measures
 * while something moves and stops once everything rests. A change of element fades the toast out, moves the
 * host, and lets it in again: it never travels.
 */
export function useToastPlace({
  above,
  active,
  message,
}: {
  above: HTMLElement | null;
  /** There is a toast, or one still leaving. */
  active: boolean;
  /** Changes with each message: the toast's size may have changed. */
  message: number;
}): {
  host: HTMLElement;
  regionRef: (element: HTMLElement | null) => void;
  status: ToastPlaceStatus;
  /** Changes each time an element comes free: a dialog over it closed, or it is another element. */
  freed: number;
} {
  const [host] = useState(() => {
    const element = document.createElement("div");
    element.style.display = "contents";
    return element;
  });
  const [status, setStatusState] = useState<ToastPlaceStatus>("waiting");
  const [freed, setFreed] = useState(0);
  const region = useRef<HTMLElement | null>(null);
  const regionRef = useCallback((element: HTMLElement | null) => {
    region.current = element;
  }, []);
  const place = useRef<PlaceState>({
    surface: null,
    frame: 0,
    leaveAt: 0,
    since: 0,
    still: 0,
    last: "",
    left: 0,
    top: 0,
    status: "waiting",
    free: null,
  });

  // A sheet closes on a mouse press outside its panel; a press on the toast stays here. React's own
  // listener for the toast is on the host too, so its buttons still work.
  useEffect(() => {
    const stay = (event: Event) => event.stopPropagation();
    host.addEventListener("mousedown", stay);
    return () => {
      host.removeEventListener("mousedown", stay);
      host.remove();
    };
  }, [host]);

  useLayoutEffect(() => {
    const state = place.current;
    const setStatus = (next: ToastPlaceStatus) => {
      if (state.status === next) return;
      state.status = next;
      setStatusState(next);
    };

    if (!active) {
      host.remove();
      state.surface = null;
      state.leaveAt = 0;
      setStatus("waiting");
      return undefined;
    }

    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => restart());

    function observe() {
      resize?.disconnect();
      resize?.observe(document.body);
      if (region.current != null) resize?.observe(region.current);
      if (state.surface != null) resize?.observe(state.surface);
    }

    /** One measurement; `true` once there is nothing left to wait for. */
    function measure(): boolean {
      const surface = above != null && above.isConnected ? toastSurface(above) : null;
      const usable = surface != null && surface.closest("[inert]") == null;

      if (!usable) {
        state.free = null;
        setStatus("held");
        return true;
      }
      if (state.free !== surface) {
        state.free = surface;
        setFreed((count) => count + 1);
        // Whether there is room is not known yet.
        if (state.status === "held") setStatus("waiting");
      }

      if (state.surface !== surface || !isAttached(host, surface)) {
        const now = performance.now();
        if (state.surface !== surface && state.status === "shown" && host.isConnected) {
          setStatus("waiting");
          state.leaveAt = now + toastFadeSeconds * 1000;
        }
        if (now < state.leaveAt && host.isConnected) return false;
        state.leaveAt = 0;
        attach(host, surface);
        // The toast takes the theme of the element it sits above.
        const theme = above?.closest<HTMLElement>("[data-theme]")?.dataset.theme;
        if (theme == null) delete host.dataset.theme;
        else host.dataset.theme = theme;
        if (state.surface !== surface) {
          state.surface = surface;
          state.since = now;
          state.still = 0;
          if (state.status === "shown") setStatus("waiting");
        }
        observe();
      }

      const element = region.current;
      if (element == null) return false;
      // The toast that shows, not one still fading out over it: they may differ in width and height.
      const item = element.querySelector<HTMLElement>("li:not([data-leaving])");
      if (item == null) {
        // Nothing to place: the next toast looks for itself whether there is room.
        if (state.status === "held") setStatus("waiting");
        return true;
      }
      const box = surface.getBoundingClientRect();
      const width = item.offsetWidth;
      const height = item.offsetHeight;
      if (height === 0) return false;

      const windowWidth = document.documentElement.clientWidth;
      const x = Math.round(
        Math.max(edgePx, Math.min(box.left + box.width / 2 - width / 2, windowWidth - edgePx - width)),
      );
      const y = Math.round(box.top - gapPx - height);
      // `fixed` counts from a transformed ancestor when there is one (a popover's positioner), so correct by
      // the distance to where the region is, not by an absolute place.
      const now = element.getBoundingClientRect();
      const moveX = x - (now.left + item.offsetLeft);
      const moveY = y - (now.top + item.offsetTop);
      if (Math.abs(moveX) > 0.1 || Math.abs(moveY) > 0.1) {
        state.left += moveX;
        state.top += moveY;
        element.style.left = `${state.left}px`;
        element.style.top = `${state.top}px`;
      }

      const key = [box.left, box.top, box.width, box.height, width, height].join();
      state.still = key === state.last ? state.still + 1 : 0;
      state.last = key;

      const visibleTop = window.visualViewport?.offsetTop ?? 0;
      const room = box.width > 0 && y - visibleTop >= topPx && box.top <= window.innerHeight;
      if (state.status === "shown") {
        if (!room) setStatus("held");
      } else {
        const settled =
          state.still >= stillFrames && (!isAnimating(surface) || performance.now() - state.since > settleMs);
        if (settled) setStatus(room ? "shown" : "held");
      }
      return state.still >= restFrames;
    }

    function step() {
      state.frame = measure() ? 0 : requestAnimationFrame(step);
    }

    function restart() {
      state.still = 0;
      if (state.frame === 0) state.frame = requestAnimationFrame(step);
    }

    // The first measurement runs before the paint: new words never show off centre.
    state.still = 0;
    observe();
    step();

    const inert = new MutationObserver(restart);
    inert.observe(document.body, { attributes: true, attributeFilter: ["inert"], subtree: true });
    window.addEventListener("resize", restart);
    window.addEventListener("scroll", restart, { capture: true, passive: true });
    window.visualViewport?.addEventListener("resize", restart);
    window.visualViewport?.addEventListener("scroll", restart);
    document.addEventListener("transitionend", restart);
    return () => {
      cancelAnimationFrame(state.frame);
      state.frame = 0;
      resize?.disconnect();
      inert.disconnect();
      window.removeEventListener("resize", restart);
      window.removeEventListener("scroll", restart, { capture: true });
      window.visualViewport?.removeEventListener("resize", restart);
      window.visualViewport?.removeEventListener("scroll", restart);
      document.removeEventListener("transitionend", restart);
    };
  }, [above, active, host, message]);

  return { host, regionRef, status, freed };
}
