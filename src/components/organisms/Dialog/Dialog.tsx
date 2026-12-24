import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Button } from "../../atoms/Button/Button";
import { OverlayPanelCloseButton } from "./OverlayPanelHeader";
import { Tooltip } from "../../atoms/Tooltip/Tooltip";
import { Card } from "../../molecules/Card/Card";
import { cn } from "../../../lib/cn";
import { OverlayContainerProvider, useOverlayContainer } from "../../../lib/floatingLayer";
import { AlertDialog } from "./AlertDialog";
import { DialogProvider, useDialogContext, useDialogLabelIds } from "./DialogContext";
import { DialogPortal } from "./DialogPortal";
import { useOverlayScroll, type OverlayColumns, type OverlayScrollMode } from "./overlayScroll";
import {
  dialogBodyFlowsClasses,
  dialogBodyScrollsClasses,
  dialogFrameCloseClasses,
  dialogFrameHeaderPadYClasses,
  dialogFrameHeaderPadYFullOnMobileClasses,
  dialogScrollerClasses,
  dialogScrollerPanelClasses,
  overlayPartsHoldClasses,
  dialogCloseStripClasses,
  dialogCloseStripFullOnMobileClasses,
  dialogFrameCloseInStripClasses,
  dialogFrameCloseInStripFullOnMobileClasses,
  dialogFrameHeaderUnderStripClasses,
  dialogFrameHeaderTextUnderStripClasses,
  dialogFrameHeaderEmptyUnderStripClasses,
  dialogFrameBodyClasses,
  dialogFrameBodyUnderHeaderClasses,
  dialogFrameBodyLastFullOnMobileClasses,
  dialogFrameBodyStackClasses,
  dialogFrameDescriptionClasses,
  dialogFrameFooterActionsClasses,
  dialogFrameFooterClasses,
  dialogFrameFooterNoticeClasses,
  dialogFrameFooterWithNoticeClasses,
  dialogFrameFooterCardOnMobileClasses,
  dialogFrameFooterFullOnMobileClasses,
  dialogFrameFooterRuledClasses,
  dialogFrameFooterUnruledClasses,
  dialogFrameFooterStartClasses,
  dialogFrameFooterWithStartClasses,
  dialogFrameHeaderClasses,
  dialogFrameHeaderRuledClasses,
  dialogFrameHeaderUnruledClasses,
  dialogFrameHeaderSlotClasses,
  dialogFrameHeaderTextClasses,
  dialogFramePanelClasses,
  dialogFrameTitleClasses,
  dialogFocusTargetClasses,
  dialogCloseLowWindowClasses,
  dialogColumns,
  dialogFooterLowWindowClasses,
  dialogHeaderLayouts,
  dialogHeaderLowWindowClasses,
  dialogMediaBodyClasses,
  dialogMediaBodyLastLowWindowClasses,
  dialogMediaBodyLowWindowClasses,
  dialogMediaClasses,
  dialogMediaScrollerClasses,
  dialogMediaScrollerPanelClasses,
  dialogMediaScrollerRowsClasses,
  dialogMediaTextClasses,
  dialogMediaTextLastClasses,
  dialogOutsideClasses,
  dialogOutsideInkClasses,
  dialogPanelFullOnMobileClasses,
  dialogPanelHalfClasses,
  dialogPanelLowWindowClasses,
  dialogPanelSizeClasses,
  dialogPhoneModes,
  dialogSizes,
  overlayPanelForcedEdgeClasses,
  overlayPanelMaxHeightClasses,
  type DialogHeaderLayout,
  type DialogPhoneMode,
  type DialogSize,
} from "./dialogStyles";

export { DialogPortal, type DialogPortalProps } from "./DialogPortal";
export type { DialogHeaderLayout, DialogPhoneMode, DialogSize } from "./dialogStyles";
export { dialogHeaderLayouts, dialogPhoneModes, dialogSizes };

/** Layout-only — max-width lives on `size`; not for surface overrides. */
export type DialogLayoutClassName = string;

export interface DialogLabels {
  /** The close's name. Default "Close". */
  close?: string;
  /** The question asked before unsaved changes are dropped. Default "Discard changes?". */
  discardTitle?: string;
  /** Default "Discard". */
  discardConfirm?: string;
  /** Default "Keep editing". */
  discardCancel?: string;
}

const defaultLabels: Required<DialogLabels> = {
  close: "Close",
  discardTitle: "Discard changes?",
  discardConfirm: "Discard",
  discardCancel: "Keep editing",
};

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Close when the scrim is clicked — default `true`. Never while `unsaved`. */
  dismissOnBackdrop?: boolean;
  /** Close on Escape — default `true`. */
  dismissOnEscape?: boolean;
  /**
   * Something has changed and isn't saved. Escape, the close and Cancel ask "Discard changes?" first
   * (an **AlertDialog**: Keep editing · Discard, and the close, named by `labels.close`, which keeps editing), and a press on the scrim does nothing.
   */
  unsaved?: boolean;
  /** Words for the close and the discard question. */
  labels?: DialogLabels;
  /**
   * The element the dialog is placed in, in place of the page's `body`, so it takes everything set there: a `data-theme`,
   * a brand kit, your own variables, and any change to them while it is open. Its "Discard changes?", and an
   * **AlertDialog**, **Sheet**, **Popover** or **Tooltip** opened from it, follow. Keep the element in state
   * (`ref={setKit}`); while it is `null` the dialog waits. It must not have a transform, a filter or containment, or sit
   * in a part of the page that is under another (a `z-index` of its own): put an empty element with the same theme at the
   * end of the page there.
   */
  container?: HTMLElement | null;
  children: ReactNode;
}

export interface DialogContentProps {
  /** The title in the header; it wraps, and it names the dialog. */
  title?: ReactNode;
  /** A line under the title (caption, muted) — wired to `aria-describedby`. The header grows to fit it. */
  description?: ReactNode;
  /** The close (X) at the header's end — default `true`. Only a gate with no way out sets `false`. */
  showClose?: boolean;
  /**
   * Where focus goes on open. `first-field` (default): the first text field in the body, else the close.
   * `dialog`: the title (or the panel when there is none), `tabIndex={-1}` and no ring — a long form opens at
   * the top with no phone keyboard, and Tab starts from there. Or a CSS selector inside the panel; when it
   * matches nothing, focus goes to the first focusable control.
   */
  initialFocus?: DialogInitialFocus;
  /**
   * `sm` / `md` (default) / `lg` — a centred panel of that width. `xl` — a 65rem (1040px) panel for a
   * wide picker or editor. `full` — the window less a margin (up to 90rem × 60rem): media viewers and
   * detail views.
   */
  size?: DialogSize;
  /**
   * Below 640px: `full` — the whole window (square corners, header and footer pinned and clear of the notch
   * and the home indicator, only the body scrolls); `card` — a centred card with a 16px margin. Default
   * `card` for `sm` / `md` and `full` for `lg` / `xl` / `full`. Set `full` on a short size whose body is
   * taller than a phone (nothing is measured).
   */
  phone?: DialogPhoneMode;
  /** Names the dialog when there is no `title` — the id of a heading inside the body. */
  "aria-labelledby"?: string;
  className?: DialogLayoutClassName;
  /** **Dialog.Body** then **Dialog.Footer**. Other content is placed in a body for you. */
  children?: ReactNode;
  /** @deprecated No actions in the header (wmds#225) — put them in **Dialog.Footer** `start`. Still drawn before the title. */
  headerStart?: ReactNode;
  /** @deprecated No actions in the header (wmds#225) — put them in **Dialog.Footer** `start`. Still drawn before the close. */
  headerEnd?: ReactNode;
  /** @deprecated The header is one layout now (wmds#225); this has no effect. */
  headerLayout?: DialogHeaderLayout;
  /** @deprecated Use **Dialog.Footer** (`primary`, `cancel`). A node passed here is placed in the footer row. */
  footer?: ReactNode;
  /** @deprecated Use `phone="full"`. */
  fullOnMobile?: boolean;
}

export interface DialogFooterAction {
  /** What it does — "Save", "Create pitch", "Add brand". Never "OK". */
  label: ReactNode;
  onClick?: () => void;
  /** `submit` with `form` submits a form in the body. Default `button`. */
  type?: "button" | "submit";
  form?: string;
  /** Default `primary`. */
  role?: "primary" | "destructive";
  /** `aria-disabled`: stays focusable, ignores presses. Pair it with `disabledReason`. */
  disabled?: boolean;
  /** Why it's disabled ("Nothing has changed yet") — a **Tooltip** on hover and focus, and its description. */
  disabledReason?: ReactNode;
  /**
   * `loading` while it saves — busy, the same button with the focus kept, its label `loadingLabel` ("Saving…"). Until it
   * ends Cancel and the close are off, and Escape and the scrim do nothing: give the save a time limit.
   */
  status?: "loading";
  /** The waiting word is the button's own action. Default "Saving…", for a save: pass your own for anything else ("Connecting…"). */
  loadingLabel?: string;
}

export interface DialogFooterProps {
  /** The main action, last in the row. */
  primary?: DialogFooterAction;
  /** Cancel before it — `true` or `{ label, onClick }`. It closes, asking first while `unsaved`. */
  cancel?: boolean | { label?: string; onClick?: () => void };
  /** Content at the footer's start — a position ("3 of 12"), previous and next. */
  start?: ReactNode;
  /**
   * A full-width row above the buttons, under the footer's hairline — a **Notice** that a save failed
   * ("Couldn't save your rates. Try again."), so it sits by the action it is about.
   */
  notice?: ReactNode;
  /** One-off actions in place of `primary` / `cancel` — a single **Button** such as Done, at its default size (44px). */
  children?: ReactNode;
}

interface DialogBodyOwnProps {
  children?: ReactNode;
  /** Layout-only. */
  className?: DialogLayoutClassName;
}

export type DialogBodyProps = DialogBodyOwnProps &
  (
    | { media?: undefined; label?: undefined }
    | {
        /**
         * One element (a picture, a video, a carousel) beside the text from 640px, where only the text scrolls; over it
         * below 640px, where the two scroll as one. Give it its height for the one column (`h-[62dvh]`): in two it fills
         * its column. It stays the same element in every layout, so a video goes on playing when a phone is turned. For
         * `size="lg"` and up, as the only **Dialog.Body** and a direct child of **Dialog.Content**.
         */
        media: ReactElement;
        /** Names the text ("Caption") for a screen reader and for the keyboard stop it is while it scrolls by itself. */
        label: string;
      }
  );

interface DialogFrameState {
  phoneFull: boolean;
  /** The header row (title, close) is drawn: the body starts close under it. */
  hasHeader: boolean;
  hasFooter: boolean;
  /** What scrolls: nothing, the body, or the whole panel (header and footer leave the body too little room). */
  mode: OverlayScrollMode;
  moreBelow: boolean;
  setMoreBelow: (value: boolean) => void;
  setMoreAbove: (value: boolean) => void;
  /** The `description` paragraph, drawn first in the body (the loose region, else Dialog.Body). */
  lead: ReactNode;
  leadIn: "loose" | "body";
  /** The dialog's one body has `media`. */
  hasMedia: boolean;
  columns: OverlayColumns | null;
}

const DialogFrameContext = createContext<DialogFrameState | null>(null);

function useDialogFrame(component: string): DialogFrameState {
  const frame = useContext(DialogFrameContext);
  if (frame == null) throw new Error(`[WMDS ${component}] must be used within \`Dialog.Content\`.`);
  return frame;
}

const warned = new Set<string>();

function warnDeprecated(prop: string, instead: string) {
  if ((typeof process !== "undefined" && process.env?.NODE_ENV === "production") || warned.has(prop)) return;
  warned.add(prop);
  console.warn(`[WMDS Dialog] \`${prop}\` is deprecated (wmds#225): ${instead}`);
}

function warnMediaBody() {
  if ((typeof process !== "undefined" && process.env?.NODE_ENV === "production") || warned.has("media")) return;
  warned.add("media");
  console.warn("[WMDS Dialog] Dialog.Body `media` needs to be the only body, with nothing beside it but Dialog.Footer: it is one column here.");
}

/**
 * A tall body: the footer's hairline shows while there is content below the fold, the header's while
 * content has scrolled under it.
 */
function useScrollEdges(
  element: HTMLElement | null,
  mode: OverlayScrollMode,
  onBelow: (value: boolean) => void,
  onAbove: (value: boolean) => void,
) {
  // Re-checked when what scrolls changes (a resize, new content) and on every scroll.
  useEffect(() => {
    if (element == null) return undefined;
    if (mode === "panel") {
      // Header and footer scroll with the body: no edge between them.
      onBelow(false);
      onAbove(false);
      return undefined;
    }
    const update = () => {
      onBelow(element.scrollTop + element.clientHeight < element.scrollHeight - 1);
      onAbove(element.scrollTop > 0.5);
    };
    update();
    element.addEventListener("scroll", update, { passive: true });
    return () => element.removeEventListener("scroll", update);
  }, [element, mode, onBelow, onAbove]);
}

const DialogLabelsContext = createContext<string>(defaultLabels.close);

function DialogRoot({
  open,
  onOpenChange,
  dismissOnBackdrop = true,
  dismissOnEscape = true,
  unsaved = false,
  labels,
  container,
  children,
}: DialogProps) {
  const inheritedContainer = useOverlayContainer();
  const { titleId, descriptionId } = useDialogLabelIds("dialog");
  const triggerRef = useRef<HTMLElement | null>(null);
  const [outsideSlot, setOutsideSlot] = useState<HTMLElement | null>(null);
  const [layer, setLayer] = useState<HTMLElement | null>(null);
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);
  const words = { ...defaultLabels, ...labels };

  // While the footer's primary saves nothing closes the dialog: the save would go on. A "Discard changes?" that was open
  // goes away, and the ref stops a press on it while it fades.
  const [held, setHeldState] = useState(false);
  const heldNow = useRef(false);
  const setHeld = useCallback((next: boolean) => {
    heldNow.current = next;
    setHeldState(next);
    if (next) setConfirmingDiscard(false);
  }, []);

  const requestClose = useCallback(() => {
    if (heldNow.current) return;
    if (unsaved) setConfirmingDiscard(true);
    else onOpenChange(false);
  }, [onOpenChange, unsaved]);

  return (
    <OverlayContainerProvider value={container === undefined ? (inheritedContainer ?? null) : container}>
      <DialogProvider
        value={{
          open,
          onOpenChange,
          titleId,
          descriptionId,
          dismissOnBackdrop,
          dismissOnEscape,
          triggerRef,
          container,
          outsideSlot,
          setOutsideSlot,
          requestClose,
          unsaved,
          held,
          setHeld,
          layer,
          setLayer,
        }}
      >
        <DialogLabelsContext.Provider value={words.close}>{children}</DialogLabelsContext.Provider>
        <AlertDialog
          open={open && confirmingDiscard}
          onOpenChange={setConfirmingDiscard}
          title={words.discardTitle}
          cancelLabel={words.discardCancel}
          confirmLabel={words.discardConfirm}
          confirmRole="destructive"
          // Every modal has a close: the X does what "Keep editing" does.
          showClose
          closeLabel={words.close}
          onConfirm={() => {
            if (heldNow.current) return;
            setConfirmingDiscard(false);
            onOpenChange(false);
          }}
        />
      </DialogProvider>
    </OverlayContainerProvider>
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

/** Where focus goes on open: the first field (default), the dialog itself (its title), or a selector. */
export type DialogInitialFocus = "first-field" | "dialog" | (string & {});

/** First field in the body takes focus on open; else the close. */
const firstFieldSelector =
  "[data-dialog-body] :is(input:not([type=hidden]):not([disabled]), select:not([disabled]), textarea:not([disabled]))";

/** `initialFocus="dialog"`: the element marked to take focus — the title, or the panel when there is none. */
const dialogTargetSelector = "[data-dialog-initial-focus]";

function initialFocusSelectorFor(initialFocus: DialogInitialFocus): string {
  if (initialFocus === "first-field") return firstFieldSelector;
  if (initialFocus === "dialog") return dialogTargetSelector;
  return initialFocus;
}

function DialogContent({
  title,
  description,
  showClose = true,
  initialFocus = "first-field",
  size = "md",
  phone,
  "aria-labelledby": ariaLabelledBy,
  className,
  children,
  headerStart,
  headerEnd,
  headerLayout,
  footer,
  fullOnMobile,
}: DialogContentProps) {
  if (headerStart != null) warnDeprecated("headerStart", "put a position or controls in Dialog.Footer `start`.");
  if (headerEnd != null) warnDeprecated("headerEnd", "put actions in Dialog.Footer.");
  if (headerLayout != null) warnDeprecated("headerLayout", "the header is one layout; remove it.");
  if (footer != null) warnDeprecated("footer", "use <Dialog.Footer primary cancel />.");
  if (fullOnMobile != null) warnDeprecated("fullOnMobile", 'use phone="full".');

  const phoneMode: DialogPhoneMode =
    phone ?? (fullOnMobile ? "full" : size === "sm" || size === "md" ? "card" : "full");
  /** `size="full"` fills the window on its own; the others take the phone fill classes. */
  const phoneFull = phoneMode === "full";
  const fillOnMobile = phoneFull && size !== "full";
  const { titleId, descriptionId } = useDialogContext("Dialog.Content");
  const hasTitle = title != null;
  const focusTitle = initialFocus === "dialog" && hasTitle;
  const focusPanel = initialFocus === "dialog" && !hasTitle;

  // Sort the children: Dialog.Body and Dialog.Footer as they are; anything else goes in a body.
  const items = Children.toArray(children);
  const footers = items.filter((child) => isValidElement(child) && child.type === DialogFooter);
  const hasBodyPart = items.some((child) => isValidElement(child) && child.type === DialogBody);
  const loose = items.filter(
    (child) => !(isValidElement(child) && (child.type === DialogFooter || child.type === DialogBody)),
  );
  const legacyFooter = footer != null ? <DialogFooter>{footer}</DialogFooter> : null;
  const hasFooter = footers.length > 0 || legacyFooter != null;
  const hasHeader = hasTitle || showClose || headerStart != null || headerEnd != null;
  const lead =
    description != null ? (
      <p id={descriptionId} className={dialogFrameDescriptionClasses}>
        {description}
      </p>
    ) : null;
  const leadIn: "loose" | "body" = loose.length > 0 || !hasBodyPart ? "loose" : "body";

  const bodyParts = items.filter((child): child is ReactElement<DialogBodyProps> => isValidElement(child) && child.type === DialogBody);
  const asksMedia = bodyParts.some((part) => part.props.media != null);
  const hasMedia = asksMedia && bodyParts.length === 1 && loose.length === 0;
  if (asksMedia && !hasMedia) warnMediaBody();
  const columnsFor = useCallback(
    (panel: HTMLElement) => {
      const style = getComputedStyle(panel);
      return dialogColumns({
        width: panel.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0),
        windowWidth: window.innerWidth,
        windowHeight: window.innerHeight,
        rem: parseFloat(getComputedStyle(document.documentElement).fontSize) || 16,
        phoneFull,
      });
    },
    [phoneFull],
  );
  const { mode, strip, columns, setScroller } = useOverlayScroll("[data-dialog-body]", {
    columnsFor,
    boundedByParent: true,
    close: showClose,
    titleId,
    wholeWords: hasTitle,
  });
  const together = mode === "panel";
  const lowWindow = hasMedia && phoneFull;
  const scrollerClasses = together ? dialogScrollerPanelClasses : cn(dialogScrollerClasses, strip && overlayPartsHoldClasses);
  const mediaScrollerClasses = cn(
    dialogMediaScrollerClasses,
    together ? dialogMediaScrollerPanelClasses : cn(dialogMediaScrollerRowsClasses, strip && overlayPartsHoldClasses),
  );
  const [moreBelow, setMoreBelow] = useState(false);
  const [moreAbove, setMoreAbove] = useState(false);

  return (
    <DialogPortal
      role="dialog"
      aria-labelledby={hasTitle ? titleId : ariaLabelledBy}
      aria-describedby={description != null ? descriptionId : undefined}
      initialFocusSelector={initialFocusSelectorFor(initialFocus)}
      fill={size === "full"}
      fillOnMobile={fillOnMobile}
      fillLowWindow={lowWindow}
    >
      <Card
        padding="bare"
        data-dialog-size={size}
        data-dialog-initial-focus={focusPanel ? "" : undefined}
        tabIndex={focusPanel ? -1 : undefined}
        data-dialog-phone={phoneMode}
        data-close-strip={strip ? "" : undefined}
        data-columns={columns ?? undefined}
        className={cn(
          dialogPanelSizeClasses[size],
          dialogFramePanelClasses,
          overlayPanelForcedEdgeClasses,
          size === "full" ? undefined : overlayPanelMaxHeightClasses,
          fillOnMobile && dialogPanelFullOnMobileClasses,
          focusPanel && dialogFocusTargetClasses,
          dialogCloseStripClasses,
          phoneFull && dialogCloseStripFullOnMobileClasses,
          hasMedia && size !== "full" && dialogPanelHalfClasses,
          lowWindow && dialogPanelLowWindowClasses,
          className,
        )}
      >
        <div ref={setScroller} data-dialog-scroll={mode} className={hasMedia ? mediaScrollerClasses : scrollerClasses}>
          {hasHeader ? (
            <div
              data-dialog-header=""
              data-ruled={moreAbove ? "" : undefined}
              className={cn(
                dialogFrameHeaderClasses,
                moreAbove ? dialogFrameHeaderRuledClasses : dialogFrameHeaderUnruledClasses,
                phoneFull ? dialogFrameHeaderPadYFullOnMobileClasses : dialogFrameHeaderPadYClasses,
                dialogFrameHeaderUnderStripClasses,
                lowWindow && dialogHeaderLowWindowClasses,
                !hasTitle && headerStart == null && headerEnd == null && dialogFrameHeaderEmptyUnderStripClasses,
              )}
            >
              {headerStart != null ? <div className={dialogFrameHeaderSlotClasses}>{headerStart}</div> : null}
              <div className={cn(dialogFrameHeaderTextClasses, dialogFrameHeaderTextUnderStripClasses, (together || strip) && "relative")}>
                {hasTitle ? (
                  <h2
                    id={titleId}
                    className={cn(dialogFrameTitleClasses, focusTitle && dialogFocusTargetClasses)}
                    data-dialog-initial-focus={focusTitle ? "" : undefined}
                    tabIndex={focusTitle ? -1 : undefined}
                  >
                    {title}
                  </h2>
                ) : null}
              </div>
              {headerEnd != null ? (
                <div className={dialogFrameHeaderSlotClasses}>{headerEnd}</div>
              ) : null}
              {showClose ? (
                <DialogClose
                  className={cn(
                    dialogFrameCloseClasses,
                    dialogFrameCloseInStripClasses,
                    phoneFull && dialogFrameCloseInStripFullOnMobileClasses,
                    lowWindow && dialogCloseLowWindowClasses,
                  )}
                />
              ) : null}
            </div>
          ) : null}

          <DialogFrameContext.Provider value={{ phoneFull, hasHeader, hasFooter, mode, moreBelow, setMoreBelow, setMoreAbove, lead, leadIn, hasMedia, columns }}>
            {(lead != null && leadIn === "loose") || loose.length > 0 ? (
              <DialogBodyRegion stack={loose.length === 0} lead={leadIn === "loose"}>
                {loose}
              </DialogBodyRegion>
            ) : null}
            {hasBodyPart ? items.filter((child) => isValidElement(child) && child.type === DialogBody) : null}
            {footers}
            {legacyFooter}
          </DialogFrameContext.Provider>
        </div>
      </Card>
    </DialogPortal>
  );
}

function DialogClose({ className }: { className?: string }) {
  const { requestClose, onOpenChange, held } = useDialogContext("Dialog.Content");
  const label = useContext(DialogLabelsContext);
  return (
    <OverlayPanelCloseButton
      size="md"
      label={label}
      disabled={held}
      className={className}
      onClose={() => (requestClose != null ? requestClose() : onOpenChange(false))}
    />
  );
}

function DialogBodyRegion({
  stack,
  lead = false,
  className,
  children,
}: DialogBodyOwnProps & { stack: boolean; lead?: boolean }) {
  const frame = useDialogFrame("Dialog.Body");
  /** While something scrolls the body takes the focus, so a keyboard can scroll it. State, not a ref: the portal mounts on open. */
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  useScrollEdges(element, frame.mode, frame.setMoreBelow, frame.setMoreAbove);
  return (
    <div
      ref={setElement}
      data-dialog-body=""
      tabIndex={frame.mode !== "none" ? 0 : undefined}
      className={cn(
        dialogFrameBodyClasses,
        frame.mode === "panel" ? dialogBodyFlowsClasses : dialogBodyScrollsClasses,
        frame.hasHeader && dialogFrameBodyUnderHeaderClasses,
        stack && dialogFrameBodyStackClasses,
        frame.phoneFull && !frame.hasFooter && dialogFrameBodyLastFullOnMobileClasses,
        className,
      )}
    >
      {lead ? frame.lead : null}
      {children}
    </div>
  );
}

/** `media` and the text. The same elements in every layout: only classes change. */
function DialogMediaBody({ media, label, lead, className, children }: DialogBodyOwnProps & { media: ReactElement; label: string; lead: boolean }) {
  const frame = useDialogFrame("Dialog.Body");
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  const scrolls = frame.mode !== "none";
  const inColumns = frame.columns != null;
  // Two columns draw no edges: the text just ends level with the media.
  useScrollEdges(element, inColumns ? "panel" : frame.mode, frame.setMoreBelow, frame.setMoreAbove);
  return (
    <div
      ref={setElement}
      data-dialog-body=""
      data-dialog-media-body=""
      tabIndex={inColumns ? undefined : scrolls ? 0 : -1}
      className={cn(
        dialogFrameBodyClasses,
        frame.mode === "panel" ? dialogBodyFlowsClasses : dialogBodyScrollsClasses,
        frame.hasHeader && dialogFrameBodyUnderHeaderClasses,
        dialogMediaBodyClasses,
        frame.phoneFull && dialogMediaBodyLowWindowClasses,
        frame.phoneFull && !frame.hasFooter && cn(dialogFrameBodyLastFullOnMobileClasses, dialogMediaBodyLastLowWindowClasses),
      )}
    >
      <div data-dialog-media="" className={dialogMediaClasses}>
        {media}
      </div>
      <div
        data-dialog-text=""
        role="group"
        aria-label={label}
        // -1 while it all fits: no stop, and a focus it had is not dropped.
        tabIndex={inColumns ? (scrolls ? 0 : -1) : undefined}
        className={cn(dialogMediaTextClasses, !frame.hasFooter && dialogMediaTextLastClasses, className)}
      >
        {lead ? frame.lead : null}
        {children}
      </div>
    </div>
  );
}

/** The dialog's content — the only part that scrolls; fields 20px apart. */
function DialogBody({ children, className, media, label }: DialogBodyProps) {
  const frame = useDialogFrame("Dialog.Body");
  if (media != null && frame.hasMedia) {
    return (
      <DialogMediaBody media={media} label={label} lead={frame.leadIn === "body"} className={className}>
        {children}
      </DialogMediaBody>
    );
  }
  return (
    <DialogBodyRegion stack lead={frame.leadIn === "body"} className={className}>
      {media}
      {children}
    </DialogBodyRegion>
  );
}

/** Pinned under the body: Cancel, then the primary action; a hairline above it while the body scrolls under it. */
function DialogFooter({ primary, cancel, start, notice, children }: DialogFooterProps) {
  const frame = useDialogFrame("Dialog.Footer");
  const { requestClose, onOpenChange, layer, setHeld } = useDialogContext("Dialog.Footer");
  const saving = primary?.status === "loading";
  // Before the paint, so no press falls between the save and the hold.
  useLayoutEffect(() => {
    if (!saving) return undefined;
    setHeld?.(true);
    return () => setHeld?.(false);
  }, [saving, setHeld]);
  const reasonId = useId();
  const close = () => (requestClose != null ? requestClose() : onOpenChange(false));
  const cancelLabel = typeof cancel === "object" ? (cancel.label ?? "Cancel") : "Cancel";
  const showReason = primary?.disabled === true && primary.disabledReason != null && primary.status == null;

  const primaryButton =
    primary != null ? (
      <Button
        role={primary.role ?? "primary"}
        type={primary.type ?? "button"}
        form={primary.form}
        disabled={primary.disabled}
        status={primary.status}
        statusLabels={primary.status != null ? { loading: primary.loadingLabel ?? "Saving…" } : undefined}
        aria-describedby={showReason ? reasonId : undefined}
        onClick={primary.onClick}
      >
        {primary.label}
      </Button>
    ) : null;

  return (
    <footer
      data-dialog-footer=""
      data-ruled={frame.moreBelow ? "" : undefined}
      className={cn(
        dialogFrameFooterClasses,
        frame.moreBelow ? dialogFrameFooterRuledClasses : dialogFrameFooterUnruledClasses,
        frame.phoneFull ? dialogFrameFooterFullOnMobileClasses : dialogFrameFooterCardOnMobileClasses,
        frame.phoneFull && frame.hasMedia && dialogFooterLowWindowClasses,
        notice != null && dialogFrameFooterWithNoticeClasses,
        start != null && dialogFrameFooterWithStartClasses,
      )}
    >
      {notice != null ? (
        <div data-dialog-footer-notice="" className={dialogFrameFooterNoticeClasses}>
          {notice}
        </div>
      ) : null}
      {start != null ? <div className={dialogFrameFooterStartClasses}>{start}</div> : null}
      <div className={dialogFrameFooterActionsClasses}>
        {children}
        {cancel != null && cancel !== false ? (
          <Button
            role="secondary"
            disabled={saving}
            onClick={() => {
              if (typeof cancel === "object") cancel.onClick?.();
              close();
            }}
          >
            {cancelLabel}
          </Button>
        ) : null}
        {primaryButton != null ? (
          // The reason opens on hover, focus and a tap (touch has no hover); it is also kept in the page
          // (sr-only) as the Button's description. The wrapper is always there, so the button is the same element (and
          // keeps the focus) when it becomes disabled after a save.
          <Tooltip.Provider>
            <Tooltip openOnTap disabled={!showReason}>
              <Tooltip.Trigger
                render={
                  <span data-dialog-primary-wrap="" className="inline-flex min-w-0">
                    {primaryButton}
                  </span>
                }
              />
              <Tooltip.Content container={layer ?? undefined}>{primary?.disabledReason}</Tooltip.Content>
            </Tooltip>
            {showReason ? (
              <span id={reasonId} className="sr-only">
                {primary?.disabledReason}
              </span>
            ) : null}
          </Tooltip.Provider>
        ) : null}
      </div>
    </footer>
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
 * Modal overlay — portal scrim, focus trap, scroll lock. One frame for every dialog (wmds#225): a header
 * (title + close), **Dialog.Body** (the only part that scrolls) and **Dialog.Footer** (Cancel + the primary
 * action). Use **AlertDialog** for blocking confirms.
 */
export const Dialog = Object.assign(DialogRoot, {
  Trigger: DialogTrigger,
  Content: DialogContent,
  Body: DialogBody,
  Footer: DialogFooter,
  Outside: DialogOutside,
});
