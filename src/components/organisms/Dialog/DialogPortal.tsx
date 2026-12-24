import {
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { createPortal, flushSync } from "react-dom";
import { AnimatePresence, MotionConfigContext, motion, useReducedMotion } from "motion/react";
import { CardScopeReset } from "../../molecules/Card/Card";
import { cn } from "../../../lib/cn";
import { FloatingLayerProvider, useOverlayContainer } from "../../../lib/floatingLayer";
import { NestedMenuContext, useNestedMenuCount } from "../../../lib/nestedMenu";
import { overlayStart } from "./overlayScroll";
import { lastInputModality, useOverlayLifecycle } from "../../../lib/dialogOverlay";
import { readMotionDurationSeconds, motionTransitionProp } from "../../../lib/motion";
import { requestFloatingReposition } from "../../../lib/floatingReposition";
import { resolveReducedMotion } from "../../../lib/reducedMotion";
import { useDialogKeyboardArea } from "./dialogKeyboard";
import { useDialogContext } from "./DialogContext";
import { revealField } from "./revealField";
import {
  dialogBackdropClasses,
  dialogOutsideSlotClasses,
  dialogOverlayRootClasses,
  dialogOverlayRootFullClasses,
  dialogOverlayRootFullOnMobileClasses,
  dialogOverlayRootLowWindowClasses,
  dialogOverlayRootKeyboardClasses,
  dialogOverlayRootSheetOnMobileClasses,
  dialogOverlayRootWithOutsideClasses,
  dialogPanelBoxFullClasses,
  dialogPanelBoxFullOnMobileClasses,
  dialogPanelBoxLowWindowClasses,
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
  /** Fill a low window from 640px too (a phone on its side) — **Dialog.Body** `media`. */
  fillLowWindow?: boolean;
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
  fillLowWindow = false,
  sheetOnMobile = false,
  children,
}: DialogPortalProps) {
  const {
    open: openAsked,
    onOpenChange,
    dismissOnBackdrop,
    dismissOnEscape,
    triggerRef,
    setOutsideSlot,
    requestClose,
    unsaved,
    held = false,
    setLayer,
    container: ownContainer,
  } = useDialogContext("DialogPortal");
  /** Its own container, else that of the overlay it is opened from, else the body. */
  const inheritedContainer = useOverlayContainer();
  const container = ownContainer === undefined ? inheritedContainer : ownContainer;
  // A container kept in state is `null` in the first render: the dialog waits for it, so it never shows elsewhere first.
  const open = openAsked && container !== null;

  const panelRef = useRef<HTMLDivElement>(null);
  /** Tooltips, popovers and hover cards opened inside portal here, above the scrim and in the focus trap. */
  const [floatingLayer, setFloatingLayer] = useState<HTMLElement | null>(null);
  /** The element that took focus on open while the ring is held back (a pointer opened the dialog). */
  const quietTarget = useRef<EventTarget | null>(null);

  // A phone keyboard: a centred card moves up to 16px under the top of what is still visible and fits
  // in it (its body scrolls), and goes back when the keyboard closes. Cards that fill the screen or sit
  // on its bottom edge keep their place.
  const centred = !fill && !fillOnMobile && !sheetOnMobile;
  const boxRef = useRef<HTMLDivElement | null>(null);
  const slideFrom = useRef<number | null>(null);
  const keyboard = useDialogKeyboardArea(open && centred, () => {
    slideFrom.current = boxRef.current?.getBoundingClientRect().top ?? null;
  });
  const reduceMotion = resolveReducedMotion(useReducedMotion(), useContext(MotionConfigContext).reducedMotion);
  const keyboardOpen = keyboard != null;
  useLayoutEffect(() => {
    const box = boxRef.current;
    const from = slideFrom.current;
    slideFrom.current = null;
    if (box == null || from == null) return undefined;
    // The card may now be shorter than before (it fits above the keyboard): keep the field being typed in on screen.
    const active = document.activeElement;
    if (keyboardOpen && active instanceof HTMLElement && box.contains(active)) {
      active.scrollIntoView?.({ block: "nearest" });
      revealField(active);
    }
    const shift = from - box.getBoundingClientRect().top;
    // The system setting as it is now, too: it may have changed since Motion read it, and the page's CSS for it
    // already squeezes every transition (a slide included) to 0.01ms.
    const reduceNow = reduceMotion || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
    if (reduceNow || Math.abs(shift) < 1) {
      // Menus anchored in the card measured it at its old place.
      requestFloatingReposition();
      return undefined;
    }
    // Slide from the old place on the medium tier (`top`, not a transform: a transform would become the
    // box fixed menus inside the card are placed in). Open menus follow each frame.
    const seconds = readMotionDurationSeconds("medium");
    box.style.position = "relative";
    box.style.transition = "none";
    box.style.top = `${shift}px`;
    void box.offsetHeight;
    box.style.transition = `top ${seconds}s var(--ease-standard)`;
    box.style.top = "0px";
    const end = performance.now() + seconds * 1000 + 50;
    let frame = 0;
    const follow = () => {
      // Commit the menus' new place in this frame, before it paints: a plain state update would land a frame
      // later, behind the card.
      flushSync(requestFloatingReposition);
      if (performance.now() < end) frame = requestAnimationFrame(follow);
      else clear();
    };
    const clear = () => {
      box.style.position = "";
      box.style.transition = "";
      box.style.top = "";
      // The slide has ended: place open menus at the card's resting place.
      requestFloatingReposition();
    };
    frame = requestAnimationFrame(follow);
    return () => {
      cancelAnimationFrame(frame);
      clear();
    };
  }, [keyboardOpen, reduceMotion]);
  // The visible area moved or changed size while the keyboard stays up (the page scrolled under it): the card
  // has just moved with it, without a slide. Menus measured in that same viewport event, before the card's new
  // place was on the page, so they measure again now, after the commit and before the paint.
  const keyboardTop = keyboard?.top;
  const keyboardHeight = keyboard?.height;
  useLayoutEffect(() => {
    if (keyboardTop == null) return;
    requestFloatingReposition();
  }, [keyboardTop, keyboardHeight]);
  const keyboardStyle: CSSProperties | undefined =
    keyboard != null
      ? ({
          paddingTop: keyboard.top + 16,
          "--dialog-visible-max": `${Math.max(0, keyboard.height - 32)}px`,
        } as CSSProperties)
      : undefined;

  // Escape and the scrim go through the Dialog's close request, so unsaved changes ask first. While the action runs
  // they do nothing.
  const close = useCallback(() => {
    if (held) return;
    if (requestClose != null) requestClose();
    else onOpenChange(false);
  }, [held, onOpenChange, requestClose]);

  useOverlayLifecycle(panelRef, {
    open,
    onClose: close,
    closeOnEscape: dismissOnEscape,
    initialFocus: initialFocusSelector,
    startAt: overlayStart,
    returnFocusRef: triggerRef,
    container: container ?? undefined,
  });

  const { report: reportMenuOpen, menuOpen } = useNestedMenuCount();

  function handleBackdropClick(event: MouseEvent<HTMLDivElement>) {
    const target = event.target as Node;
    if (panelRef.current?.contains(target)) {
      return;
    }
    // A menu open inside takes this press (it closes the menu); the overlay stays.
    if (menuOpen()) {
      event.preventDefault();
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
            fillLowWindow && dialogOverlayRootLowWindowClasses,
            setOutsideSlot != null && dialogOverlayRootWithOutsideClasses,
            sheetOnMobile && dialogOverlayRootSheetOnMobileClasses,
            keyboardOpen && dialogOverlayRootKeyboardClasses,
          )}
          style={keyboardStyle}
          data-dialog-keyboard={keyboardOpen ? "" : undefined}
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
              fillLowWindow && dialogPanelBoxLowWindowClasses,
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
              ref={boxRef}
              className={cn(
                "pointer-events-none flex w-full justify-center *:pointer-events-auto",
                fill && dialogPanelBoxFullClasses,
                fillOnMobile && dialogPanelBoxFullOnMobileClasses,
                fillLowWindow && dialogPanelBoxLowWindowClasses,
              )}
              initial={{ scale: 0.96, y: 8 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.98, y: 4 }}
              transition={motionTransitionProp("medium")}
            >
              <FloatingLayerProvider value={floatingLayer}>
                <NestedMenuContext.Provider value={reportMenuOpen}>
                  <CardScopeReset>{children}</CardScopeReset>
                </NestedMenuContext.Provider>
              </FloatingLayerProvider>
            </motion.div>
            {setOutsideSlot != null ? (
              <div ref={setOutsideSlot} data-dialog-outside="" className={dialogOutsideSlotClasses} />
            ) : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    container ?? document.body,
  );
}
