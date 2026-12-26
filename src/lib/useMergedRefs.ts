import { useCallback, type Ref, type RefObject } from "react";

/**
 * One ref for an element that both the component (`own`) and the app (`ref`) hold. A ref function of the app's that
 * returns a cleanup (React 19) gets that called when the element goes; one that returns nothing is called with null, and
 * a ref object is cleared, as React does without this. `own` is cleared in every case.
 */
export function useMergedRefs<T>(own: RefObject<T | null>, ref: Ref<T>) {
  return useCallback(
    (node: T | null) => {
      own.current = node;
      if (typeof ref !== "function") {
        if (ref != null) ref.current = node;
        return undefined;
      }
      const cleanup = ref(node);
      // Nothing to hand on: React calls this function with null, and that goes to the app's.
      if (typeof cleanup !== "function") return undefined;
      return () => {
        own.current = null;
        cleanup();
      };
    },
    [own, ref],
  );
}
