import { PreviewCard as BasePreviewCard } from "@base-ui/react/preview-card";
import type { PreviewCardPositionerProps as BasePreviewCardPositionerProps } from "@base-ui/react/preview-card";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";
import { cn } from "../../../lib/cn";
import { useFloatingLayer } from "../../../lib/floatingLayer";
import type { PopoverAlignment, PopoverSide } from "../Popover/popoverStyles";
import {
  hoverCardBodyClasses,
  hoverCardCloseDelayMs,
  hoverCardOpenDelayMs,
  hoverCardPopupClasses,
  hoverCardPositionerClasses,
  hoverCardSizeClasses,
  hoverCardWarmDelayMs,
  hoverCardWarmWindowMs,
  type HoverCardSize,
} from "./hoverCardStyles";

export type { HoverCardSize } from "./hoverCardStyles";
export {
  hoverCardCloseDelayMs,
  hoverCardOpenDelayMs,
  hoverCardSizes,
  hoverCardWarmDelayMs,
} from "./hoverCardStyles";

/** Layout-only — width or placement constraints, not re-theming. */
export type HoverCardLayoutClassName = string;

export interface HoverCardProps {
  /** Controlled open state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * A mouse click or Enter / Space on the trigger opens the card at once — default `true`. A tap never
   * opens it: on a touch screen the trigger's own `onClick` runs (open a **Sheet** there).
   */
  openOnClick?: boolean;
  children?: ReactNode;
}

export interface HoverCardTriggerProps {
  /**
   * The element that previews — a link or a button (a table cell's **Button**). It must forward its
   * ref and DOM props; its own `onClick` still runs.
   */
  render: ReactElement;
  /** Open delay, ms — default 300, then 150 while another card is open or just closed. */
  delay?: number;
  /** Close delay after the pointer leaves the trigger and the card, ms — default 200. */
  closeDelay?: number;
}

export interface HoverCardContentProps {
  /** Names the card (a non-modal `dialog`) — "Post preview". */
  "aria-label": string;
  /** Side of the trigger — default `bottom`; flips when there's no room. */
  side?: PopoverSide;
  /** Alignment along that side — default `start`. */
  align?: PopoverAlignment;
  /** Gap from the trigger, px — default `8`. */
  sideOffset?: BasePreviewCardPositionerProps["sideOffset"];
  /** Width: `sm` 18rem (default), `md` 22rem, `lg` 28rem — never wider than the viewport less 32px. */
  size?: HoverCardSize;
  /** Portal target — default the open overlay it sits in (Dialog, Sheet, Panel), else `document.body`. */
  container?: HTMLElement | null;
  className?: HoverCardLayoutClassName;
  children?: ReactNode;
}

interface HoverCardContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  openOnClick: boolean;
  triggerId: string;
  contentId: string;
  triggerRef: RefObject<HTMLElement | null>;
  popupRef: RefObject<HTMLDivElement | null>;
}

const HoverCardContext = createContext<HoverCardContextValue | null>(null);

function useHoverCardContext(part: string): HoverCardContextValue {
  const context = useContext(HoverCardContext);
  if (context == null) throw new Error(`[WMDS HoverCard] <HoverCard.${part}> must be inside <HoverCard>.`);
  return context;
}

/*
 * Warm-up shared by every hover card on the page: while one is open, or for a moment after it closes,
 * the next trigger opens after the shorter delay — moving down a column of thumbnails.
 */
let openCards = 0;
let warmUntil = 0;
let warmTimer: ReturnType<typeof setTimeout> | undefined;
const warmListeners = new Set<() => void>();

function notifyWarm() {
  for (const listener of warmListeners) listener();
}

function markCardOpen(open: boolean) {
  openCards = Math.max(0, openCards + (open ? 1 : -1));
  if (warmTimer != null) clearTimeout(warmTimer);
  if (!open && openCards === 0) {
    warmUntil = Date.now() + hoverCardWarmWindowMs;
    warmTimer = setTimeout(notifyWarm, hoverCardWarmWindowMs);
  }
  notifyWarm();
}

function subscribeWarm(listener: () => void) {
  warmListeners.add(listener);
  return () => warmListeners.delete(listener);
}

function readWarm() {
  return openCards > 0 || Date.now() < warmUntil;
}

function serverWarm() {
  return false;
}

const tabbableSelector =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function tabbablesIn(root: ParentNode): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(tabbableSelector)].filter(
    (node) => node.tabIndex >= 0 && !node.closest("[inert]") && node.getClientRects().length > 0,
  );
}

function HoverCardRoot({ open: openProp, defaultOpen = false, onOpenChange, openOnClick = true, children }: HoverCardProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const triggerId = useId();
  const contentId = useId();
  const triggerRef = useRef<HTMLElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    markCardOpen(true);
    return () => markCardOpen(false);
  }, [open]);

  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp == null) setInner(next);
      onOpenChange?.(next);
    },
    [onOpenChange, openProp],
  );

  const context: HoverCardContextValue = { open, setOpen, openOnClick, triggerId, contentId, triggerRef, popupRef };

  return (
    <HoverCardContext.Provider value={context}>
      <BasePreviewCard.Root
        open={open}
        triggerId={triggerId}
        onOpenChange={(next, details) => {
          // Escape from inside the card puts focus back on the trigger.
          if (!next && details.reason === "escape-key" && popupRef.current?.contains(document.activeElement)) {
            triggerRef.current?.focus();
          }
          setOpen(next);
        }}
      >
        {children}
      </BasePreviewCard.Root>
    </HoverCardContext.Provider>
  );
}

function HoverCardTrigger({ render, delay, closeDelay = hoverCardCloseDelayMs }: HoverCardTriggerProps) {
  const { open, setOpen, openOnClick, triggerId, contentId, triggerRef, popupRef } = useHoverCardContext("Trigger");
  const warm = useSyncExternalStore(subscribeWarm, readWarm, serverWarm);
  const pointerType = useRef<string>("");

  return (
    <BasePreviewCard.Trigger
      render={render}
      id={triggerId}
      ref={(node: HTMLElement | null) => {
        triggerRef.current = node;
      }}
      delay={delay ?? (warm ? hoverCardWarmDelayMs : hoverCardOpenDelayMs)}
      closeDelay={closeDelay}
      aria-expanded={open}
      aria-controls={open ? contentId : undefined}
      onPointerDown={(event: PointerEvent<HTMLElement>) => {
        pointerType.current = event.pointerType;
      }}
      onClick={(event: MouseEvent<HTMLElement>) => {
        const touch = pointerType.current === "touch" || pointerType.current === "pen";
        pointerType.current = "";
        if (event.defaultPrevented || !openOnClick || touch || open) return;
        setOpen(true);
      }}
      onKeyDown={(event: KeyboardEvent<HTMLElement>) => {
        // Tab from the trigger goes into the open card, so its link is reachable from the keyboard.
        if (event.key !== "Tab" || event.shiftKey || !open || popupRef.current == null) return;
        const first = tabbablesIn(popupRef.current)[0];
        if (first == null) return;
        event.preventDefault();
        first.focus();
      }}
    />
  );
}

function HoverCardContent({
  "aria-label": ariaLabel,
  side = "bottom",
  align = "start",
  sideOffset = 8,
  size = "sm",
  container,
  className,
  children,
}: HoverCardContentProps) {
  const { setOpen, contentId, triggerRef, popupRef } = useHoverCardContext("Content");
  const layer = useFloatingLayer();

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const popup = popupRef.current;
    const trigger = triggerRef.current;
    if (event.key !== "Tab" || popup == null || trigger == null) return;
    const inside = tabbablesIn(popup);
    const first = inside[0];
    const last = inside[inside.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      // Back to the trigger, card still open.
      event.preventDefault();
      trigger.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      // On past the card: the stop after the trigger in the page, and the card closes.
      const page = tabbablesIn(document).filter((node) => !popup.contains(node));
      const next = page[page.indexOf(trigger) + 1];
      if (next == null) return;
      event.preventDefault();
      setOpen(false);
      next.focus();
    }
  }

  function onBlur(event: FocusEvent<HTMLDivElement>) {
    const to = event.relatedTarget as Node | null;
    if (to == null || popupRef.current?.contains(to) || triggerRef.current?.contains(to)) return;
    setOpen(false);
  }

  return (
    <BasePreviewCard.Portal container={container ?? layer}>
      <BasePreviewCard.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={16}
        className={hoverCardPositionerClasses}
      >
        <BasePreviewCard.Popup
          ref={popupRef}
          id={contentId}
          role="dialog"
          aria-label={ariaLabel}
          className={cn(hoverCardPopupClasses, hoverCardSizeClasses[size], className)}
          onKeyDown={onKeyDown}
          onBlur={onBlur}
        >
          <div className={hoverCardBodyClasses}>{children}</div>
        </BasePreviewCard.Popup>
      </BasePreviewCard.Positioner>
    </BasePreviewCard.Portal>
  );
}

/**
 * A preview of what a link or a cell points to — a picture, a caption, a link — beside its trigger.
 * Opens after a short delay on mouse hover and on keyboard focus, and at once on a click or Enter;
 * stays open while the pointer is over it; Escape, leaving, or a press outside closes it. Never opens
 * from a tap — on a touch screen the trigger's own `onClick` opens a **Sheet** instead. Non-modal:
 * Tab from the trigger enters the card, Tab past its last link moves on.
 */
export const HoverCard = Object.assign(HoverCardRoot, {
  Trigger: HoverCardTrigger,
  Content: HoverCardContent,
});
