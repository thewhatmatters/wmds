import { useRef, useState, type ReactNode } from "react";
import { Button } from "../../atoms/Button/Button";
import { Card } from "../../molecules/Card/Card";
import { cn } from "../../../lib/cn";
import { DialogPortal } from "./DialogPortal";
import { DialogProvider, useDialogLabelIds } from "./DialogContext";
import {
  alertDialogFooterPhoneClasses,
  alertDialogFooterRuledClasses,
  alertDialogHeaderRuledClasses,
  alertDialogFooterWrapClasses,
  alertDialogCloseClasses,
  alertDialogCloseInStripClasses,
  alertDialogScrollerPanelClasses,
  alertDialogScrollerPanelSheetOnMobileClasses,
  alertDialogTitleClasses,
  dialogPanelSheetOnMobileClasses,
  dialogPanelSizeClasses,
  type AlertDialogPlacement,
  dialogHeaderInsetTopClasses,
  alertDialogPanelInsetXClasses,
  dialogPanelShellClasses,
  dialogBodyMutedClasses,
  dialogScrollerClasses,
  dialogScrollerPanelClasses,
  overlayPanelChromeClasses,
  overlayPanelDialogBodyFlowClasses,
  overlayPanelDialogBodyScrollClasses,
  overlayPanelDialogFooterClasses,
  overlayPanelForcedEdgeClasses,
  overlayPanelMaxHeightClasses,
  overlayPartsHoldClasses,
  dialogCloseStripClasses,
} from "./dialogStyles";
import { useOverlayScroll, useScrollEdges } from "./overlayScroll";
import { OverlayPanelCloseButton, OverlayPanelHeader } from "./OverlayPanelHeader";

export const alertDialogConfirmRoles = ["primary", "destructive"] as const;

export type AlertDialogConfirmRole = (typeof alertDialogConfirmRoles)[number];

export const alertDialogButtonSizes = ["sm", "md"] as const;

/** Footer button size: `md` (44px, default) or `sm` (36px). */
export type AlertDialogButtonSize = (typeof alertDialogButtonSizes)[number];

/** Layout-only — not for surface overrides. */
export type AlertDialogLayoutClassName = string;

export { alertDialogPlacements, type AlertDialogPlacement } from "./dialogStyles";

export interface AlertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  /**
   * Content between the description and the actions — a typed-confirmation Input, a short list.
   * It sits outside the description `<p>`, so `aria-describedby` still names the description alone.
   * Cancel keeps initial focus; pair a field with `confirmDisabled`.
   */
  children?: ReactNode;
  /**
   * A **Notice** at the top of the body, above the description — the confirm failed ("Couldn't delete the
   * version. Try again."). Give it `tone="error"` and `live` so it is read as it appears; the dialog stays
   * open and Cancel keeps its place.
   */
  notice?: ReactNode;
  cancelLabel?: string;
  confirmLabel: string;
  /** Confirm button role — default `primary`; use `destructive` for irreversible actions. */
  confirmRole?: AlertDialogConfirmRole;
  onConfirm: () => void;
  onCancel?: () => void;
  confirmStatus?: "loading";
  /** The confirm button's words while `confirmStatus` is `loading` ("Deleting…"): the button's own action. Default: "Sending…". */
  confirmLoadingLabel?: string;
  confirmDisabled?: boolean;
  cancelDisabled?: boolean;
  /** Scrim click — default `false` (blocking). */
  dismissOnBackdrop?: boolean;
  /** Escape — default `true`. */
  dismissOnEscape?: boolean;
  /**
   * `center` (default), or `sheet-on-mobile`: a bottom sheet below 640px (edge to edge, rising from the
   * bottom, footer clear of the home indicator) and the centred panel from 640px.
   */
  placement?: AlertDialogPlacement;
  /**
   * Cancel and confirm **Button** size. Default `md` — 44px, the touch-target minimum (ADR-0003); `sm`
   * (36px) only for a dense desktop-only tool where the dialog is never reached by touch.
   */
  buttonSize?: AlertDialogButtonSize;
  /**
   * A close **IconButton** at the header's end, as on **Dialog** (44px, ghost, Lucide X) — the same as Cancel:
   * `onCancel`, then closes; off while Cancel is. Default `false`. Cancel keeps the first focus; the close is
   * first in the panel's tab order (Shift+Tab from Cancel).
   */
  showClose?: boolean;
  /** The close button's accessible name — default "Close". */
  closeLabel?: string;
  className?: AlertDialogLayoutClassName;
}

/**
 * Blocking confirm dialog — cancel + confirm footer; scrim dismiss off by default.
 * Opinionated title + description + cancel/confirm footer on the shared overlay primitive.
 */
export function AlertDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  notice,
  cancelLabel = "Cancel",
  confirmLabel,
  confirmRole = "primary",
  onConfirm,
  onCancel,
  confirmStatus,
  confirmLoadingLabel,
  confirmDisabled = false,
  cancelDisabled = false,
  dismissOnBackdrop = false,
  dismissOnEscape = true,
  placement = "center",
  buttonSize = "md",
  showClose = false,
  closeLabel = "Close",
  className,
}: AlertDialogProps) {
  const { titleId, descriptionId } = useDialogLabelIds("alert-dialog");
  const triggerRef = useRef<HTMLElement | null>(null);
  /**
   * At 320px with large text the body scrolls (it takes the focus then so a keyboard can scroll it, as **Dialog.Body**),
   * or the whole panel does when the title and the buttons leave it too little room.
   */
  const { mode, strip, setScroller } = useOverlayScroll("[data-alert-dialog-body]", {
    boundedByParent: true,
    close: showClose,
    titleId,
    wholeWords: true,
  });
  const together = mode === "panel";
  /** State, not a ref: the portal mounts on open. */
  const [body, setBody] = useState<HTMLDivElement | null>(null);
  const [moreBelow, setMoreBelow] = useState(false);
  const [moreAbove, setMoreAbove] = useState(false);
  useScrollEdges(body, mode, setMoreBelow, setMoreAbove);
  const footerRuled = moreBelow && mode === "body";
  const headerRuled = moreAbove && mode === "body";
  const held = confirmStatus === "loading";

  function handleCancel() {
    onCancel?.();
    onOpenChange(false);
  }

  function handleConfirm() {
    onConfirm();
  }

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
        held,
      }}
    >
      <DialogPortal
        role="alertdialog"
        aria-labelledby={titleId}
        aria-describedby={description != null ? descriptionId : undefined}
        initialFocusSelector='[data-alert-dialog-cancel="true"]'
        sheetOnMobile={placement === "sheet-on-mobile"}
      >
        <Card
          padding="none"
          bodyTerminal={false}
          data-close-strip={strip ? "" : undefined}
          className={cn(
            dialogPanelSizeClasses.sm,
            overlayPanelChromeClasses,
            overlayPanelForcedEdgeClasses,
            overlayPanelMaxHeightClasses,
            dialogPanelShellClasses,
            alertDialogPanelInsetXClasses,
            placement === "sheet-on-mobile" && dialogPanelSheetOnMobileClasses,
            dialogCloseStripClasses,
            className,
          )}
        >
          <div
            ref={setScroller}
            data-dialog-scroll={mode}
            className={
              together
                ? cn(
                    dialogScrollerPanelClasses,
                    alertDialogScrollerPanelClasses,
                    placement === "sheet-on-mobile" && alertDialogScrollerPanelSheetOnMobileClasses,
                  )
                : cn(dialogScrollerClasses, strip && overlayPartsHoldClasses)
            }
          >
            <OverlayPanelHeader
              titleId={titleId}
              descriptionId={descriptionId}
              title={title}
              titleClassName={alertDialogTitleClasses}
              showClose={false}
              headerEnd={
                showClose ? (
                  <OverlayPanelCloseButton
                    size="md"
                    label={closeLabel}
                    disabled={cancelDisabled || held}
                    onClose={handleCancel}
                    className={cn(alertDialogCloseClasses, alertDialogCloseInStripClasses)}
                  />
                ) : undefined
              }
              closeStrip={strip}
              onlyClose={showClose}
              className={cn(dialogHeaderInsetTopClasses, headerRuled && alertDialogHeaderRuledClasses)}
            />

            {/* No description and no children: no body, so the buttons sit under the title (the discard guard). */}
            {description != null || children != null || notice != null ? (
              <div
                ref={setBody}
                className={together ? overlayPanelDialogBodyFlowClasses : overlayPanelDialogBodyScrollClasses}
                data-alert-dialog-body=""
                tabIndex={mode !== "none" ? 0 : undefined}
              >
                {notice != null ? (
                  <div data-alert-dialog-notice="" className={description != null || children != null ? "mb-3" : undefined}>
                    {notice}
                  </div>
                ) : null}
                {description != null ? (
                  <p id={descriptionId} className={dialogBodyMutedClasses}>
                    {description}
                  </p>
                ) : null}
                {children != null ? (
                  <div className={description != null ? "mt-3" : undefined}>{children}</div>
                ) : null}
              </div>
            ) : null}

            <footer
              data-ruled={footerRuled ? "" : undefined}
              className={cn(
                overlayPanelDialogFooterClasses,
                alertDialogFooterWrapClasses,
                alertDialogFooterPhoneClasses,
                footerRuled && alertDialogFooterRuledClasses,
              )}
            >
              <Button
                size={buttonSize}
                role="secondary"
                disabled={cancelDisabled || held}
                data-alert-dialog-cancel="true"
                onClick={handleCancel}
              >
                {cancelLabel}
              </Button>
              <Button
                size={buttonSize}
                role={confirmRole}
                status={confirmStatus}
                statusLabels={confirmLoadingLabel != null ? { loading: confirmLoadingLabel } : undefined}
                disabled={confirmDisabled}
                onClick={handleConfirm}
              >
                {confirmLabel}
              </Button>
            </footer>
          </div>
        </Card>
      </DialogPortal>
    </DialogProvider>
  );
}
