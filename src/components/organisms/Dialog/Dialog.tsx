import {
  useCallback,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  Card,
} from "../../molecules/Card/Card";
import { cn } from "../../../lib/cn";
import { useOverlayLifecycle } from "../../../lib/dialogOverlay";
import { motionTransitionProp } from "../../../lib/motion";
import { useOverflowsY } from "../../../lib/useOverflowsY";
import { DialogProvider, useDialogContext, useDialogLabelIds } from "./DialogContext";
import { OverlayPanelCloseButton, OverlayPanelHeader } from "./OverlayPanelHeader";
import {
  dialogBackdropClasses,
  dialogOutsideClasses,
  dialogOutsideInkClasses,
  dialogOutsideSlotClasses,
  dialogOverlayRootWithOutsideClasses,
  dialogOverlayRootSheetOnMobileClasses,
  dialogOverlayRootClasses,
  dialogOverlayRootFullClasses,
  dialogPanelBoxFullClasses,
  dialogHeaderBarClasses,
  dialogHeaderBarFullOnMobileClasses,
  dialogHeaderBarSlotClasses,
  dialogHeaderBarTitleClasses,
  type DialogHeaderLayout,
  dialogPanelBoxFullOnMobileClasses,
  dialogPanelFullOnMobileClasses,
  dialogOverlayRootFullOnMobileClasses,
  dialogHeaderInsetTopFullOnMobileClasses,
  dialogFooterInsetBottomFullOnMobileClasses,
  dialogBodyLastInsetBottomFullOnMobileClasses,
  dialogPanelSizeClasses,
  dialogHeaderLayouts,
  dialogSizes,
  overlayPanelChromeClasses,
  overlayPanelDialogBodyScrollClasses,
  overlayPanelDialogFooterClasses,
  overlayPanelMaxHeightClasses,
  dialogHeaderInsetTopClasses,
  dialogPanelInsetXClasses,
  dialogPanelShellClasses,
  overlayPanelDialogBodyLastScrollClasses,
  type DialogSize,
} from "./dialogStyles";

export type { DialogHeaderLayout, DialogSize } from "./dialogStyles";
export { dialogHeaderLayouts, dialogSizes };

/** Layout-only — max-width lives on `size`; not for surface overrides. */
export type DialogLayoutClassName = string;

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Close when the scrim is clicked — default `true`. AlertDialog sets `false`. */
  dismissOnBackdrop?: boolean;
  /** Close on Escape — default `true`. */
  dismissOnEscape?: boolean;
  children: ReactNode;
}

export interface DialogContentProps {
  /** Title row copy — wired to `aria-labelledby`. */
  title?: ReactNode;
  /** Supporting copy under title — wired to `aria-describedby` when present. */
  description?: ReactNode;
  /** Leading header slot — icon, **Badge**, **Status** (**Card.Header** `start`). */
  headerStart?: ReactNode;
  /** Actions before the close — **IconButton** `size="sm"`, for example previous and next. */
  headerEnd?: ReactNode;
  /** Header dismiss — default `true` for generic dialogs. */
  showClose?: boolean;
  /**
   * `stack` (default): the padded title, its description under it, `headerEnd` and close at the top end.
   * `bar`: a toolbar — 56px below `md`, 64px from `md`, a hairline under it, `headerStart` · title ·
   * `headerEnd` on one centred line (an edit form: Close **IconButton** · title · Save **Button**, both
   * `size="md"` for 44px targets). The `description` moves to the top of the body.
   */
  headerLayout?: DialogHeaderLayout;
  /** Footer action cluster — compose **Button** roles. */
  footer?: ReactNode;
  /**
   * `sm` / `md` (default) / `lg` — a centered panel of that width. `xl` — a 65rem (1040px) panel for a
   * wide picker or editor, and the whole screen below `md` (as `fullOnMobile`). `full` — the window less a
   * margin (up to 90rem × 60rem), and the whole screen on phones: media viewers and detail views.
   */
  size?: DialogSize;
  /**
   * Below `md` the panel fills the window — square corners, the header and footer clear the notch and
   * the home indicator, the header and footer stay put and only the body scrolls. From `md` it is the
   * centred panel of its `size`. Default `false`. (`size="xl"` and `size="full"` already fill the screen on phones.)
   */
  fullOnMobile?: boolean;
  /** Names the dialog when there is no `title` — the id of a heading inside the body. */
  "aria-labelledby"?: string;
  className?: DialogLayoutClassName;
  children?: ReactNode;
}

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
  } = useDialogContext("DialogPortal");

  const panelRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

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
    if (dismissOnBackdrop) {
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
            ref={panelRef}
            className={cn(
              // The boxes around the panel span the window to centre it; they take no presses, so a
              // press beside, above or below the panel reaches the scrim (dismissOnBackdrop).
              "pointer-events-none relative z-[1] flex w-full justify-center",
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
              {children}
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

function DialogRoot({
  open,
  onOpenChange,
  dismissOnBackdrop = true,
  dismissOnEscape = true,
  children,
}: DialogProps) {
  const { titleId, descriptionId } = useDialogLabelIds("dialog");
  const triggerRef = useRef<HTMLElement | null>(null);
  const [outsideSlot, setOutsideSlot] = useState<HTMLElement | null>(null);

  return (
    <DialogProvider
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
    </DialogProvider>
  );
}

function DialogTrigger({
  children,
  className,
}: {
  children: ReactNode;
  className?: DialogLayoutClassName;
}) {
  const { onOpenChange, triggerRef } = useDialogContext("Dialog.Trigger");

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

function DialogContent({
  title,
  description,
  headerStart,
  showClose = true,
  headerEnd,
  headerLayout = "stack",
  footer,
  size = "md",
  fullOnMobile = false,
  "aria-labelledby": ariaLabelledBy,
  className,
  children,
}: DialogContentProps) {
  /** `size="full"` already fills the screen on phones; `size="xl"` always takes the phone fill. */
  const fillOnMobile = (fullOnMobile || size === "xl") && size !== "full";
  const { titleId, descriptionId, onOpenChange } = useDialogContext("Dialog.Content");
  const hasTitle = title != null;
  const hasDescription = description != null;
  const bar = headerLayout === "bar";
  /** The description sits in the body when there is no title to sit under, or when the header is a bar. */
  const descriptionInBody = hasDescription && (!hasTitle || bar);
  const hasScrollBody = children != null || descriptionInBody;
  const hasFooter = footer != null;
  /** A tall body scrolls; it takes the focus then so a keyboard can scroll it. State, not a ref: the portal mounts on open. */
  const [bodyElement, setBodyElement] = useState<HTMLDivElement | null>(null);
  const bodyOverflows = useOverflowsY(bodyElement);
  /** Flex body slot — pins footer to panel bottom (same rhythm as **AlertDialog**). */
  const showBodySlot = hasScrollBody || hasFooter;

  return (
    <DialogPortal
      role="dialog"
      aria-labelledby={hasTitle ? titleId : ariaLabelledBy}
      aria-describedby={hasDescription ? descriptionId : undefined}
      fill={size === "full"}
      fillOnMobile={fillOnMobile}
    >
      <Card
        padding="none"
        bodyTerminal={footer == null}
        headerless={bar ? true : undefined}
        className={cn(
          dialogPanelSizeClasses[size],
          overlayPanelChromeClasses,
          size === "full" ? undefined : overlayPanelMaxHeightClasses,
          dialogPanelShellClasses,
          dialogPanelInsetXClasses,
          fillOnMobile && dialogPanelFullOnMobileClasses,
          className,
        )}
      >
        {bar ? (
          <div className={cn(dialogHeaderBarClasses, fillOnMobile && dialogHeaderBarFullOnMobileClasses)}>
            {headerStart != null ? <div className={dialogHeaderBarSlotClasses}>{headerStart}</div> : null}
            {hasTitle ? (
              <h2 id={titleId} className={dialogHeaderBarTitleClasses}>
                {title}
              </h2>
            ) : (
              <div className="flex-1" />
            )}
            {headerEnd != null || showClose ? (
              <div className={dialogHeaderBarSlotClasses}>
                {headerEnd}
                {showClose ? (
<OverlayPanelCloseButton label="Close dialog" onClose={() => onOpenChange(false)} />
                ) : null}
              </div>
            ) : null}
          </div>
        ) : (
        <OverlayPanelHeader
          titleId={titleId}
          descriptionId={descriptionId}
          title={title}
          description={description}
          headerStart={headerStart}
          headerEnd={headerEnd}
          showClose={showClose}
          closeLabel="Close dialog"
          onClose={() => onOpenChange(false)}
          className={cn(dialogHeaderInsetTopClasses, fillOnMobile && dialogHeaderInsetTopFullOnMobileClasses)}
        />
        )}

        {showBodySlot ? (
          <div
            ref={setBodyElement}
            tabIndex={bodyOverflows ? 0 : undefined}
            className={cn(
              hasFooter ? overlayPanelDialogBodyScrollClasses : overlayPanelDialogBodyLastScrollClasses,
              fillOnMobile && !hasFooter && dialogBodyLastInsetBottomFullOnMobileClasses,
            )}
          >
            {descriptionInBody ? (
              <p id={descriptionId} className="text-muted">
                {description}
              </p>
            ) : null}
            {children}
          </div>
        ) : null}

        {hasFooter ? (
          <footer
            className={cn(overlayPanelDialogFooterClasses, fillOnMobile && dialogFooterInsetBottomFullOnMobileClasses)}
          >{footer}</footer>
        ) : null}
      </Card>
    </DialogPortal>
  );
}

export interface DialogOutsideProps {
  /** Links or short actions that belong to the page, not the dialog — Privacy, Support, Delete your data. */
  children: ReactNode;
  /** `nav` for a set of links (name it with `aria-label`); `div` (default) otherwise. */
  as?: "div" | "nav";
  "aria-label"?: string;
  /** Layout-only. */
  className?: DialogLayoutClassName;
}

/**
 * Content outside the panel — a pill pinned over the bottom of the window, on the page's ink so it
 * reads on the scrim. It renders in the dialog's portal after the panel: inside the dialog and its
 * focus trap (Tab reaches it after the panel), outside the panel's box.
 */
function DialogOutside({ children, as: Element = "div", "aria-label": ariaLabel, className }: DialogOutsideProps) {
  const { outsideSlot } = useDialogContext("Dialog.Outside");
  if (outsideSlot == null) return null;
  return createPortal(
    <Element aria-label={ariaLabel} className={cn(dialogOutsideClasses, className)}>
      <div className={dialogOutsideInkClasses}>{children}</div>
    </Element>,
    outsideSlot,
  );
}

/**
 * Modal overlay — portal scrim, focus trap, scroll lock; composes **Card** shell.
 * Composes **Card** shell + portal scrim; use **AlertDialog** for blocking confirms.
 */
export const Dialog = Object.assign(DialogRoot, {
  Trigger: DialogTrigger,
  Content: DialogContent,
  Outside: DialogOutside,
});
