import {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  CircleAlert,
  CircleCheck,
  CircleX,
  Info,
  TriangleAlert,
  X,
} from "lucide-react";
import {
  AnimatePresence,
  MotionConfigContext,
  motion,
  useIsPresent,
  useReducedMotion,
  type HTMLMotionProps,
  type TargetAndTransition,
} from "motion/react";
import { Badge, type BadgeVariant } from "../../atoms/Badge/Badge";
import { Button } from "../../atoms/Button/Button";
import { ButtonIcon } from "../../atoms/Button/ButtonIcon";
import { ButtonSpinner } from "../../atoms/Button/ButtonSpinner";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { iconButtonCoarseTapAreaClasses } from "../../atoms/IconButton/iconButtonStyles";
import { cn } from "../../../lib/cn";
import { tabbablesIn } from "../../../lib/dialogOverlay";
import { motionTransitionProp, readMotionEase } from "../../../lib/motion";
import { resolveReducedMotion } from "../../../lib/reducedMotion";
import { toastLayerAttribute } from "../../../lib/toastLayer";
import { ToastAnnouncer } from "./ToastAnnouncer";
import {
  clearToastFocusRequest,
  getServerToastSnapshot,
  getToastFocusRequest,
  getToastRecord,
  getToastSnapshot,
  holdToast,
  subscribeToToasts,
  toast,
  type ToastId,
  type ToastRecord,
  type ToastTone,
} from "./toastStore";
import {
  toastActionsClasses,
  toastAnchoredItemClasses,
  toastAnchoredViewportClasses,
  toastBelowActionClasses,
  toastBelowDismissClasses,
  toastBelowGridClasses,
  toastBelowRowClasses,
  toastBelowWordsClasses,
  toastCardDismissClasses,
  toastContentClasses,
  toastContentTitleOnlyClasses,
  toastCornerCardClasses,
  toastDescriptionClasses,
  toastEnterSeconds,
  toastFadeSeconds,
  toastFlowListClasses,
  toastItemClasses,
  toastItemContentRowClasses,
  toastModalLayerClasses,
  toastPageLayerClasses,
  toastPillActionClasses,
  toastPillButtonsClasses,
  toastPillButtonsUnderClasses,
  toastPillDescriptionClasses,
  toastPillGlyphClasses,
  toastPillItemClasses,
  toastPillJustifyClasses,
  toastPillRowClasses,
  toastPillLongTextClasses,
  toastPillTextClasses,
  toastPillWordsClasses,
  toastSpinnerTitleOnlyClasses,
  toastStatusPlaceClasses,
  toastListClasses,
  toastListItemClasses,
  toastListWaitingClasses,
  toastTitleClasses,
  toastViewportPositionClasses,
  type ToastLayout,
  type ToastPosition,
  type ToastShape,
} from "./toastStyles";
import { useToastListFit } from "./useToastListFit";
import { toastSurface, useToastPlace, type ToastPlaceStatus } from "./useToastPlace";

export interface ToasterProps
  extends Pick<HTMLAttributes<HTMLElement>, "aria-label"> {
  /** Edge of the window. With `above`, only for a toast that does not wait (`wait: false`). */
  position?: ToastPosition;
  /**
   * Show the toast above this element: centred, 12px over it, at least 16px from each side of the screen, and
   * next after it in the Tab order. An element inside an open **Popover**, **Sheet** or **Dialog** stands for
   * that panel. Change it while a toast is up and the toast fades out and in at the new place. `null`: there
   * is no place now — the message is read out at once and its toast waits, with its full time, until there is
   * (the same when the element has under 72px free above it, or is behind a modal). Keep the element in state
   * (`ref={setBar}`). One toast shows at a time, the newest.
   */
  above?: HTMLElement | null;
  /** `card` (default), or `pill`: as wide as its words, 48px high, fully round. A toast's own `shape` wins. */
  shape?: ToastShape;
  /**
   * At an edge of the window. `stack` (default): the newest lies over the older ones, whose words are hidden
   * until it goes. `list`: every message in full, one above the other. The newest is furthest from the edge
   * (on top at the bottom of the window, under the others at the top), so one that is there never moves for
   * it. A message with no room, or over `maxVisible`, is read out at once and waits; its
   * time runs on, so a timed one may close unseen, and one with `duration: null` keeps waiting.
   */
  layout?: ToastLayout;
  /** Maximum simultaneously rendered notifications. Default `5`, or `3` in a list. */
  maxVisible?: number;
  /** Layout-only: z-index or page inset adjustments. */
  className?: string;
}

const toastTonePresentation: Record<
  Exclude<ToastTone, "neutral" | "loading">,
  { badge: BadgeVariant; icon: ReactElement }
> = {
  success: { badge: "success", icon: <CircleCheck /> },
  info: { badge: "info", icon: <Info /> },
  warning: { badge: "warning", icon: <TriangleAlert /> },
  error: { badge: "destructive", icon: <CircleX /> },
};

function toastInitialState(
  position: ToastPosition,
  shouldReduceMotion: boolean,
): TargetAndTransition {
  if (shouldReduceMotion) return { opacity: 1 };
  if (position.endsWith("left")) return { opacity: 0, x: -16, scale: 0.96 };
  if (position.endsWith("right")) return { opacity: 0, x: 16, scale: 0.96 };
  return {
    opacity: 0,
    y: position.startsWith("top") ? -12 : 12,
    scale: 0.96,
  };
}

function toastExitState(
  position: ToastPosition,
  shouldReduceMotion: boolean,
): TargetAndTransition {
  if (shouldReduceMotion) return { opacity: 0 };
  if (position.endsWith("left")) return { opacity: 0, x: -8, scale: 0.98 };
  if (position.endsWith("right")) return { opacity: 0, x: 8, scale: 0.98 };
  return {
    opacity: 0,
    y: position.startsWith("top") ? -8 : 8,
    scale: 0.98,
  };
}

/**
 * The toast over an element: in from 8px below at 96%, out as a fade. Reduced motion only fades. The
 * entrance names where it starts, as it runs again at each new place.
 */
function anchoredMotion(ready: boolean, reduce: boolean): Pick<HTMLMotionProps<"li">, "initial" | "animate" | "exit"> {
  const fade = { duration: toastFadeSeconds, ease: readMotionEase() };
  const enter = { duration: toastEnterSeconds, ease: readMotionEase() };
  // `y` and `scale` are named here too: Motion would animate a missing one back on its own default.
  const gone = { ...(reduce ? { opacity: 0 } : { opacity: 0, y: 0, scale: 1 }), transition: fade };
  return {
    initial: { opacity: 0 },
    animate: ready
      ? { ...(reduce ? { opacity: [0, 1] } : { opacity: [0, 1], y: [8, 0], scale: [0.96, 1] }), transition: enter }
      : gone,
    exit: gone,
  };
}

function deckMotion(position: ToastPosition, index: number, reduce: boolean): HTMLMotionProps<"li"> {
  const stackDepth = Math.min(index, 4);
  const stackY = (position.startsWith("top") ? 1 : -1) * stackDepth * 12;
  const stackScale = 1 - stackDepth * 0.04;
  return {
    initial: toastInitialState(position, reduce),
    animate: { opacity: 1, x: 0, y: stackY, scale: stackScale },
    exit: toastExitState(position, reduce),
    transition: motionTransitionProp("medium"),
  };
}

/** In a list: in from the side and out like the deck, at full size. Reduced motion only fades. */
function listMotion(position: ToastPosition, ready: boolean, reduce: boolean): HTMLMotionProps<"li"> {
  const hidden = reduce ? { opacity: 0 } : toastInitialState(position, false);
  return {
    initial: hidden,
    animate: ready ? (reduce ? { opacity: 1 } : { opacity: 1, x: 0, y: 0, scale: 1 }) : hidden,
    exit: toastExitState(position, reduce),
    transition: motionTransitionProp("medium"),
  };
}

function useReduceMotion(): boolean {
  const prefers = useReducedMotion();
  // The system setting as it is now, too: Motion keeps what it read first.
  const now = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
  return resolveReducedMotion(prefers === true || now, useContext(MotionConfigContext).reducedMotion);
}

/** New words in a toast that stays: they fade in where the old ones were. Nothing on the first ones. */
function FadeIn({ first, className, children }: { first: boolean; className?: string; children: ReactNode }) {
  return (
    <motion.span
      className={className}
      initial={first ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: toastFadeSeconds, ease: "linear" }}
    >
      {children}
    </motion.span>
  );
}

interface ToastPartsProps {
  record: ToastRecord;
  onAction: () => void;
  onDismiss: () => void;
}

function PillContent({ record, onAction, onDismiss }: ToastPartsProps) {
  const [firstRevision] = useState(record.revision);
  const first = record.revision === firstRevision;
  const { tone, action, dismissible } = record;
  const glyph =
    tone === "neutral" ? null : tone === "loading" ? (
      <ButtonSpinner size="sm" />
    ) : (
      <ButtonIcon size="sm">{tone === "error" ? <CircleAlert /> : toastTonePresentation[tone].icon}</ButtonIcon>
    );

  // Under the words (very large text), the buttons keep the room the words keep at the start, not the 5px edge.
  const buttonsRef = useRef<HTMLSpanElement>(null);
  const [buttonsUnder, setButtonsUnder] = useState(false);
  const hasButtons = action != null || dismissible;
  useLayoutEffect(() => {
    const buttons = buttonsRef.current;
    const row = buttons?.parentElement;
    if (buttons == null || row == null || typeof ResizeObserver === "undefined") return undefined;
    const measure = () => {
      const words = buttons.previousElementSibling;
      if (words == null) return;
      // Measured without the room, so the pill goes back to one line as soon as it fits again.
      buttons.style.paddingInlineEnd = "0px";
      const under = buttons.getBoundingClientRect().top >= words.getBoundingClientRect().bottom - 0.5;
      buttons.style.paddingInlineEnd = "";
      setButtonsUnder(under);
    };
    measure();
    // Next frame: the room changes the buttons' width, so measuring inside the observer could loop.
    let frame = 0;
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(later);
    observer.observe(row);
    void document.fonts?.ready.then(later);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [hasButtons]);

  return (
    <>
      <FadeIn
        key={record.revision}
        first={first}
        className={toastPillWordsClasses(glyph != null, action != null || dismissible)}
      >
        {glyph != null && tone !== "neutral" ? (
          <span className={toastPillGlyphClasses[tone]}>{glyph}</span>
        ) : null}
        <span
          className={cn(
            toastPillTextClasses,
            typeof record.title === "string" && record.title.length > 12 ? toastPillLongTextClasses : "min-w-0",
          )}
        >
          <span className={toastTitleClasses}>{record.title}</span>
          {record.description != null ? (
            <span className={toastPillDescriptionClasses}>{record.description}</span>
          ) : null}
        </span>
      </FadeIn>
      {/* The buttons stay the same elements while the words change, so focus stays on them. */}
      {action != null || dismissible ? (
        <span
          key="buttons"
          ref={buttonsRef}
          className={cn(toastPillButtonsClasses, buttonsUnder && toastPillButtonsUnderClasses(glyph != null))}
          data-under={buttonsUnder || undefined}
        >
          {action != null ? (
            <FadeIn first={first} className="inline-flex shrink-0">
              <Button size="sm" role="secondary" className={toastPillActionClasses} onClick={onAction}>
                {action.label}
              </Button>
            </FadeIn>
          ) : null}
          {dismissible ? (
            <FadeIn first={first} className="inline-flex shrink-0">
              <IconButton
                size="sm"
                role="ghost"
                tone="muted"
                icon={<X />}
                aria-label="Dismiss notification"
                className={iconButtonCoarseTapAreaClasses}
                onClick={onDismiss}
              />
            </FadeIn>
          ) : null}
        </span>
      ) : null}
    </>
  );
}

/** A card with its action under the words. Without an action there is nothing to put there. */
function actionBelow(record: ToastRecord): boolean {
  return record.actionPlacement === "below" && record.action != null;
}

function CardContent({ record, onAction, onDismiss }: ToastPartsProps) {
  const presentation =
    record.tone === "neutral" || record.tone === "loading" ? null : toastTonePresentation[record.tone];
  const titleOnly = record.description == null;
  const statusClasses = toastStatusPlaceClasses(
    titleOnly,
    actionBelow(record) ? "below" : record.action != null || record.dismissible ? "buttons" : "plain",
  );
  const status =
    presentation != null ? (
      <Badge
        iconOnly
        icon={presentation.icon}
        variant={presentation.badge}
        className={statusClasses}
      />
    ) : record.tone === "loading" ? (
      <span className={cn(statusClasses, toastPillGlyphClasses.loading, titleOnly && toastSpinnerTitleOnlyClasses)}>
        <ButtonSpinner size="sm" />
      </span>
    ) : null;

  if (actionBelow(record)) {
    const hasStatus = status != null;
    return (
      <div className={toastBelowGridClasses(hasStatus)}>
        {status}
        <div className={toastBelowWordsClasses(hasStatus)}>
          <p className={toastTitleClasses}>{record.title}</p>
          {record.description != null ? (
            <p className={toastDescriptionClasses}>{record.description}</p>
          ) : null}
        </div>
        {record.dismissible ? (
          <IconButton
            size="xs"
            role="ghost"
            icon={<X />}
            aria-label="Dismiss notification"
            className={toastBelowDismissClasses}
            onClick={onDismiss}
          />
        ) : null}
        <Button
          size="sm"
          role="secondary"
          className={toastBelowActionClasses(hasStatus)}
          data-toast-action=""
          onClick={onAction}
        >
          {record.action?.label}
        </Button>
      </div>
    );
  }

  return (
    <>
      {status}
      <div className={cn(toastContentClasses, titleOnly && toastContentTitleOnlyClasses)}>
        <p className={toastTitleClasses}>{record.title}</p>
        {record.description != null ? (
          <p className={toastDescriptionClasses}>{record.description}</p>
        ) : null}
      </div>
      <div className={toastActionsClasses}>
        {record.action != null ? (
          <Button size="xs" role="ghost" onClick={onAction}>
            {record.action.label}
          </Button>
        ) : null}
        {record.dismissible ? (
          <IconButton
            size="xs"
            role="ghost"
            icon={<X />}
            aria-label="Dismiss notification"
            className={toastCardDismissClasses}
            onClick={onDismiss}
          />
        ) : null}
      </div>
    </>
  );
}

function ToastItem({
  record,
  position,
  shape: toasterShape,
  index,
  maxVisible,
  ready,
  list = false,
  maxHeight,
  separateAnnouncer,
  onRestoreFocus,
}: {
  record: ToastRecord;
  /** `null`: above an element. */
  position: ToastPosition | null;
  shape: ToastShape;
  index: number;
  maxVisible: number;
  /** It has its place and shows: above an element, or in a list with room. Always `true` in the deck. */
  ready: boolean;
  /** One of a list, where every toast that shows is in front. */
  list?: boolean;
  /** In a list: the height of the window less its margins. */
  maxHeight?: number;
  /** The message is read out by **ToastAnnouncer**, so the item is no live region itself. */
  separateAnnouncer: boolean;
  onRestoreFocus: (record: ToastRecord) => void;
}) {
  const shape = record.shape ?? toasterShape;
  const reduce = useReduceMotion();
  const isPresent = useIsPresent();
  const itemRef = useRef<HTMLLIElement>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const inFront = list || index === 0;
  const front = inFront && ready && isPresent;
  const focusRequest = useSyncExternalStore(subscribeToToasts, getToastFocusRequest, () => null);

  // The time stops under the pointer and while focus is inside, and starts again in full after.
  const stopped = front && (hovered || focused);
  useEffect(() => (stopped ? holdToast(record.id) : undefined), [record.id, stopped]);

  // React misses the leave when the button under the pointer went away ("Try again" → "Saved"), and the toast
  // would stay for good: the next element the pointer reaches ends the hover too.
  useEffect(() => {
    if (!hovered) return undefined;
    const handleOver = (event: PointerEvent) => {
      if (event.target instanceof Node && itemRef.current?.contains(event.target)) return;
      setHovered(false);
    };
    document.addEventListener("pointerover", handleOver, true);
    return () => document.removeEventListener("pointerover", handleOver, true);
  }, [hovered]);

  // A button that goes away with a new message takes its blur event with it; a moved toast leaves the pointer.
  useLayoutEffect(() => {
    setFocused(itemRef.current?.contains(document.activeElement) ?? false);
    if (!front) setHovered(false);
  }, [front, record.revision]);

  useEffect(() => {
    if (!front || focusRequest !== record.id) return;
    clearToastFocusRequest();
    // The action, else the dismiss button. An action under the words comes after the dismiss button.
    const item = itemRef.current;
    (item?.querySelector<HTMLElement>("[data-toast-action]") ?? item?.querySelector("button"))?.focus({
      preventScroll: true,
    });
  }, [focusRequest, front, record.id, record.revision]);

  const close = () => {
    toast.dismiss(record.id);
    onRestoreFocus(record);
  };

  const runAction = () => {
    const { action } = record;
    if (action == null) return;
    action.onClick(record.id);
    // The action may have put a new message in this toast ("Try again" → "Saving…"): that one stays.
    if (action.dismiss !== false && getToastRecord(record.id)?.action === action) toast.dismiss(record.id);
    if (getToastRecord(record.id)?.action !== action) onRestoreFocus(record);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || event.nativeEvent.isComposing) return;
    // Only the toast: the panel or sheet it sits above stays open.
    event.preventDefault();
    event.stopPropagation();
    if (record.dismissible) close();
  };

  const transformOrigin =
    position == null
      ? "bottom center"
      : `${position.startsWith("top") ? "top" : "bottom"} ${
          position.endsWith("left") ? "left" : position.endsWith("right") ? "right" : "center"
        }`;
  const content = { record, onAction: runAction, onDismiss: close };

  return (
    <motion.li
      ref={itemRef}
      // Above an element the toast goes where its element is, without a slide.
      // In a list it slides only to close a gap, and not with reduced motion.
      layout={
        list ? (ready && !reduce ? "position" : undefined) : position == null ? undefined : shape === "pill" ? "position" : true
      }
      // Older toasts sit behind the newest one: hidden from screen readers and out of the tab order.
      aria-hidden={!inFront || undefined}
      inert={front ? undefined : true}
      data-toast-id={record.id}
      data-waiting={list && !ready ? "" : undefined}
      data-leaving={isPresent ? undefined : ""}
      className={cn(
        shape === "pill" ? cn(toastPillItemClasses, toastPillJustifyClasses(position)) : toastItemClasses,
        position == null ? toastAnchoredItemClasses[shape] : shape === "card" && toastCornerCardClasses,
        list && toastListItemClasses,
        list && !ready && toastListWaitingClasses,
      )}
      {...(position == null
        ? anchoredMotion(ready, reduce)
        : list
          ? listMotion(position, ready, reduce)
          : deckMotion(position, index, reduce))}
      style={
        {
          transformOrigin,
          zIndex: maxVisible - index,
          pointerEvents: front ? "auto" : "none",
          maxHeight,
        } as CSSProperties
      }
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      onKeyDown={handleKeyDown}
    >
      <motion.div
        // The live role sits inside the `li` (a list item can't take `status` or `alert`).
        role={
          index === 0 && !separateAnnouncer
            ? record.tone === "error"
              ? "alert"
              : "status"
            : undefined
        }
        aria-atomic={index === 0 && !separateAnnouncer ? true : undefined}
        className={
          shape === "pill"
            ? toastPillRowClasses
            : actionBelow(record)
              ? toastBelowRowClasses
              : toastItemContentRowClasses
        }
        animate={{ opacity: inFront ? 1 : 0 }}
        transition={motionTransitionProp("fast")}
      >
        {shape === "pill" ? <PillContent {...content} /> : <CardContent {...content} />}
      </motion.div>
    </motion.li>
  );
}

function canTakeFocus(element: HTMLElement | null | undefined): element is HTMLElement {
  return element != null && element.isConnected && element !== document.body && element.closest("[inert]") == null;
}

/**
 * Remembers where focus was before the toast took it, and gives it back when the toast closes with focus
 * inside, or on a press of one of its buttons. Focus that has moved on elsewhere is left alone.
 */
function useToastFocusReturn(records: ToastRecord[], above: HTMLElement | null | undefined) {
  const region = useRef<HTMLElement | null>(null);
  const origin = useRef<HTMLElement | null>(null);
  const inside = useRef<ToastRecord | null>(null);
  /** The toast that had focus when it went out of sight, while nothing else has taken it. */
  const away = useRef<ToastRecord | null>(null);

  const restore = useCallback(
    (record: ToastRecord, stays = false) => {
      const from = origin.current;
      inside.current = null;
      const giveBack = () => {
        const active = document.activeElement;
        if (active != null && active !== document.body && region.current?.contains(active) !== true) return;
        const panel = above != null ? toastSurface(above) : null;
        const target = [
          record.returnFocus?.(),
          from,
          // In a modal, focus must not fall out to the page.
          panel?.getAttribute("aria-modal") === "true" ? tabbablesIn(panel)[0] : null,
        ].find(canTakeFocus);
        target?.focus({ preventScroll: true });
      };
      // The toast stays but its button went: at once, before a popover around it takes the lost focus.
      if (stays) giveBack();
      // It closed: after the app's own update, as the action may have brought the control back.
      else requestAnimationFrame(giveBack);
    },
    [above],
  );

  // The app closed the toast, or its new message has no such button, with focus inside.
  useLayoutEffect(() => {
    const record = inside.current;
    if (record == null) return;
    const open = records.some((item) => item.id === record.id);
    // It left this place for another one: focus goes with it.
    if (!open && getToastRecord(record.id) != null) {
      inside.current = null;
      toast.focus(record.id);
      return;
    }
    if (!open || region.current?.contains(document.activeElement) !== true) restore(record, open);
    // An update may have given it another `returnFocus`.
    else inside.current = getToastRecord(record.id) ?? record;
  }, [records, restore]);

  /**
   * The toast went out of sight with focus inside (no room now, or it is moving). With no place to show, focus
   * goes where it would on close; when there is no such control, it goes back in once the toast shows again.
   */
  const followPlace = useCallback((status: ToastPlaceStatus, shownId: ToastId | null) => {
    const active = document.activeElement;
    const free = active == null || active === document.body || region.current?.contains(active) === true;
    if (shownId != null) {
      if (away.current?.id === shownId && free) toast.focus(shownId);
      away.current = null;
      return;
    }
    if (inside.current != null) {
      away.current = inside.current;
      inside.current = null;
    }
    const record = away.current;
    if (record == null || status !== "held") return;
    // Where focus was counts only when it is a control, not the page a closed dialog gave it to.
    const from = origin.current != null && origin.current.tabIndex >= 0 ? origin.current : null;
    const target = free ? [record.returnFocus?.(), from].find(canTakeFocus) : null;
    if (target == null) return;
    away.current = null;
    target.focus({ preventScroll: true });
  }, []);

  const regionProps = {
    onPointerDownCapture: () => {
      const active = document.activeElement;
      if (region.current?.contains(active)) return;
      origin.current = active instanceof HTMLElement && active !== document.body ? active : null;
    },
    // Safari doesn't focus a button on a press, so the toast would not know that focus was in it. A button
    // opens no keyboard, and `preventScroll` keeps the page where it is on a touch screen.
    onClickCapture: (event: MouseEvent<HTMLElement>) => {
      const button = event.target instanceof Element ? event.target.closest("button") : null;
      if (button == null || button.contains(document.activeElement)) return;
      const from = origin.current;
      button.focus({ preventScroll: true });
      // Where focus was before the press, not the page the press gave it to.
      origin.current = from;
    },
    onFocusCapture: (event: FocusEvent<HTMLElement>) => {
      // In a list it may be an older one.
      const id = event.target.closest<HTMLElement>("[data-toast-id]")?.dataset.toastId;
      inside.current = records.find((record) => record.id === id) ?? records.at(-1) ?? null;
      const from = event.relatedTarget;
      if (from instanceof HTMLElement && !event.currentTarget.contains(from)) origin.current = from;
    },
    onBlurCapture: (event: FocusEvent<HTMLElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget)) inside.current = null;
    },
  };
  const regionRef = useCallback((element: HTMLElement | null) => {
    region.current = element;
  }, []);
  return { regionRef, regionProps, restore, followPlace };
}

function subscribeToNothing(): () => void {
  return () => undefined;
}

/**
 * `false` on the server and in the hydration render, `true` after. The portal waits for it, so the
 * server's empty markup and the first browser render match.
 */
function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
}

interface ToastListProps {
  records: ToastRecord[];
  shape: ToastShape;
  ariaLabel: string;
  className?: string;
}

/** At an edge of the window, in `document.body`: a layered deck, or a list. */
function CornerDeck({
  records,
  position,
  shape,
  layout,
  maxVisible: maxVisibleProp,
  ariaLabel,
  className,
  overModal = false,
  onEmpty,
}: ToastListProps & {
  position: ToastPosition;
  layout: ToastLayout;
  maxVisible?: number;
  /**
   * The deck of a Toaster with `above`: over an open dialog, and read out by that Toaster's own
   * **ToastAnnouncer**. It comes and goes, so its first toast comes in with the usual motion too.
   */
  overModal?: boolean;
  /** The last toast has left. */
  onEmpty?: () => void;
}) {
  const { regionRef, regionProps, restore } = useToastFocusReturn(records, undefined);
  const list = layout === "list";
  const maxVisible = Math.max(1, maxVisibleProp ?? (list ? 3 : 5));
  // In a list the ones that are there keep their place and a new one waits; the deck covers the oldest.
  const visible = list ? records.slice(0, maxVisible) : records.slice(-maxVisible);
  // From the top of the window down, which is also the Tab order.
  const ordered = list && position.startsWith("top") ? visible : [...visible].reverse();
  const { regionRef: fitRef, shown, maxHeight } = useToastListFit({ enabled: list, records, candidates: visible });
  const setRegion = useCallback(
    (element: HTMLElement | null) => {
      regionRef(element);
      fitRef(element);
    },
    [fitRef, regionRef],
  );

  // A labelled `section` is a region landmark, so the portal's content sits inside one (axe "region").
  return createPortal(
    <section
      ref={setRegion}
      aria-label={ariaLabel}
      className={cn(
        toastViewportPositionClasses[position],
        overModal ? toastModalLayerClasses : toastPageLayerClasses,
        className,
      )}
      data-position={position}
      {...{ [toastLayerAttribute]: "" }}
      {...regionProps}
    >
      <ol className={list ? toastFlowListClasses : toastListClasses}>
        <AnimatePresence initial={overModal} onExitComplete={onEmpty}>
          {ordered.map((record, index) => (
            <ToastItem
              key={record.id}
              record={record}
              position={position}
              shape={shape}
              index={index}
              maxVisible={maxVisible}
              ready={!list || shown.includes(record.id)}
              list={list}
              maxHeight={list ? maxHeight : undefined}
              separateAnnouncer={list || overModal || record.announcement != null}
              onRestoreFocus={restore}
            />
          ))}
        </AnimatePresence>
      </ol>
    </section>,
    document.body,
  );
}

function CornerToaster(
  props: ToastListProps & { position: ToastPosition; layout: ToastLayout; maxVisible?: number },
) {
  // A list reads every message out apart from the toast: once, also one that waits for room.
  const list = props.layout === "list";
  const announced = list ? props.records : props.records.filter((record) => record.announcement != null);
  return (
    <>
      <CornerDeck {...props} />
      {list || announced.length > 0 ? <ToastAnnouncer records={announced} /> : null}
    </>
  );
}

/**
 * Above an element: one toast, in the page (or the open panel) right after that element. While there is no
 * place, the toasts that don't wait go to the edge of the window; they come back when the place is free.
 */
function AnchoredToaster({
  records: allRecords,
  above,
  shape,
  ariaLabel,
  className,
  position,
  layout,
  maxVisible,
}: ToastListProps & {
  above: HTMLElement | null;
  position: ToastPosition;
  layout: ToastLayout;
  maxVisible?: number;
}) {
  const [cornerIds, setCornerIds] = useState<ToastId[]>([]);
  const inCorner = (record: ToastRecord) => record.wait === false && cornerIds.includes(record.id);
  const cornerRecords = allRecords.filter(inCorner);
  const records = allRecords.filter((record) => !inCorner(record));
  // Mounted only while it has toasts: a dialog makes what is already on the page inert, not what comes after.
  const [cornerMounted, setCornerMounted] = useState(false);
  if (cornerRecords.length > 0 && !cornerMounted) setCornerMounted(true);
  const { regionRef: focusRef, regionProps, restore, followPlace } = useToastFocusReturn(records, above);
  // The host stays in the page until the last toast has faded out.
  const [mounted, setMounted] = useState(false);
  if (records.length > 0 && !mounted) setMounted(true);
  const front = records.at(-1);
  const { host, regionRef: placeRef, status, freed } = useToastPlace({
    above,
    active: allRecords.length > 0 || mounted,
    message: front?.revision ?? 0,
  });
  // A toast that comes back from the edge has faded out there first.
  const ready = status === "shown" && !(cornerMounted && cornerRecords.length === 0);

  const shownId = ready && front != null ? front.id : null;
  useLayoutEffect(() => followPlace(status, shownId), [followPlace, status, shownId]);

  const [seenFreed, setSeenFreed] = useState(freed);
  const nextCornerIds = allRecords
    .filter((record) => inCorner(record) || (record.wait === false && status === "held"))
    .map((record) => record.id);
  if (freed !== seenFreed) {
    setSeenFreed(freed);
    setCornerIds([]);
  } else if (nextCornerIds.join() !== cornerIds.join()) setCornerIds(nextCornerIds);

  // A toast nobody can see keeps its full time: one that waits for a place, or behind a newer one. One that
  // doesn't wait has been seen, and goes on with the time it has left.
  useEffect(() => {
    const releases = records
      .filter((record) => !ready || record !== records.at(-1))
      .map((record) => holdToast(record.id, { keepTime: record.wait === false }));
    return () => releases.forEach((release) => release());
  }, [ready, records]);

  // Focus asked for a toast that has no place now is dropped: it must not jump there later.
  useEffect(() => {
    if (status === "held") clearToastFocusRequest();
  }, [status, records]);

  const setRegion = useCallback(
    (element: HTMLElement | null) => {
      focusRef(element);
      placeRef(element);
    },
    [focusRef, placeRef],
  );

  return (
    <>
      {createPortal(
        <section
          ref={setRegion}
          aria-label={ariaLabel}
          className={cn(toastAnchoredViewportClasses, className)}
          data-place={status}
          {...{ [toastLayerAttribute]: "" }}
          {...regionProps}
        >
          <ol className={toastListClasses}>
            <AnimatePresence
              onExitComplete={() => {
                if (records.length === 0) setMounted(false);
              }}
            >
              {front != null ? (
                <ToastItem
                  key={front.id}
                  record={front}
                  position={null}
                  shape={shape}
                  index={0}
                  maxVisible={1}
                  ready={ready}
                  separateAnnouncer
                  onRestoreFocus={restore}
                />
              ) : null}
            </AnimatePresence>
          </ol>
        </section>,
        host,
      )}
      {cornerMounted ? (
        <CornerDeck
          records={cornerRecords}
          position={position}
          shape={shape}
          layout={layout}
          maxVisible={maxVisible}
          ariaLabel={ariaLabel}
          className={className}
          overModal
          onEmpty={() => {
            if (cornerRecords.length === 0) setCornerMounted(false);
          }}
        />
      ) : null}
      <ToastAnnouncer records={allRecords} />
    </>
  );
}

export function Toaster({
  position = "bottom-right",
  above,
  shape = "card",
  layout = "stack",
  maxVisible,
  "aria-label": ariaLabel = "Notifications",
  className,
}: ToasterProps) {
  const records = useSyncExternalStore(
    subscribeToToasts,
    getToastSnapshot,
    getServerToastSnapshot,
  );
  const hydrated = useHydrated();

  // The server renders nothing; so does the hydration render. The portal mounts right after.
  if (!hydrated) return null;

  const shared = { records, shape, ariaLabel, className, position, layout, maxVisible };
  return above === undefined ? (
    <CornerToaster {...shared} />
  ) : (
    <AnchoredToaster {...shared} above={above} />
  );
}

/** Notification viewport. `Toaster` is the familiar alias. */
export function Toast(props: ToasterProps) {
  return <Toaster {...props} />;
}

export { toast };
export type {
  ToastAction,
  ToastId,
  ToastOptions,
  ToastRecord,
  ToastTone,
} from "./toastStore";
export {
  toastPositions,
  type ToastActionPlacement,
  type ToastLayout,
  type ToastPosition,
  type ToastShape,
} from "./toastStyles";
