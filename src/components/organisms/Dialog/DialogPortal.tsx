import { useCallback, useEffect, useRef, useState, type FocusEvent, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "../../../lib/cn";
import { FloatingLayerProvider } from "../../../lib/floatingLayer";
import { lastInputModality, trackInputModality, useOverlayLifecycle } from "../../../lib/dialogOverlay";
import { motionTransitionProp } from "../../../lib/motion";
import { useDialogContext } from "./DialogContext";
import {
  dialogBackdropClasses,
  dialogOutsideSlotClasses,
  dialogOverlayRootClasses,
  dialogOverlayRootFullClasses,
  dialogOverlayRootFullOnMobileClasses,
  dialogOverlayRootSheetOnMobileClasses,
  dialogOverlayRootWithOutsideClasses,
  dialogPanelBoxFullClasses,
  dialogPanelBoxFullOnMobileClasses,
  dialogQuietFocusClasses,
} from "./dialogStyles";

export interface DialogPortalProps {
  role: "dialog" | "alertdialog";
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  initialFocusSelector?: string;
  /** Fill the window (the whole screen on phones) — **Dialog.Content** `size="full"`. */
  fill?: boolean;
  /** Fill the window below `md` only — **Dialog.Content** `fullOnMobile`. */
  fillOnMobile?: boolean;
  /** A bottom sheet below `md` — **AlertDialog** `placement="sheet-on-mobile"`. */
  sheetOnMobile?: boolean;
  children: ReactNode;
}

/** Portal + scrim + focus trap — shared by **Dialog.Content** and **AlertDialog**. */
export function DialogPortal({
  role,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  initialFocusSelector,
  fill = false,
  fillOnMobile = false,
  sheetOnMobile = false,
  children,
}: DialogPortalProps) {
  const {
    open,
    onOpenChange,
    dismissOnBackdrop,
    dismissOnEscape,
    triggerRef,
    setOutsideSlot,
    requestClose,
    unsaved,
    setLayer,
  } = useDialogContext("DialogPortal");

  const panelRef = useRef<HTMLDivElement>(null);
  /** Tooltips, popovers and hover cards opened inside portal here, above the scrim and in the focus trap. */
  const [floatingLayer, setFloatingLayer] = useState<HTMLElement | null>(null);
  /** The element that took focus on open while the ring is held back (a pointer opened the dialog). */
  const quietTarget = useRef<EventTarget | null>(null);

  useEffect(() => {
    trackInputModality();
  }, []);

  // Escape and the scrim go through the Dialog's close request, so unsaved changes ask first.
  const close = useCallback(() => {
    if (requestClose != null) requestClose();
    else onOpenChange(false);
  }, [onOpenChange, requestClose]);

  useOverlayLifecycle(panelRef, {
    open,
    onClose: close,
    closeOnEscape: dismissOnEscape,
    initialFocus: initialFocusSelector,
    returnFocusRef: triggerRef,
  });

  function handleBackdropClick(event: MouseEvent<HTMLDivElement>) {
    const target = event.target as Node;
    if (panelRef.current?.contains(target)) {
      return;
    }
    // A press on the scrim must never move focus: it would land on <body>, outside the dialog, and
    // the next Tab would leave it (AlertDialog keeps the dialog open). On close it would also undo
    // the focus close() returns to the opener.
    event.preventDefault();
    // With unsaved changes a press on the scrim does nothing (Escape, the close and Cancel ask first).
    if (dismissOnBackdrop && !unsaved) {
      close();
    }
  }

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          className={cn(
            dialogOverlayRootClasses,
            fill && dialogOverlayRootFullClasses,
            fillOnMobile && dialogOverlayRootFullOnMobileClasses,
            setOutsideSlot != null && dialogOverlayRootWithOutsideClasses,
            sheetOnMobile && dialogOverlayRootSheetOnMobileClasses,
          )}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={motionTransitionProp("medium")}
          onMouseDown={handleBackdropClick}
        >
          <div className={dialogBackdropClasses} aria-hidden="true" />
          {/* The dialog element holds the panel and the **Dialog.Outside** slot, so both are in the focus trap. */}
          {/* Opacity only here: a transform would make this element the box the fixed Outside slot is placed in. */}
          <motion.div
            ref={(element: HTMLDivElement | null) => {
              panelRef.current = element;
              setLayer?.(element);
              setFloatingLayer(element);
              // Opened by a pointer: focus still moves in, but the first field draws no keyboard ring
              // until focus moves on (Tab). Opened by a key, the ring shows as usual.
              if (element != null && !element.hasAttribute("data-focus-checked")) {
                element.setAttribute("data-focus-checked", "");
                quietTarget.current = null;
                if (lastInputModality() === "pointer") element.setAttribute("data-quiet-focus", "");
              }
            }}
            onFocus={(event: FocusEvent<HTMLDivElement>) => {
              const panel = event.currentTarget;
              if (!panel.hasAttribute("data-quiet-focus")) return;
              if (quietTarget.current == null) quietTarget.current = event.target;
              else if (quietTarget.current !== event.target) panel.removeAttribute("data-quiet-focus");
            }}
            className={cn(
              // The boxes around the panel span the window to centre it; they take no presses, so a
              // press beside, above or below the panel reaches the scrim (dismissOnBackdrop).
              "pointer-events-none relative z-[1] flex w-full justify-center",
              dialogQuietFocusClasses,
              fill && dialogPanelBoxFullClasses,
              fillOnMobile && dialogPanelBoxFullOnMobileClasses,
            )}
            role={role}
            aria-modal="true"
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={motionTransitionProp("medium")}
            onMouseDown={(event) => {
              event.stopPropagation();
            }}
          >
            <motion.div
              className={cn(
                "pointer-events-none flex w-full justify-center *:pointer-events-auto",
                fill && dialogPanelBoxFullClasses,
                fillOnMobile && dialogPanelBoxFullOnMobileClasses,
              )}
              initial={{ scale: 0.96, y: 8 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.98, y: 4 }}
              transition={motionTransitionProp("medium")}
            >
              <FloatingLayerProvider value={floatingLayer}>{children}</FloatingLayerProvider>
            </motion.div>
            {setOutsideSlot != null ? (
              <div ref={setOutsideSlot} data-dialog-outside="" className={dialogOutsideSlotClasses} />
            ) : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
