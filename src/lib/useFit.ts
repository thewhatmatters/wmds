import { useLayoutEffect, useRef, type RefObject } from "react";

/**
 * Keeps `data-fit` on an element at the first shape its content fits in, before the browser paints: when it renders,
 * when its place or its own text changes size, and when the fonts arrive.
 *
 * Measured, because CSS can't ask it: no query compares the width of the words with the room they have. Only the
 * choice is measured; each shape is plain CSS on the same elements (`data-[fit=…]:`), so focus and order stay.
 * The attribute is written here and not by React, so a shape can be tried and measured in one go. Before the page's
 * scripts run there is none, which is the resting shape.
 *
 * `choose` gets the element at rest (no `data-fit`) and `attempt`, which puts a shape on it to measure it there; it
 * returns the shape to keep, or `null` to stay at rest. `onFit` hears the shape when it changes, for a part whose
 * props depend on it.
 */
export function useFit<T extends HTMLElement>(
  ref: RefObject<T | null>,
  choose: (element: T, attempt: (shape: string) => void) => string | null,
  onFit?: (shape: string | null) => void,
) {
  const chooseRef = useRef(choose);
  const shapeRef = useRef<string | null>(null);

  function fit() {
    const element = ref.current;
    if (element == null) return;
    delete element.dataset.fit;
    // Nothing is laid out (a closed panel): stay at rest until it has a size.
    if (element.getClientRects().length === 0) return;
    const shape = chooseRef.current(element, (attempt) => {
      element.dataset.fit = attempt;
    });
    if (shape == null) delete element.dataset.fit;
    else element.dataset.fit = shape;
    if (shape !== shapeRef.current) {
      shapeRef.current = shape;
      onFit?.(shape);
    }
  }

  // Every render: the words may have changed.
  useLayoutEffect(() => {
    chooseRef.current = choose;
    fit();
  });

  useLayoutEffect(() => {
    const element = ref.current;
    if (element == null || typeof ResizeObserver === "undefined") return undefined;
    let frame = 0;
    // On the next frame: a new shape resizes what is observed, and doing that inside the observer is a
    // "ResizeObserver loop" error in the browser. A window resize is handled before its own frame is drawn.
    const sizes = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    });
    sizes.observe(element);
    // An element as wide as its words doesn't change when its place gets wider.
    if (element.parentElement != null) sizes.observe(element.parentElement);
    const view = element.ownerDocument.defaultView;
    view?.addEventListener("resize", fit);
    void document.fonts?.ready.then(fit);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      view?.removeEventListener("resize", fit);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
