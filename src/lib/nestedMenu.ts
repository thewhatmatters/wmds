import { createContext, useContext, useEffect } from "react";

/**
 * A panel that closes on Escape or a press outside (**Popover**) provides this, so a menu or list opened
 * inside it (**MoreMenu**, **Select**, **Combobox**) can say it is open: while it is, the panel leaves that
 * Escape and that press to the menu. The function marks one menu open and returns the call that marks it
 * closed.
 */
export const NestedMenuContext = createContext<(() => () => void) | null>(null);

/** Tell the panel around this menu (if any) that the menu is open, until it closes or unmounts. */
export function useReportNestedMenuOpen(open: boolean) {
  const report = useContext(NestedMenuContext);
  useEffect(() => {
    if (!open || report == null) return undefined;
    return report();
  }, [open, report]);
}
