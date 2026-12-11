import { useEffect, useState } from "react";

/**
 * Whether the element (pass it from a callback ref, so a portal that mounts later is measured) scrolls vertically (its content is taller than its box). Re-measured when the box or any
 * child resizes. A scroll region that holds no focusable control needs `tabIndex={0}` while it overflows, so a
 * keyboard can scroll it (WCAG 2.1.1; axe `scrollable-region-focusable`); while it fits it stays out of the tab order.
 */
export function useOverflowsY(element: HTMLElement | null): boolean {
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    if (element == null || typeof ResizeObserver === "undefined") return;
    const measure = () => setOverflows(element.scrollHeight > element.clientHeight + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    measure();
    return () => observer.disconnect();
  }, [element]);

  return overflows;
}
