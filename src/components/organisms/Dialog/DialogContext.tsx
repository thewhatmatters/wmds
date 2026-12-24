import { createContext, useContext, useId, type ReactNode } from "react";

export interface DialogContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  titleId: string;
  descriptionId: string;
  dismissOnBackdrop: boolean;
  dismissOnEscape: boolean;
  triggerRef: React.RefObject<HTMLElement | null>;
  /** Where **Dialog.Outside** renders: a slot after the panel, inside the dialog (and its focus trap). */
  outsideSlot?: HTMLElement | null;
  setOutsideSlot?: (element: HTMLElement | null) => void;
  /** **Dialog** only — Escape, the scrim, the close and Cancel ask here; it asks "Discard changes?" first while `unsaved`. */
  requestClose?: () => void;
  /** **Dialog** `unsaved` — the scrim no longer closes it. */
  unsaved?: boolean;
  /**
   * The action is running (**Dialog.Footer** `primary.status="loading"`, **AlertDialog** `confirmStatus="loading"`):
   * Escape, the scrim, the close and Cancel do nothing until it ends, since closing would not stop it.
   */
  held?: boolean;
  /** **Dialog.Footer** reports its primary here. */
  setHeld?: (held: boolean) => void;
  /** The dialog element — where the footer's Tooltip renders, so it sits above the panel. */
  layer?: HTMLElement | null;
  /** **Dialog** `container`: where it is portalled. `null`: not there yet, so nothing opens. */
  container?: HTMLElement | null;
  setLayer?: (element: HTMLElement | null) => void;
}

const DialogContext = createContext<DialogContextValue | null>(null);

export function DialogProvider({
  value,
  children,
}: {
  value: DialogContextValue;
  children: ReactNode;
}) {
  return <DialogContext.Provider value={value}>{children}</DialogContext.Provider>;
}

export function useDialogContext(component: string): DialogContextValue {
  const context = useContext(DialogContext);
  if (context == null) {
    throw new Error(`[WMDS ${component}] must be used within \`Dialog\`.`);
  }
  return context;
}

export function useDialogOptionalContext(): DialogContextValue | null {
  return useContext(DialogContext);
}

/** Stable ids for alertdialog title + description. */
export function useDialogLabelIds(prefix: string) {
  const reactId = useId();
  return {
    titleId: `${prefix}-title${reactId}`,
    descriptionId: `${prefix}-description${reactId}`,
  };
}
