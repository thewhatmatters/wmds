import { Popover as BasePopover } from "@base-ui/react/popover";
import type { PopoverPositionerProps as BasePopoverPositionerProps } from "@base-ui/react/popover";
import {
  cloneElement,
  createContext,
  useCallback,
  useContext,
  useId,
  useState,
  useSyncExternalStore,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { CardScopeReset } from "../../molecules/Card/Card";
import { cn } from "../../../lib/cn";
import { useFloatingLayer } from "../../../lib/floatingLayer";
import { isToastEvent } from "../../../lib/toastLayer";
import { NestedMenuContext, useNestedMenuCount } from "../../../lib/nestedMenu";
import { OverlayPanelHeader, OverlayPanelHeaderStyleContext } from "../Dialog/OverlayPanelHeader";
import { alertDialogTitleClasses } from "../Dialog/dialogStyles";
import { Sheet, type SheetHeaderRule } from "../Sheet/Sheet";
import { useSheetContext } from "../Sheet/SheetContext";
import {
  popoverBodyClasses,
  popoverBodyHeaderlessClasses,
  popoverBodyUnderHeaderClasses,
  popoverHeaderClasses,
  popoverPopupClasses,
  popoverPositionerClasses,
  popoverSheetQuery,
  popoverSizeClasses,
  type PopoverAlignment,
  type PopoverPhoneMode,
  type PopoverSide,
  type PopoverSize,
} from "./popoverStyles";
import { usePopoverBodyStop } from "./usePopoverBodyStop";

export type { PopoverAlignment, PopoverPhoneMode, PopoverSide, PopoverSize } from "./popoverStyles";
export { popoverAlignments, popoverPhoneModes, popoverSides, popoverSizes } from "./popoverStyles";

/** Layout-only — width or placement constraints, not re-theming. */
export type PopoverLayoutClassName = string;

export interface PopoverProps {
  /** Controlled open state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Below `sm` (640px): `popover` (default) keeps the anchored popover; `sheet` presents the same
   * content as a bottom **Sheet** (scrim, focus trap, swipe-free close button) — a share menu on a phone.
   */
  phone?: PopoverPhoneMode;
  children?: ReactNode;
}

export interface PopoverTriggerProps {
  /**
   * The control that opens it — a **Button** or **IconButton**. It must forward its ref and DOM props.
   * It gets `aria-expanded`, `aria-haspopup="dialog"`, and `aria-controls` while open. Several triggers may open one
   * popover: focus goes back to the one pressed last.
   */
  render: ReactElement;
}

export interface PopoverContentProps {
  /** Heading that names the popover (`aria-labelledby`). Without one, pass `aria-label`. */
  title?: ReactNode;
  description?: ReactNode;
  "aria-label"?: string;
  /**
   * The element it hangs from, in place of the trigger that opened it: `side`, `align` and `sideOffset` are measured
   * from it. Keep the element in state (`ref={setRow}`); `null` hangs it from the trigger. Focus still goes back to the
   * trigger. Not used by the phone sheet.
   */
  anchor?: HTMLElement | null;
  /** Side of the trigger (or `anchor`) — default `bottom`; flips when there's no room. */
  side?: PopoverSide;
  /** Alignment along that side — default `start`. */
  align?: PopoverAlignment;
  /** Gap from the trigger, px — default `8`. */
  sideOffset?: BasePopoverPositionerProps["sideOffset"];
  /** Width: `sm` 18rem, `md` 22rem (default), `lg` 28rem — never wider than the viewport less 32px. */
  size?: PopoverSize;
  /** A close **IconButton** in the header — default `true` (touch screen readers need a way out). */
  showClose?: boolean;
  closeLabel?: string;
  /**
   * `phone="sheet"` only — the line under the sheet's header, as on **Sheet.Content**: `always` (default) or
   * `scrolled` (only while content is scrolled under it). The anchored panel's header has no line.
   */
  headerRule?: SheetHeaderRule;
  /** Portal target — default the open overlay it sits in (Dialog, Sheet, Panel), else `document.body`. */
  container?: HTMLElement | null;
  className?: PopoverLayoutClassName;
  children?: ReactNode;
}

interface PopoverContextValue {
  sheet: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  contentId: string;
}

const PopoverContext = createContext<PopoverContextValue | null>(null);

function usePopoverContext(part: string): PopoverContextValue {
  const context = useContext(PopoverContext);
  if (context == null) throw new Error(`[WMDS Popover] <Popover.${part}> must be inside <Popover>.`);
  return context;
}

function subscribeSheetQuery(onChange: () => void) {
  const query = window.matchMedia(popoverSheetQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function readSheetQuery() {
  return window.matchMedia(popoverSheetQuery).matches;
}

/** The server and the first paint are the anchored popover (closed, so nothing differs). */
function serverSheetQuery() {
  return false;
}

/** Why a popover would close that a menu open inside it takes instead. */
const nestedMenuReasons = new Set<string>(["escape-key", "outside-press", "focus-out"]);

function PopoverRoot({ open: openProp, defaultOpen = false, onOpenChange, phone = "popover", children }: PopoverProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp == null) setInner(next);
      onOpenChange?.(next);
    },
    [onOpenChange, openProp],
  );
  const narrow = useSyncExternalStore(subscribeSheetQuery, readSheetQuery, serverSheetQuery);
  const sheet = phone === "sheet" && narrow;
  const contentId = useId();
  // A menu inside counts until the Escape or the press that closed it is over: that event reaches the
  // popover (or its phone sheet) too, and must not close it.
  const { report: reportMenuOpen, menuOpen } = useNestedMenuCount();
  const context: PopoverContextValue = { sheet, open, setOpen, contentId };

  return (
    <PopoverContext.Provider value={context}>
      {sheet ? (
        <Sheet open={open} onOpenChange={setOpen}>
          {children}
        </Sheet>
      ) : (
        <BasePopover.Root
          open={open}
          onOpenChange={(next, details) => {
            // A press on a toast, or focus moving into one, is not a press outside the popover. And a menu open
            // inside the popover takes the Escape, the press outside and the focus that moved into it.
            if (!next && (isToastEvent(details.event) || (menuOpen() && nestedMenuReasons.has(details.reason)))) {
              details.cancel();
              return;
            }
            // A press on another trigger keeps it open: only the trigger that focus goes back to changes.
            if (next !== open) setOpen(next);
          }}
        >
          <NestedMenuContext.Provider value={reportMenuOpen}>{children}</NestedMenuContext.Provider>
        </BasePopover.Root>
      )}
    </PopoverContext.Provider>
  );
}

/** Below `sm` with `phone="sheet"`: the trigger opens the Sheet, which gives focus back to it on close. */
function PopoverSheetTrigger({ render }: PopoverTriggerProps) {
  const { open, setOpen, contentId } = usePopoverContext("Trigger");
  const { triggerRef } = useSheetContext("Popover.Trigger");
  const props = render.props as { onClick?: (event: MouseEvent<HTMLElement>) => void };
  return cloneElement(render as ReactElement<Record<string, unknown>>, {
    "aria-haspopup": "dialog",
    "aria-expanded": open,
    "aria-controls": open ? contentId : undefined,
    onClick: (event: MouseEvent<HTMLElement>) => {
      props.onClick?.(event);
      if (event.defaultPrevented) return;
      // Safari doesn't focus a button on click, so name the opener explicitly.
      triggerRef.current = event.currentTarget;
      setOpen(!open);
    },
  });
}

function PopoverTrigger({ render }: PopoverTriggerProps) {
  const { sheet } = usePopoverContext("Trigger");
  if (sheet) return <PopoverSheetTrigger render={render} />;
  return <BasePopover.Trigger render={render} aria-haspopup="dialog" />;
}

function PopoverContent({
  title,
  description,
  "aria-label": ariaLabel,
  anchor,
  side = "bottom",
  align = "start",
  sideOffset = 8,
  size = "md",
  showClose = true,
  closeLabel = "Close",
  headerRule,
  container,
  className,
  children,
}: PopoverContentProps) {
  const { sheet, setOpen, contentId } = usePopoverContext("Content");
  const layer = useFloatingLayer();
  // State, not a ref: the portal mounts on open.
  const [body, setBody] = useState<HTMLDivElement | null>(null);
  const bodyStop = usePopoverBodyStop(body);
  const titleId = `${contentId}-title`;
  const descriptionId = `${contentId}-description`;

  if (sheet) {
    return (
      // The phone sheet's title is the dialog title (17px semibold) on the close's line; overlays inside the
      // content keep their own header.
      <OverlayPanelHeaderStyleContext.Provider value={popoverSheetHeaderStyle}>
        <Sheet.Content id={contentId} side="bottom" size="sm" title={title ?? ariaLabel} description={description} headerRule={headerRule}>
          <OverlayPanelHeaderStyleContext.Provider value={null}>{children}</OverlayPanelHeaderStyleContext.Provider>
        </Sheet.Content>
      </OverlayPanelHeaderStyleContext.Provider>
    );
  }

  const hasHeader = title != null || showClose;

  return (
    <BasePopover.Portal container={container ?? layer}>
      <BasePopover.Positioner
        anchor={anchor ?? undefined}
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={16}
        className={popoverPositionerClasses}
      >
        <BasePopover.Popup
          id={contentId}
          aria-labelledby={title != null ? titleId : undefined}
          aria-describedby={description != null ? descriptionId : undefined}
          aria-label={title == null ? ariaLabel : undefined}
          className={cn(popoverPopupClasses, popoverSizeClasses[size], className)}
        >
          <CardScopeReset>
            {hasHeader ? (
              <OverlayPanelHeader
                titleId={titleId}
                descriptionId={descriptionId}
                title={title}
                description={description}
                descriptionGap
                showClose={showClose}
                closeLabel={closeLabel}
                onClose={() => setOpen(false)}
                closeLine
                className={popoverHeaderClasses}
              />
            ) : null}
            <div
              ref={setBody}
              tabIndex={bodyStop}
              role={bodyStop === 0 ? "group" : undefined}
              aria-labelledby={bodyStop === 0 && title != null ? titleId : undefined}
              aria-label={bodyStop === 0 && title == null ? ariaLabel : undefined}
              className={cn(popoverBodyClasses, hasHeader ? popoverBodyUnderHeaderClasses : popoverBodyHeaderlessClasses)}
            >
              {children}
            </div>
          </CardScopeReset>
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

const popoverSheetHeaderStyle = { titleClassName: alertDialogTitleClasses };

/**
 * Anchored, non-modal panel of any content beside its trigger — Escape, a press outside, or the
 * close button dismisses it and focus returns to the trigger. `phone="sheet"` makes it a bottom
 * **Sheet** below `sm`.
 */
export const Popover = Object.assign(PopoverRoot, {
  Trigger: PopoverTrigger,
  Content: PopoverContent,
});
