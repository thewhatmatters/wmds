import { useLayoutEffect, useState } from "react";
import { tabbablesIn } from "../../../lib/tabbables";

/**
 * The body's `tabIndex`. `0` only while it scrolls and holds nothing Tab reaches: without a stop a keyboard can't
 * scroll it in Safari. Once the content fits (or has a control) it is `-1`, so a focus it had is not dropped.
 */
export function usePopoverBodyStop(body: HTMLElement | null): 0 | -1 | undefined {
  const [stop, setStop] = useState<0 | -1>();

  useLayoutEffect(() => {
    if (body == null) return undefined;
    const update = () => {
      const needed = body.scrollHeight > body.clientHeight + 1 && tabbablesIn(body).length === 0;
      setStop((before) => (needed ? 0 : before == null ? undefined : -1));
    };
    // The body keeps its size when content is added while it scrolls, so its parts are watched too.
    const sizes = new ResizeObserver(update);
    const observe = () => {
      sizes.disconnect();
      sizes.observe(body);
      for (const part of body.children) sizes.observe(part);
      update();
    };
    const content = new MutationObserver(observe);
    observe();
    content.observe(body, { childList: true, subtree: true, characterData: true });
    return () => {
      sizes.disconnect();
      content.disconnect();
    };
  }, [body]);

  return stop;
}
