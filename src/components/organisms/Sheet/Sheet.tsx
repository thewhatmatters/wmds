import {
  useCallback,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CardScopeReset } from "../../molecules/Card/Card";
import { cn } from "../../../lib/cn";
import { FloatingLayerProvider, useOverlayContainer } from "../../../lib/floatingLayer";
import { NestedMenuContext, useNestedMenuCount } from "../../../lib/nestedMenu";
import { useOverlayLifecycle } from "../../../lib/dialogOverlay";
import { motionTransitionProp } from "../../../lib/motion";
import {
  overlayPanelBodyFlowClasses,
  overlayPanelBodyScrollClasses,
  overlayPanelChromeClasses,
  overlayPanelFooterClasses,
  overlayPanelFooterDelineatedInnerClasses,
  overlayPanelFooterDelineatedShellClasses,
  overlayPanelFooterHairlineClasses,
  sheetCloseStripClasses,
  overlayPanelSectionStackClasses,
  overlayPanelStackScrollClasses,
} from "../Dialog/dialogStyles";
import { overlayStart, useOverlayScroll } from "../Dialog/overlayScroll";
import { OverlayPanelHeader } from "../Dialog/OverlayPanelHeader";
import { SheetProvider, useSheetContext, useSheetLabelIds } from "./SheetContext";
import {
  sheetBackdropClasses,
  sheetDialogColumnClasses,
  sheetDialogColumnSizeClasses,
  sheetEndBackdropClasses,
  sheetOutsideClasses,
  sheetOutsideInkClasses,
  sheetOutsideSlotClasses,
  sheetPanelInColumnClasses,
  sheetOverlayRootClasses,
  sheetPanelBaseClasses,
  sheetPanelMotionTransition,
  sheetPanelMotionVariants,
  sheetPanelPlacementClasses,
  sheetPanelReducedMotionVariants,
  sheetSafeAreaBottomClasses,
  sheetSides,
  sheetSizes,
  type SheetHeaderRule,
  type SheetSide,
  type SheetSize,
} from "./sheetStyles";

export type { SheetHeaderRule, SheetSide, SheetSize } from "./sheetStyles";
export { sheetSides, sheetSizes };

/** Layout-only — placement and size own dimensions. */
export type SheetLayoutClassName = string;

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Close when the scrim is clicked — default `true`. */
  dismissOnBackdrop?: boolean;
  /** Close on Escape — default `true`. */
  dismissOnEscape?: boolean;
  children: ReactNode;
}

export interface SheetContentProps {
  /** Id on the dialog panel — point a trigger's `aria-controls` at it. */
  id?: string;
  /** Edge attachment — default `bottom`. Side sheets are full viewport height. */
  side?: SheetSide;
  /** Cross-axis size — width (`end` / `start`) or max-height (`bottom`). */
  size?: SheetSize;
  title?: ReactNode;
  description?: ReactNode;
  /** Leading header slot — icon, **Badge**, **Status** (**Card.Header** `start`). */
  headerStart?: ReactNode;
  /** Actions before the close — **IconButton** `size="sm"` or **Button** `size="xs"` (share, open in full, previous / next). */
  headerActions?: ReactNode;
  showClose?: boolean;
  /**
   * The line under the header — `always` (default), or `scrolled`: none at rest, back while content is scrolled
   * under the header. For content that starts with a line of its own (ruled rows): that line sits 12px under the
   * header's text, or under the close button's tap area when that ends lower.
   */
  headerRule?: SheetHeaderRule;
  footer?: ReactNode;
  className?: SheetLayoutClassName;
  children?: ReactNode;
}

function SheetPortal({
  id,
  side,
  size,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  closeStrip = false,
  children,
}: {
  id?: string;
  side: SheetSide;
  size: SheetSize;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  /** The close has its strip at the panel's top (`useOverlayScroll`). */
  closeStrip?: boolean;
  children: ReactNode;
}) {
  const {
    open,
    onOpenChange,
    dismissOnBackdrop,
    dismissOnEscape,
    triggerRef,
    outsideSlot,
    setOutsideSlot,
  } = useSheetContext("SheetPortal");

  const reduceMotion = useReducedMotion();
  /** The dialog column — panel and **Sheet.Outside** slot — is the focus trap. */
  const dialogRef = useRef<HTMLDivElement | null>(null);
  /** Tooltips, popovers and hover cards opened inside portal into the dialog: above the scrim, in the focus trap. */
  const [floatingLayer, setFloatingLayer] = useState<HTMLElement | null>(null);
  const setDialogElement = useCallback((element: HTMLDivElement | null) => {
    dialogRef.current = element;
    setFloatingLayer(element);
  }, []);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  /** Opened from an overlay with a `container`: the same place, so the same theme. */
  const container = useOverlayContainer();

  useOverlayLifecycle(dialogRef, {
    container,
    open,
    onClose: close,
    closeOnEscape: dismissOnEscape,
    startAt: overlayStart,
    returnFocusRef: triggerRef,
  });

  const { report: reportMenuOpen, menuOpen } = useNestedMenuCount();

  function handleBackdropClick(event: MouseEvent<HTMLDivElement>) {
    if (!dismissOnBackdrop) {
      return;
    }
    const target = event.target as Node;
    if (panelRef.current?.contains(target)) {
      return;
    }
    // A press on the **Sheet.Outside** pill is not a press on the scrim (the slot around it is).
    if (outsideSlot != null && outsideSlot !== target && outsideSlot.contains(target)) {
      return;
    }
    // A menu open inside takes this press (it closes the menu); the overlay stays.
    if (menuOpen()) {
      event.preventDefault();
      return;
    }
    // Keep the press from moving focus to the page after close() has returned it to the opener.
    event.preventDefault();
    close();
  }

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          className={sheetOverlayRootClasses[side]}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={motionTransitionProp("medium")}
          onMouseDown={handleBackdropClick}
        >
          <div
            className={side === "end" ? sheetEndBackdropClasses : sheetBackdropClasses}
            aria-hidden="true"
          />
          {/* The dialog never moves; the panel inside slides. Its slot after the panel holds **Sheet.Outside**,
              so the pill is in the dialog and its focus trap but outside the panel's clipped, moving box. */}
          <div
            ref={setDialogElement}
            className={cn(sheetDialogColumnClasses[side], sheetDialogColumnSizeClasses[side][size])}
            id={id}
            role="dialog"
            aria-modal="true"
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
          >
            <motion.div
              ref={panelRef}
              className={cn(
                sheetPanelBaseClasses,
                sheetPanelPlacementClasses[side],
                sheetPanelInColumnClasses[side][size],
                overlayPanelChromeClasses,
                sheetCloseStripClasses,
              )}
              data-close-strip={closeStrip ? "" : undefined}
              variants={
                reduceMotion === true
                  ? sheetPanelReducedMotionVariants
                  : sheetPanelMotionVariants(side)
              }
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={sheetPanelMotionTransition(side)}
              onMouseDown={(event) => {
                event.stopPropagation();
              }}
            >
              <FloatingLayerProvider value={floatingLayer}>
                <NestedMenuContext.Provider value={reportMenuOpen}>
                  <CardScopeReset>{children}</CardScopeReset>
                </NestedMenuContext.Provider>
              </FloatingLayerProvider>
            </motion.div>
            {setOutsideSlot != null ? (
              <div ref={setOutsideSlot} data-sheet-outside="" className={sheetOutsideSlotClasses[side]} />
            ) : null}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    container ?? document.body,
  );
}

function SheetRoot({
  open,
  onOpenChange,
  dismissOnBackdrop = true,
  dismissOnEscape = true,
  children,
}: SheetProps) {
  const { titleId, descriptionId } = useSheetLabelIds("sheet");
  const triggerRef = useRef<HTMLElement | null>(null);
  const [outsideSlot, setOutsideSlot] = useState<HTMLElement | null>(null);

  return (
    <SheetProvider
      value={{
        open,
        onOpenChange,
        titleId,
        descriptionId,
        dismissOnBackdrop,
        dismissOnEscape,
        triggerRef,
        outsideSlot,
        setOutsideSlot,
      }}
    >
      {children}
    </SheetProvider>
  );
}

function SheetTrigger({
  children,
  className,
}: {
  children: ReactNode;
  className?: SheetLayoutClassName;
}) {
  const { onOpenChange, triggerRef } = useSheetContext("Sheet.Trigger");

  return (
    <span
      ref={triggerRef}
      className={className}
      onClick={(event) => {
        const target = event.target as HTMLElement;
        const focusTarget = target.closest("button, a[href]");
        if (focusTarget instanceof HTMLElement) {
          triggerRef.current = focusTarget;
        }
        onOpenChange(true);
      }}
    >
      {children}
    </span>
  );
}

function SheetContent({
  id,
  side = "bottom",
  size = "md",
  title,
  description,
  headerStart,
  headerActions,
  showClose = true,
  headerRule = "always",
  footer,
  className,
  children,
}: SheetContentProps) {
  const { titleId, descriptionId, onOpenChange } = useSheetContext("Sheet.Content");
  const [scrolledUnder, setScrolledUnder] = useState(false);
  // The body mounts again, at its top, on every open: read it then as well as on scroll.
  const readScroll = useCallback((body: HTMLElement | null) => {
    if (body != null) setScrolledUnder(body.scrollTop > 0.5);
  }, []);
  // A tall header (a long title at 200% text) can leave the body no room: then the column scrolls as one.
  const { mode, strip, setScroller } = useOverlayScroll("[data-sheet-body]", { close: showClose });
  const together = mode === "panel";
  const hasTitle = title != null;
  const hasDescription = description != null;
  const hasScrollBody = children != null || (!hasTitle && hasDescription);
  const hasFooter = footer != null;
  const safeArea = side === "end" ? sheetSafeAreaBottomClasses : undefined;

  return (
    <SheetPortal
      id={id}
      side={side}
      size={size}
      aria-labelledby={hasTitle ? titleId : undefined}
      aria-describedby={hasDescription ? descriptionId : undefined}
      closeStrip={strip}
    >
      <div
        ref={setScroller}
        data-sheet-scroll={mode}
        className={cn(
          overlayPanelSectionStackClasses,
          together && overlayPanelStackScrollClasses,
          footer == null ? "pb-4" : undefined,
          footer == null ? safeArea : undefined,
          className,
        )}
      >
        <OverlayPanelHeader
          titleId={titleId}
          descriptionId={descriptionId}
          title={title}
          description={description}
          descriptionGap
          headerStart={headerStart}
          headerEnd={headerActions}
          showClose={showClose}
          closeLabel="Close sheet"
          onClose={() => onOpenChange(false)}
          delineated={hasScrollBody || hasFooter}
          scrolledUnder={headerRule === "scrolled" && hasScrollBody ? scrolledUnder && !together : undefined}
          closeLine
          closeStrip={strip}
        />

        {hasScrollBody ? (
          <div
            ref={readScroll}
            data-sheet-body=""
            className={together ? overlayPanelBodyFlowClasses : overlayPanelBodyScrollClasses}
            onScroll={(event) => readScroll(event.currentTarget)}
          >
            {!hasTitle && hasDescription ? (
              <p id={descriptionId} className="text-muted">
                {description}
              </p>
            ) : null}
            {children}
          </div>
        ) : null}

        {hasFooter ? (
          hasScrollBody ? (
            <footer className={overlayPanelFooterDelineatedShellClasses}>
              <hr className={overlayPanelFooterHairlineClasses} aria-hidden="true" />
              <div className={cn(overlayPanelFooterDelineatedInnerClasses, safeArea)}>
                {footer}
              </div>
            </footer>
          ) : (
            <footer className={cn(overlayPanelFooterClasses, "pb-4", safeArea)}>{footer}</footer>
          )
        ) : null}
      </div>
    </SheetPortal>
  );
}

export interface SheetOutsideProps {
  /** Links or short actions that belong to the page, not the sheet — Privacy, Support, Delete your data. */
  children: ReactNode;
  /** `nav` for a set of links (name it with `aria-label`); `div` (default) otherwise. */
  as?: "div" | "nav";
  "aria-label"?: string;
  /** Layout-only. */
  className?: SheetLayoutClassName;
}

/**
 * Content outside the panel, on the scrim — a pill 12px above a bottom sheet (under a side sheet's
 * panel), on the page's ink so it reads on the scrim. It renders in the sheet's portal after the
 * panel: inside the dialog and its focus trap (Tab reaches it after the panel), outside the panel's box.
 */
function SheetOutside({ children, as: Element = "div", "aria-label": ariaLabel, className }: SheetOutsideProps) {
  const { outsideSlot } = useSheetContext("Sheet.Outside");
  if (outsideSlot == null) return null;
  return createPortal(
    <Element aria-label={ariaLabel} className={cn(sheetOutsideClasses, className)}>
      <div className={sheetOutsideInkClasses}>{children}</div>
    </Element>,
    outsideSlot,
  );
}

/**
 * Edge-attached dismissible overlay — bottom drawer or side sheet.
 * Shares scrim/focus/scroll lock with **Dialog**; reserve **Panel** for a future persistent flyover pattern.
 */
export const Sheet = Object.assign(SheetRoot, {
  Trigger: SheetTrigger,
  Content: SheetContent,
  Outside: SheetOutside,
});
