import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type TouchEvent,
  type WheelEvent,
} from "react";
import {
  MotionConfigContext,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { Badge } from "../../atoms/Badge/Badge";
import { cn } from "../../../lib/cn";
import { resolveReducedMotion } from "../../../lib/reducedMotion";
import { motionTransitionProp } from "../../../lib/motion";
import {
  carouselActiveIndex,
  carouselClamp,
  carouselDragThreshold,
  carouselLayoutScale,
  carouselMaxScroll,
  carouselNearestSnap,
  carouselOverflows,
  carouselOverscrollOffset,
  carouselPagedRest,
  carouselProgress,
  carouselProgressAtPointer,
  carouselSnapPoints,
  carouselStep,
  carouselThumbShare,
} from "./carouselMath";
import {
  carouselControlsClasses,
  carouselCounterInFooterClasses,
  carouselFooterClasses,
  carouselFooterMainClasses,
  carouselNavClasses,
  carouselNavGlyphClasses,
  carouselDriftControlOnFocusClasses,
  carouselCounterClasses,
  carouselCursorClasses,
  carouselCursorLayerClasses,
  carouselProgressInControlsClasses,
  carouselDefaultItemWidth,
  carouselExtentClasses,
  carouselFrameClasses,
  carouselItemClasses,
  carouselOverlayArrowClasses,
  carouselOverlayCountClasses,
  carouselOverlayExtentClasses,
  carouselOverlayFrameClasses,
  carouselOverlayItemClasses,
  carouselOverlayRootClasses,
  carouselOverlayTrackClasses,
  carouselOverlayViewportClasses,
  carouselProgressClasses,
  carouselProgressPlacementClasses,
  carouselProgressThumbClasses,
  carouselProgressTrackClasses,
  carouselRootClasses,
  carouselTrackClasses,
  carouselViewportClasses,
  carouselViewportFadeClasses,
  carouselViewportSnapClasses,
  type CarouselBreakpoint,
  type CarouselItemWidth,
  type CarouselProgressPlacement,
} from "./carouselStyles";

export {
  carouselBreakpoints,
  carouselDefaultItemWidth,
  carouselProgressPlacements,
  type CarouselBreakpoint,
  type CarouselItemWidth,
  type CarouselProgressPlacement,
} from "./carouselStyles";

/** Layout-only — width, margin, or grid placement. */
export type CarouselLayoutClassName = string;

export interface CarouselLabels {
  /** Names each item by its place. Default: "2 of 4". */
  item: (position: number, count: number) => string;
  /** The visible counter under the row. Default: "1 of 6". */
  counter: (position: number, count: number) => string;
  /** The `controls` button that steps back. Default: "Previous", or "Previous slide" with `controls="overlay"`. */
  previous: string;
  /** The `controls` button that steps on. Default: "Next", or "Next slide" with `controls="overlay"`. */
  next: string;
  /**
   * `controls="overlay"`: what a screen reader hears once the row comes to rest on a slide, apart from the visible
   * count. Default: "Slide 2 of 5". Return other words for a slide that needs them ("Slide 4 of 5, picture not
   * available"); when they change while that slide is showing, the new words are said.
   */
  announcement?: (position: number, count: number) => string;
}

/** The row is a labelled region (a labelled group with `controls="overlay"`): name it, or point at the heading that does. */
type CarouselName =
  | { "aria-label": string; "aria-labelledby"?: never }
  | { "aria-labelledby": string; "aria-label"?: never };

interface CarouselSharedProps {
  /** Fires with the 0-based index and the item count when the item the row rests on changes. */
  onIndexChange?: (index: number, count: number) => void;
  /** Controlled: the row moves to this item (0-based) when it changes. */
  activeIndex?: number;
  labels?: Partial<CarouselLabels>;
  /** **Carousel.Item** children, one per item. */
  children?: ReactNode;
  className?: CarouselLayoutClassName;
}

interface CarouselRowProps extends CarouselSharedProps {
  /**
   * Item width as a percentage of the row — one number, or one per breakpoint
   * (`{ base, sm, md, lg }`; a breakpoint left out keeps the one below it). Keep it under 100 so
   * the next item shows. Default: `{ base: 80, sm: 55, lg: 40 }`.
   */
  itemWidth?: CarouselItemWidth;
  /** Rest on an item's leading edge when a drag, a scrub, or a scroll settles. Default: `true`. */
  snap?: boolean;
  /** Let the row run to the page edges; items still start on the grid. Default: `false`. */
  bleed?: boolean;
  /** Fade items where the row clips them. Default: `true`. */
  fade?: boolean;
  /**
   * The scrubber under the row: a shorter track at the `center` (default) or the `start`, the
   * `full` row width, or `none`. It hides itself while every item fits.
   */
  progress?: CarouselProgressPlacement;
  /** Show "1 of 6" under the row, announced politely as it changes. Hidden while every item fits. Default: `false`. */
  counter?: boolean;
  /**
   * Previous and Next buttons (**IconButton**, 44px targets) at the end of the row under the items, beside
   * the counter and the scrubber. Each steps one item; Previous is `aria-disabled` at the start and Next at
   * the end (focus stays on it). Hidden, keeping their space, while every item fits. With `loop` they never
   * stop. Default: `false`. `"overlay"` puts them on the picture instead: one slide at a time, with the count
   * (**Pattern — slides on a picture**).
   */
  controls?: boolean;
  /**
   * Drift the row slowly on its own, back and forth between its ends (`true`, about 24px a second, or
   * `{ speed }` in px a second). It holds while a pointer is over the row, while anything in it has focus,
   * during a drag or a scrub, while the row is off screen or the tab hidden, and never runs under reduced
   * motion. A Pause button sits beside the scrubber (WCAG 2.2.2: moving content can be stopped).
   * `pause: "on-focus"` keeps that button out of sight until it has keyboard focus (like a skip link), for a
   * quiet strip such as a logo marquee; it is still the first stop when tabbing in, so the motion can be stopped.
   */
  autoplay?: boolean | { speed?: number; pause?: "visible" | "on-focus" };
  /**
   * Repeat the items seamlessly: a copy follows the last one, and the row wraps back to the start as it passes
   * one full set, so it never ends. With `autoplay` it drifts one way only. The scrubber and counter are
   * hidden (a loop has no end to measure against). Needs enough items to fill the row at least once.
   */
  loop?: boolean;
  /**
   * A badge that follows a mouse pointer over the row, e.g. a hand icon, to say "drag me". Decorative and
   * hidden from assistive tech; only on devices with a fine pointer that can hover.
   */
  cursor?: ReactNode;
}

/**
 * `controls="overlay"`: one slide at full width with Previous, Next and the count ("2 of 5") on it. The layout is
 * fixed, so the row's own options can't be passed with it; it never loops or moves on its own.
 */
interface CarouselOverlayProps extends CarouselSharedProps {
  controls: "overlay";
  loop?: false;
  autoplay?: false;
  itemWidth?: never;
  snap?: never;
  bleed?: never;
  fade?: never;
  progress?: never;
  counter?: never;
  cursor?: never;
}

export type CarouselProps = (CarouselRowProps | CarouselOverlayProps) & CarouselName;

export interface CarouselItemProps {
  /** Anything — an image tile, a card, a quote. */
  children?: ReactNode;
  className?: CarouselLayoutClassName;
}

interface CarouselItemContextValue {
  label: string;
  /** A `loop` copy: hidden from assistive tech and out of the tab order; the originals carry the content. */
  clone?: boolean;
  /** `controls="overlay"`: the item fills the box. */
  overlay?: boolean;
}

const CarouselItemContext = createContext<CarouselItemContextValue | null>(null);

const defaultLabels: Required<CarouselLabels> = {
  item: (position, count) => `${position} of ${count}`,
  counter: (position, count) => `${position} of ${count}`,
  previous: "Previous",
  next: "Next",
  announcement: (position, count) => `Slide ${position} of ${count}`,
};

/** `controls="overlay"`: how long the row rests, in ms, before its slide is said. Longer than the pause between quick presses. */
const announceDelay = 400;

interface CarouselMetrics {
  /** The row's width when it was measured, in px. */
  view: number;
  /** How far the row can scroll, in px. */
  max: number;
  /** Where the row rests — each item's leading edge. */
  points: number[];
  /** Each item's leading edge, in px from the row's start. */
  offsets: number[];
  /** `1` left to right, `-1` right to left. */
  direction: 1 | -1;
  /** `loop`: the width of one set of items, where the copy starts. `0` without `loop`. */
  loopWidth: number;
  /** The item elements, in order, without `loop` copies. */
  items: HTMLElement[];
}

interface CarouselDragState {
  pointerId: number;
  startX: number;
  startPosition: number;
  /** Screen px per layout px under the row (a scaled ancestor), so the row follows the pointer. */
  scale: number;
  /** Past the threshold — the pointer is moving the row. */
  active: boolean;
  /** The press caught the row mid-glide. */
  interrupted: boolean;
  /** `controls="overlay"`: the slide the drag began on. */
  origin: number;
}

interface CarouselScrubState {
  pointerId: number;
  startX: number;
  startProgress: number;
  /** How far the filled part can travel, in px. */
  travel: number;
}

/** How long the row is still, in ms, before the item it rests on counts as changed. */
const restingDelay = 120;

/** Extra px either side of the filled part that still count as a press on it. */
const thumbHitSlop = 10;

/** Screen px per layout px for `element`: below 1 while an ancestor scales it down (a dialog scaling in). */
function layoutScale(element: HTMLElement): number {
  return carouselLayoutScale(element.getBoundingClientRect().width, element.offsetWidth);
}

/** A pointer that has already gone cannot be captured; the drag carries on without it. */
function capturePointer(element: Element, pointerId: number) {
  try {
    element.setPointerCapture(pointerId);
  } catch {
    // Nothing to do.
  }
}

function resolveItemWidths(width: CarouselItemWidth): Record<CarouselBreakpoint, number> {
  if (typeof width === "number") return { base: width, sm: width, md: width, lg: width };
  const base = width.base ?? carouselDefaultItemWidth.base;
  const sm = width.sm ?? base;
  const md = width.md ?? sm;
  const lg = width.lg ?? md;
  return { base, sm, md, lg };
}

/** Without scroll-driven animations the edge fade is static; these hold an edge clear while nothing is clipped there. */
function setEdgeFade(viewport: HTMLElement, property: "--scroll-fade-s" | "--scroll-fade-e", clipped: boolean) {
  if (clipped) viewport.style.removeProperty(property);
  else viewport.style.setProperty(property, "0px");
}

/**
 * A horizontal row of items the visitor drags, scrolls, or steps through with the keyboard, with
 * a progress scrubber under it. The row is a native scroller, so touch, trackpad, and
 * shift-wheel scrolling come from the browser; the pointer drag, the glide, and the scrubber are
 * built on it.
 */
function CarouselRoot({
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  itemWidth = carouselDefaultItemWidth,
  snap: snapProp = true,
  bleed: bleedProp = false,
  fade = true,
  progress = "center",
  counter = false,
  controls = false,
  onIndexChange,
  activeIndex,
  labels,
  autoplay: autoplayProp = false,
  loop: loopProp = false,
  cursor,
  children,
  className,
}: CarouselProps) {
  /** One slide at a time with the controls on it. The types rule out the row's options; plain JavaScript gets the same. */
  const overlay = controls === "overlay";
  const snap = overlay || snapProp;
  const bleed = !overlay && bleedProp;
  const autoplay = overlay ? false : autoplayProp;
  const loop = !overlay && loopProp;
  // The reader's OS setting wins, with or without a MotionConfig around the row; `reducedMotion="always"` also reduces.
  const { reducedMotion: reducedMotionConfig } = useContext(MotionConfigContext);
  const reduce = resolveReducedMotion(useReducedMotion(), reducedMotionConfig);
  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressTrackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const metrics = useRef<CarouselMetrics>({ view: 0, max: 0, points: [0], offsets: [], direction: 1, loopWidth: 0, items: [] });
  const animation = useRef<ReturnType<typeof animate> | null>(null);
  /** Where an animated move is heading — a second key press steps on from there. */
  const target = useRef<number | null>(null);
  const drag = useRef<CarouselDragState | null>(null);
  const scrub = useRef<CarouselScrubState | null>(null);
  const suppressClick = useRef(false);
  /** `null` until the row is measured — the server and the first paint. */
  const [overflowing, setOverflowing] = useState<boolean | null>(null);
  /** Where the row is against its ends, for the `controls` buttons. */
  const [ends, setEnds] = useState({ start: true, end: false });
  /** `controls="overlay"`: the slide that fills most of the box, live — it changes as the next one passes halfway. */
  const [shownIndex, setShownIndex] = useState(0);
  /** `controls="overlay"`: the row is still, on a slide, with no finger or button holding it. */
  const [atRest, setAtRest] = useState(false);
  /** `controls="overlay"`: the live region's text. */
  const [spoken, setSpoken] = useState("");
  /** The slide and words last said, or the ones on screen when nothing needed saying. */
  const said = useRef<{ index: number; text: string } | null>(null);
  /** The reader has pointed at, touched or focused the carousel. */
  const engaged = useRef(false);
  const touching = useRef(false);
  /** The slide a finger last set off from. */
  const swipeOrigin = useRef(0);
  /** `controls="overlay"`: the slide element showing, held in place when slides are added or removed. */
  const shownItem = useRef<{ element: HTMLElement; index: number } | null>(null);
  const settledPosition = useRef(0);
  /** The item the row rests on — it follows the scroll once the row has been still for a moment. */
  const [restingIndex, setRestingIndex] = useState(0);
  const settleTimer = useRef<number | undefined>(undefined);
  const lastReported = useRef(0);
  const lastApplied = useRef<number | undefined>(undefined);
  const itemCount = useRef(0);
  const onIndexChangeRef = useRef(onIndexChange);
  const moveToRef = useRef<(position: number, animated?: boolean) => void>(() => {});
  const holdShownRef = useRef<() => void>(() => {});
  const driftSpeed = autoplay === false ? 0 : typeof autoplay === "object" ? (autoplay.speed ?? defaultDriftSpeed) : defaultDriftSpeed;
  const [driftPaused, setDriftPaused] = useState(false);
  /** The Pause button shows only while focused (`autoplay.pause: "on-focus"`). */
  const pauseOnFocus = typeof autoplay === "object" && autoplay.pause === "on-focus";
  /** Reasons the drift holds: a hover, focus inside the row, or the row off screen. */
  const hold = useRef({ hover: false, focus: false, offscreen: false });
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorLayerRef = useRef<HTMLDivElement>(null);
  /** Last position and time, for `--carousel-velocity`. */
  const pace = useRef({ position: 0, time: 0, reset: undefined as number | undefined });
  /** The raw pace, and a Motion spring that smooths it so items lean without jitter. */
  const velocity = useMotionValue(0);
  const smoothVelocity = useSpring(velocity, { stiffness: 170, damping: 26, mass: 1 });
  useMotionValueEvent(smoothVelocity, "change", (value) => {
    rootRef.current?.style.setProperty("--carousel-velocity", (Math.abs(value) < 0.001 ? 0 : value).toFixed(3));
  });

  /** The position being driven, in px from the row's start. Past either end while the row is overscrolled. */
  const drive = useMotionValue(0);
  const overshoot = useMotionValue(0);
  const trackX = useTransform(overshoot, (value) => -metrics.current.direction * carouselOverscrollOffset(value));

  const readPosition = useCallback(() => Math.abs(viewportRef.current?.scrollLeft ?? 0), []);

  /**
   * `controls="overlay"`: whether the stored places are the box's own as it is now. A new width makes the browser move
   * the row, and that scroll comes before the row is measured again. A box with no height for a moment (its height is a
   * transition) has nothing to scroll, so the browser puts the row at its start. Neither is a move to another slide.
   */
  const placesHold = useCallback(() => {
    const viewport = viewportRef.current;
    return viewport != null && viewport.clientHeight > 0 && viewport.clientWidth === metrics.current.view;
  }, []);

  const syncProgress = useCallback(() => {
    const root = rootRef.current;
    const viewport = viewportRef.current;
    if (!root || !viewport) return;
    const { max } = metrics.current;
    const position = Math.abs(viewport.scrollLeft);
    root.style.setProperty("--carousel-progress", String(carouselProgress(position, max)));
    setEdgeFade(viewport, "--scroll-fade-s", position > 1);
    setEdgeFade(viewport, "--scroll-fade-e", position < max - 1);
    const atStart = position <= 1;
    const atEnd = position >= max - 1;
    setEnds((previous) => (previous.start === atStart && previous.end === atEnd ? previous : { start: atStart, end: atEnd }));
    // Against old places the position reads as another slide. `measure` puts the shown one back.
    if (overlay && placesHold()) {
      const index = carouselActiveIndex(metrics.current.offsets, position, max);
      const element = metrics.current.items[index];
      shownItem.current = element ? { element, index } : null;
      setShownIndex(index);
      if (Math.abs(position - settledPosition.current) > 1) setAtRest(false);
    }
    window.clearTimeout(settleTimer.current);
    const settleOn = () => {
      const now = Math.abs(viewport.scrollLeft);
      if (overlay && !placesHold()) {
        settleTimer.current = window.setTimeout(settleOn, restingDelay);
        return;
      }
      if (overlay) {
        // A finger that stops partway is not a rest, nor is a pause in a glide: look again shortly.
        const held = touching.current || drag.current?.active === true || animation.current != null;
        const onSlide = Math.abs(carouselNearestSnap(metrics.current.points, now) - now) <= 2;
        const still = Math.abs(now - settledPosition.current) <= 0.5;
        settledPosition.current = now;
        if (held || (!onSlide && !still)) {
          settleTimer.current = window.setTimeout(settleOn, restingDelay);
          return;
        }
        setAtRest(true);
      }
      const index = carouselActiveIndex(metrics.current.offsets, now, metrics.current.max);
      setRestingIndex(index);
      if (index === lastReported.current) return;
      lastReported.current = index;
      onIndexChangeRef.current?.(index, itemCount.current);
    };
    settleTimer.current = window.setTimeout(settleOn, restingDelay);
  }, [overlay, placesHold]);

  const writePosition = useCallback(
    (position: number) => {
      const viewport = viewportRef.current;
      if (!viewport) return;
      viewport.scrollLeft = metrics.current.direction * position;
      syncProgress();
    },
    [syncProgress],
  );

  useMotionValueEvent(drive, "change", (value) => {
    const position = carouselClamp(value, 0, metrics.current.max);
    writePosition(position);
    overshoot.set(reduce ? 0 : value - position);
  });

  /** Scroll snapping is off while the pointer or an animation moves the row, or it would fight each step. */
  function setMoving(moving: boolean) {
    const viewport = viewportRef.current;
    if (!viewport) return;
    if (moving) viewport.dataset.moving = "";
    else delete viewport.dataset.moving;
  }

  function stop() {
    animation.current?.stop();
    animation.current = null;
    target.current = null;
  }

  function finish() {
    animation.current = null;
    target.current = null;
    setMoving(false);
  }

  /** The visitor's own scroll takes over from a glide. */
  function takeOver() {
    if (animation.current == null) return;
    stop();
    drive.jump(readPosition());
    setMoving(false);
  }

  /**
   * `controls="overlay"`: from the moment a finger lands, the row can rest only on the slide it was on or a neighbour.
   * `scroll-snap-stop` alone lets a hard flick through now and then. `null` lifts it.
   */
  function limitSwipe(origin: number | null) {
    metrics.current.items.forEach((item, index) => {
      if (origin != null && Math.abs(index - origin) > 1) item.dataset.outOfReach = "";
      else delete item.dataset.outOfReach;
    });
  }

  function moveTo(position: number, animated = true) {
    if (overlay) limitSwipe(null);
    const to = carouselClamp(position, 0, metrics.current.max);
    stop();
    drive.jump(readPosition());
    if (reduce || !animated) {
      setMoving(false);
      drive.jump(to);
      return;
    }
    target.current = to;
    setMoving(true);
    animation.current = animate(drive, to, { ...motionTransitionProp(overlay ? "fast-max" : "medium"), onComplete: finish });
  }

  /**
   * `controls="overlay"`: after a resize, or when slides come and go, the box keeps the slide it was showing (or the
   * one that took its place) instead of the pixels it was at.
   */
  function holdShown() {
    const shown = shownItem.current;
    if (!shown || touching.current || drag.current?.active) return;
    const { items, points } = metrics.current;
    const heading = target.current;
    const found = items.indexOf(shown.element);
    // Mid-slide with the same slides at the same places: let it finish.
    if (heading != null && found === shown.index && points.some((point) => Math.abs(point - heading) <= 1)) return;
    const index = found >= 0 ? found : Math.min(shown.index, items.length - 1);
    const to = points[index] ?? 0;
    if (heading == null && Math.abs(to - readPosition()) <= 1) return;
    stop();
    limitSwipe(null);
    setMoving(false);
    drive.jump(to);
    writePosition(to);
  }

  // Before the first measure below, which reads `holdShownRef`.
  useLayoutEffect(() => {
    holdShownRef.current = holdShown;
  });

  useEffect(() => {
    onIndexChangeRef.current = onIndexChange;
    moveToRef.current = moveTo;
  });

  /** `controls="overlay"`, let go: on to the next slide, back to the one before, or back to where the drag began. */
  function settleOnSlide(origin: number, velocity: number) {
    moveTo(carouselPagedRest(metrics.current.points, origin, drive.get(), velocity));
  }

  /** Let go: glide on with the pointer's momentum and come to rest — on an item's edge when `snap` is on. */
  function settle(velocity: number) {
    const { max, points } = metrics.current;
    const rest = (position: number) => carouselNearestSnap(points, carouselClamp(position, 0, max));
    stop();
    if (reduce) {
      moveTo(snap ? rest(drive.get()) : drive.get(), false);
      return;
    }
    const from = drive.get();
    const resting = snap ? rest(from) : carouselClamp(from, 0, max);
    if (velocity === 0 && resting === from) {
      finish();
      return;
    }
    setMoving(true);
    // Inertia reads only where it starts, but Motion skips an animation whose keyframes are all
    // the same — so the second keyframe just has to differ.
    animation.current = animate(drive, resting === from ? from + Math.sign(velocity) : resting, {
      type: "inertia",
      velocity,
      min: 0,
      max,
      modifyTarget: snap ? rest : undefined,
      onComplete: finish,
    });
  }

  const measure = useCallback(() => {
    const root = rootRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    // Mid-overscroll the row is shifted and would measure wrong; the next resize measures it.
    if (!root || !viewport || !track || overshoot.get() !== 0) return;
    // Nor can a box with no height be measured, and the browser moves its row: the old places no longer hold. It is
    // measured when it has a height again.
    if (overlay && viewport.clientHeight === 0) {
      metrics.current.view = 0;
      return;
    }

    if (bleed) {
      const rect = root.getBoundingClientRect();
      const left = Math.max(0, Math.floor(rect.left));
      const right = Math.max(0, Math.floor(document.documentElement.clientWidth - rect.right));
      root.style.setProperty("--carousel-bleed-left", `${left}px`);
      root.style.setProperty("--carousel-bleed-right", `${right}px`);
    } else {
      root.style.removeProperty("--carousel-bleed-left");
      root.style.removeProperty("--carousel-bleed-right");
    }

    const direction = getComputedStyle(viewport).direction === "rtl" ? -1 : 1;
    const view = viewport.clientWidth;
    const content = viewport.scrollWidth;
    const max = carouselMaxScroll(view, content);
    const items = Array.from(track.querySelectorAll<HTMLElement>(":scope > [data-carousel-item]:not([data-carousel-clone])"));
    const firstClone = track.querySelector<HTMLElement>(":scope > [data-carousel-clone]");
    // Rects are in screen pixels and include an ancestor's transform (a dialog scaling in); scroll
    // positions are layout pixels. Divide by the scale so the snap points match `scrollLeft`.
    const scale = layoutScale(viewport);
    const first = items[0]?.getBoundingClientRect();
    const offsets =
      first == null
        ? []
        : items.map((item) => {
            const rect = item.getBoundingClientRect();
            return (direction === 1 ? rect.left - first.left : first.right - rect.right) / scale;
          });
    const loopWidth =
      firstClone == null || first == null
        ? 0
        : (direction === 1
            ? firstClone.getBoundingClientRect().left - first.left
            : first.right - firstClone.getBoundingClientRect().right) / scale;
    metrics.current = { view, max, direction, points: carouselSnapPoints(offsets, max), offsets, loopWidth, items };
    if (overlay) holdShownRef.current();

    const progressTrack = progressTrackRef.current;
    if (progressTrack) {
      root.style.setProperty("--carousel-thumb", String(carouselThumbShare(view, content, progressTrack.clientWidth)));
    }
    syncProgress();
    const next = carouselOverflows(view, content);
    setOverflowing((previous) => (previous === next ? previous : next));
  }, [bleed, overlay, overshoot, syncProgress]);

  // Measure before the first paint after hydration, then whenever the row, its items (an image
  // that loads), or the page changes size.
  useLayoutEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    if (typeof ResizeObserver === "undefined") {
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(measure);
    for (const element of [rootRef.current, viewportRef.current, trackRef.current, progressTrackRef.current]) {
      if (element) observer.observe(element);
    }
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure, progress]);

  useEffect(
    () => () => {
      animation.current?.stop();
      window.clearTimeout(settleTimer.current);
    },
    [],
  );

  // Drift: a slow back-and-forth while nothing holds it. Snapping is off while it runs, or it would pull
  // each step back to an item's edge.
  const drifting = driftSpeed > 0 && !reduce && !driftPaused && overflowing === true;
  useEffect(() => {
    const root = rootRef.current;
    const viewport = viewportRef.current;
    if (!drifting || !root || !viewport) return undefined;
    let frame = 0;
    let last = performance.now();
    let heading = 1;
    let position = readPosition();
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            hold.current.offscreen = !(entry?.isIntersecting ?? true);
          });
    observer?.observe(root);
    setMoving(true);
    const tick = (now: number) => {
      const seconds = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { hover, focus, offscreen } = hold.current;
      const held = hover || focus || offscreen || document.hidden || drag.current != null || scrub.current != null || animation.current != null;
      if (held) {
        position = readPosition();
      } else {
        const { max } = metrics.current;
        // The visitor scrolled the row since the last frame: carry on from where they left it.
        if (Math.abs(readPosition() - position) > 2) position = readPosition();
        position += heading * driftSpeed * seconds;
        const { loopWidth } = metrics.current;
        if (loop && loopWidth > 0) {
          if (position >= loopWidth) position -= loopWidth;
        } else if (position >= max) {
          position = max;
          heading = -1;
        } else if (position <= 0) {
          position = 0;
          heading = 1;
        }
        setMoving(true);
        writePosition(position);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      setMoving(false);
    };
    // setMoving reads only refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drifting, driftSpeed, loop, readPosition, writePosition]);

  /**
   * `--carousel-velocity` on the root: how fast and which way the row is moving, -1 to 1 (1 is about 1.5px a
   * millisecond toward the end), smoothed by a Motion spring. Items can lean or skew with it straight from the
   * variable (no CSS transition needed); it eases back to 0 when the row stops. Always 0 under reduced motion.
   */
  function trackVelocity() {
    const root = rootRef.current;
    if (!root || reduce) return;
    const now = performance.now();
    const position = readPosition();
    const state = pace.current;
    const elapsed = now - state.time;
    // A wrap jumps a whole set: not movement.
    if (elapsed > 0 && elapsed < 200 && Math.abs(position - state.position) < 400) {
      velocity.set(carouselClamp((position - state.position) / elapsed / 1.5, -1, 1));
    }
    state.position = position;
    state.time = now;
    window.clearTimeout(state.reset);
    state.reset = window.setTimeout(() => velocity.set(0), 120);
  }

  /** `loop`: past one full set, step back by a set, invisibly (the copy looks the same). Not mid-drag or mid-glide. */
  function handleScroll() {
    trackVelocity();
    const { loopWidth } = metrics.current;
    if (loop && loopWidth > 0 && drag.current == null && scrub.current == null && animation.current == null) {
      const position = readPosition();
      if (position >= loopWidth) {
        writePosition(position - loopWidth);
        return;
      }
    }
    syncProgress();
  }

  function handleRootPointerEnter(event: PointerEvent<HTMLDivElement>) {
    engaged.current = true;
    if (event.pointerType === "mouse") hold.current.hover = true;
  }

  function handleRootPointerLeave() {
    hold.current.hover = false;
    const badge = cursorRef.current;
    if (badge) delete badge.dataset.shown;
  }

  function handleRootFocus() {
    engaged.current = true;
    hold.current.focus = true;
  }

  function handleRootBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) hold.current.focus = false;
  }

  /** The follow badge: placed at the pointer, over the row only, for a mouse on a device that can hover. */
  function handleCursorMove(event: PointerEvent<HTMLDivElement>) {
    const badge = cursorRef.current;
    const layer = cursorLayerRef.current;
    if (!badge || !layer) return;
    if (event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const rect = layer.getBoundingClientRect();
    const scale = layoutScale(layer);
    badge.style.transform = `translate3d(${(event.clientX - rect.left) / scale}px, ${(event.clientY - rect.top) / scale}px, 0) translate(-50%, -50%)`;
    badge.dataset.shown = "";
    if (drag.current?.active) badge.dataset.dragging = "";
    else delete badge.dataset.dragging;
  }

  function handleCursorLeave() {
    const badge = cursorRef.current;
    if (badge) delete badge.dataset.shown;
  }

  // Controlled: move to the item when `activeIndex` changes, once the row is measured.
  useEffect(() => {
    if (activeIndex == null || overflowing == null || activeIndex === lastApplied.current) return;
    // The box may have a new width that no observer has told of yet, as a dialog that just went to two columns.
    if (overlay && !placesHold()) measure();
    const { offsets, max } = metrics.current;
    if (offsets.length === 0) return;
    const first = lastApplied.current === undefined;
    lastApplied.current = activeIndex;
    // The slide a page opens on is not a change, so it is not said.
    if (first) said.current = null;
    const offset = offsets[carouselClamp(Math.round(activeIndex), 0, offsets.length - 1)];
    moveToRef.current(snap ? carouselNearestSnap(metrics.current.points, offset) : carouselClamp(offset, 0, max), !first);
  }, [activeIndex, overflowing, snap, overlay, measure, placesHold]);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    // Touch and pen scroll the row natively; the pointer drag is for a mouse.
    if (event.pointerType !== "mouse" || event.button !== 0 || metrics.current.max <= 0) return;
    const interrupted = animation.current != null;
    stop();
    drive.jump(readPosition());
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startPosition: readPosition(),
      scale: layoutScale(event.currentTarget),
      active: false,
      interrupted,
      origin: carouselNearestSnap(metrics.current.points, readPosition()),
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state || state.pointerId !== event.pointerId) return;
    if (event.buttons === 0) {
      handlePointerEnd(event);
      return;
    }
    if (!state.active) {
      if (Math.abs(event.clientX - state.startX) < carouselDragThreshold) return;
      state.active = true;
      state.startX = event.clientX;
      // Capture only once it is a drag: capturing on press would take the click from a link inside an item.
      capturePointer(event.currentTarget, event.pointerId);
      event.currentTarget.dataset.dragging = "";
      // The press may have started a text selection inside an item; a drag isn't a selection.
      window.getSelection()?.removeAllRanges();
      setMoving(true);
    }
    const to = state.startPosition - (metrics.current.direction * (event.clientX - state.startX)) / state.scale;
    if (overlay) {
      // One slide at most, and a stop at either end: the row never follows the pointer past the neighbours.
      const { points } = metrics.current;
      drive.set(carouselClamp(to, carouselStep(points, state.origin, -1), carouselStep(points, state.origin, 1)));
      return;
    }
    drive.set(to);
  }

  function handlePointerEnd(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state || state.pointerId !== event.pointerId) return;
    drag.current = null;
    if (!state.active) {
      if (state.interrupted) {
        if (overlay) moveTo(state.origin);
        else settle(0);
      }
      return;
    }
    const viewport = event.currentTarget;
    if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
    delete viewport.dataset.dragging;
    // The click that follows a drag must not follow a link inside an item.
    suppressClick.current = true;
    window.setTimeout(() => {
      suppressClick.current = false;
    }, 0);
    const velocity = event.type === "pointercancel" ? 0 : drive.getVelocity();
    if (overlay) settleOnSlide(state.origin, velocity);
    else settle(velocity);
  }

  function handleTouchStart() {
    engaged.current = true;
    touching.current = true;
    takeOver();
    const { offsets, points, max } = metrics.current;
    const position = readPosition();
    let origin = carouselActiveIndex(offsets, position, max);
    const before = points[swipeOrigin.current];
    if (before != null && Math.abs(points[origin] - position) > 2) {
      // Caught on its way: a second quick swipe goes on from the slide the first was heading for.
      origin = carouselClamp(swipeOrigin.current + Math.sign(position - before), 0, points.length - 1);
    }
    swipeOrigin.current = origin;
    limitSwipe(origin);
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    touching.current = event.touches.length > 0;
  }

  /** `controls="overlay"`: a wheel that scrolls the page must not stop a slide on its way. */
  function handleOverlayWheel(event: WheelEvent<HTMLDivElement>) {
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) takeOver();
  }

  /** `controls="overlay"`: Left and Right from either arrow button (or the row, after a click on the picture). */
  function handleOverlayKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const from = event.target as HTMLElement;
    if (from !== viewportRef.current && !from.hasAttribute("data-carousel-previous") && !from.hasAttribute("data-carousel-next")) return;
    event.preventDefault();
    step((event.key === "ArrowRight" ? 1 : -1) * metrics.current.direction === 1 ? 1 : -1);
  }

  /** Safari doesn't focus a button on click; the arrow keys and a screen reader's place need the pressed one focused. */
  function handleOverlayPress(event: MouseEvent<HTMLButtonElement>, by: 1 | -1) {
    event.currentTarget.focus({ preventScroll: true });
    step(by);
  }

  function handleClickCapture(event: MouseEvent<HTMLDivElement>) {
    if (!suppressClick.current) return;
    suppressClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    // Keys belong to the row itself — not to a link or a field inside an item.
    if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;
    const { max, points, direction } = metrics.current;
    const from = target.current ?? readPosition();
    let to: number;
    switch (event.key) {
      case "ArrowRight":
        to = carouselStep(points, from, direction);
        break;
      case "ArrowLeft":
        to = carouselStep(points, from, direction === 1 ? -1 : 1);
        break;
      case "Home":
        to = 0;
        break;
      case "End":
        to = max;
        break;
      default:
        return;
    }
    event.preventDefault();
    moveTo(to);
  }

  /** `controls`: one item back (`-1`) or on (`1`), in reading order. A `loop` wraps back past the start. */
  function step(by: 1 | -1) {
    const { points, loopWidth } = metrics.current;
    let from = target.current ?? readPosition();
    if (by === -1 && loop && loopWidth > 0 && from <= 1) {
      // Past the start of a loop: jump to the copy of the first item (it looks the same), then step back.
      stop();
      writePosition(loopWidth);
      drive.jump(loopWidth);
      from = loopWidth;
    }
    moveTo(carouselStep(points, from, by));
  }

  function handleProgressPointerDown(event: PointerEvent<HTMLDivElement>) {
    const progressTrack = progressTrackRef.current;
    const thumb = thumbRef.current;
    const { max, points, direction } = metrics.current;
    if (!progressTrack || !thumb || max <= 0 || event.button !== 0) return;
    event.preventDefault();
    const trackRect = progressTrack.getBoundingClientRect();
    const thumbRect = thumb.getBoundingClientRect();

    if (event.clientX >= thumbRect.left - thumbHitSlop && event.clientX <= thumbRect.right + thumbHitSlop) {
      stop();
      drive.jump(readPosition());
      setMoving(true);
      capturePointer(event.currentTarget, event.pointerId);
      event.currentTarget.dataset.scrubbing = "";
      scrub.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startProgress: carouselProgress(readPosition(), max),
        travel: trackRect.width - thumbRect.width,
      };
      return;
    }

    // A press on the track moves the row there: the filled part centers on the pointer.
    const pointer = direction === 1 ? event.clientX - trackRect.left : trackRect.right - event.clientX;
    const to = carouselProgressAtPointer(pointer, trackRect.width, thumbRect.width) * max;
    moveTo(snap ? carouselNearestSnap(points, to) : to);
  }

  function handleProgressPointerMove(event: PointerEvent<HTMLDivElement>) {
    const state = scrub.current;
    if (!state || state.pointerId !== event.pointerId || state.travel <= 0) return;
    const { max, direction } = metrics.current;
    const delta = (direction * (event.clientX - state.startX)) / state.travel;
    drive.set(carouselClamp(state.startProgress + delta, 0, 1) * max);
  }

  function handleProgressPointerEnd(event: PointerEvent<HTMLDivElement>) {
    const state = scrub.current;
    if (!state || state.pointerId !== event.pointerId) return;
    scrub.current = null;
    const element = event.currentTarget;
    if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId);
    delete element.dataset.scrubbing;
    if (snap) moveTo(carouselNearestSnap(metrics.current.points, readPosition()));
    else setMoving(false);
  }

  const widths = resolveItemWidths(itemWidth ?? carouselDefaultItemWidth);
  const rootStyle = {
    "--carousel-item": String(widths.base),
    "--carousel-item-sm": String(widths.sm),
    "--carousel-item-md": String(widths.md),
    "--carousel-item-lg": String(widths.lg),
  } as CSSProperties;

  const itemLabel = labels?.item ?? defaultLabels.item;
  const items = Children.toArray(children);
  itemCount.current = items.length;
  const itemKeys = items.map((child, index) => (isValidElement(child) && child.key != null ? child.key : index)).join("\n");
  // Swapping one slide for another changes no width, so no observer sees it.
  useLayoutEffect(() => {
    if (overlay) measure();
  }, [overlay, itemKeys, measure]);

  const lastIndex = Math.max(items.length - 1, 0);
  const announcedIndex = Math.min(restingIndex, lastIndex);
  const announcement = overlay ? (labels?.announcement ?? defaultLabels.announcement)(announcedIndex + 1, items.length) : "";
  // Said once, when the row has come to rest: a new slide, or new words for the slide showing (its picture failed).
  useEffect(() => {
    if (!overlay || !atRest) return undefined;
    const last = said.current;
    if (last?.index === announcedIndex && last.text === announcement) return undefined;
    if (last == null || (last.index === announcedIndex && !engaged.current)) {
      said.current = { index: announcedIndex, text: announcement };
      return undefined;
    }
    const timer = window.setTimeout(() => {
      said.current = { index: announcedIndex, text: announcement };
      setSpoken(announcement);
    }, announceDelay);
    return () => window.clearTimeout(timer);
  }, [overlay, atRest, announcedIndex, announcement]);
  const counterLabel = (labels?.counter ?? defaultLabels.counter)(
    Math.min(restingIndex, Math.max(items.length - 1, 0)) + 1,
    items.length,
  );
  const overflowState = overflowing == null ? undefined : String(overflowing);
  /** The Pause / Play button: only while the row could drift (motion allowed, something to scroll). */
  const showDriftControl = driftSpeed > 0 && !reduce && overflowing === true;
  /** A loop has no end, so no scrubber and no counter. */
  const progressShown: CarouselProgressPlacement = loop ? "none" : progress;
  const counterShown = counter && !loop;

  if (overlay) {
    /** One slide has nowhere to go: no arrows, no count. */
    const several = items.length > 1;
    return (
      <div
        ref={rootRef}
        role="group"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        className={cn(carouselOverlayRootClasses, className)}
        data-carousel=""
        data-carousel-overlay=""
        onPointerEnter={handleRootPointerEnter}
        onPointerLeave={handleRootPointerLeave}
        onFocus={handleRootFocus}
        onBlur={handleRootBlur}
        onKeyDown={handleOverlayKeyDown}
      >
        <div className={carouselOverlayFrameClasses}>
          {several ? (
            <>
              <span className={carouselOverlayArrowClasses.previous}>
                <IconButton
                  size="sm"
                  emphasis="surface"
                  aria-label={labels?.previous ?? "Previous slide"}
                  title=""
                  icon={<ChevronLeft strokeWidth={2} className={carouselNavGlyphClasses} />}
                  disabled={ends.start}
                  onClick={(event) => handleOverlayPress(event, -1)}
                  data-carousel-previous=""
                />
              </span>
              <span className={carouselOverlayArrowClasses.next}>
                <IconButton
                  size="sm"
                  emphasis="surface"
                  aria-label={labels?.next ?? "Next slide"}
                  title=""
                  icon={<ChevronRight strokeWidth={2} className={carouselNavGlyphClasses} />}
                  disabled={ends.end}
                  onClick={(event) => handleOverlayPress(event, 1)}
                  data-carousel-next=""
                />
              </span>
            </>
          ) : null}
          <div
            ref={viewportRef}
            // Out of the tab order on purpose: browsers make a scroller with nothing focusable in it a tab stop, and
            // the two arrows already do everything it would.
            tabIndex={-1}
            data-carousel-viewport=""
            data-overflowing={overflowState}
            className={carouselOverlayViewportClasses}
            onScroll={handleScroll}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onClickCapture={handleClickCapture}
            onDragStart={(event) => event.preventDefault()}
            onWheel={handleOverlayWheel}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
          >
            <div className={carouselOverlayExtentClasses}>
              <div ref={trackRef} className={carouselOverlayTrackClasses}>
                {items.map((child, index) => (
                  <CarouselItemSlot
                    key={isValidElement(child) && child.key != null ? child.key : index}
                    label={itemLabel(index + 1, items.length)}
                    overlay
                  >
                    {child}
                  </CarouselItemSlot>
                ))}
              </div>
            </div>
          </div>
          {several ? (
            // For the eye only: the slides say their place, and the line below says a change.
            <Badge
              size="md"
              emphasis="surface"
              textSize="sm"
              aria-hidden="true"
              className={carouselOverlayCountClasses}
              data-carousel-count=""
            >
              {(labels?.counter ?? defaultLabels.counter)(Math.min(shownIndex, lastIndex) + 1, items.length)}
            </Badge>
          ) : null}
          <p aria-live="polite" aria-atomic="true" className="sr-only" data-carousel-announcement="">
            {spoken}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className={cn(carouselRootClasses, className)}
      style={rootStyle}
      data-carousel=""
      data-autoplay={driftSpeed > 0 ? "" : undefined}
      onPointerEnter={handleRootPointerEnter}
      onPointerLeave={handleRootPointerLeave}
      onFocus={handleRootFocus}
      onBlur={handleRootBlur}
    >
      <div className={carouselFrameClasses}>
        <div
          ref={viewportRef}
          role="region"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          // A row that shows everything has nothing to scroll, so it is not a tab stop.
          tabIndex={overflowing === false ? undefined : 0}
          data-carousel-viewport=""
          data-overflowing={overflowState}
          className={cn(
            carouselViewportClasses,
            snap && carouselViewportSnapClasses,
            fade && carouselViewportFadeClasses,
          )}
          style={{ "--scroll-fade-s": "0px" } as CSSProperties}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={(event) => {
            handlePointerMove(event);
            if (cursor != null) handleCursorMove(event);
          }}
          onPointerLeave={cursor != null ? handleCursorLeave : undefined}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onClickCapture={handleClickCapture}
          onDragStart={(event) => event.preventDefault()}
          onWheel={takeOver}
          onTouchStart={takeOver}
        >
          {/* The extent holds the scroll width still while the track inside it shifts on an overscroll. */}
          <div className={carouselExtentClasses}>
            <motion.div ref={trackRef} className={carouselTrackClasses} style={{ x: trackX }}>
              {items.map((child, index) => (
                <CarouselItemSlot
                  key={isValidElement(child) && child.key != null ? child.key : index}
                  label={itemLabel(index + 1, items.length)}
                >
                  {child}
                </CarouselItemSlot>
              ))}
              {loop
                ? items.map((child, index) => (
                    <CarouselItemSlot key={`loop-${index}`} label={itemLabel(index + 1, items.length)} clone>
                      {child}
                    </CarouselItemSlot>
                  ))
                : null}
            </motion.div>
          </div>
        </div>
        {cursor != null ? (
          // The badge is cut off at the row's edges, so near the page edge it can't widen the page.
          <div ref={cursorLayerRef} className={carouselCursorLayerClasses}>
            <div ref={cursorRef} aria-hidden="true" className={carouselCursorClasses} data-carousel-cursor="">
              {cursor}
            </div>
          </div>
        ) : null}
      </div>
      {controls ? (
        <div className={carouselFooterClasses}>
          <div className={carouselFooterMainClasses}>
      {progressShown !== "none" || showDriftControl ? (
        <div
          className={
            showDriftControl && !(pauseOnFocus && progressShown === "none") ? carouselControlsClasses[progressShown] : "contents"
          }
        >
      {progressShown !== "none" ? (
        // Hidden from assistive tech and not a tab stop: the row takes the same keys, and a
        // second control for one position would say everything twice.
        <div
          aria-hidden="true"
          data-carousel-progress=""
          data-overflowing={overflowState}
          className={cn(
            carouselProgressClasses,
            showDriftControl ? carouselProgressInControlsClasses[progressShown] : carouselProgressPlacementClasses[progressShown],
          )}
          onPointerDown={handleProgressPointerDown}
          onPointerMove={handleProgressPointerMove}
          onPointerUp={handleProgressPointerEnd}
          onPointerCancel={handleProgressPointerEnd}
        >
          <div ref={progressTrackRef} className={carouselProgressTrackClasses}>
            <div ref={thumbRef} className={carouselProgressThumbClasses} data-carousel-progress-thumb="" />
          </div>
        </div>
      ) : null}
      {showDriftControl ? (
        pauseOnFocus ? (
          // Out of sight until the button inside has keyboard focus (the wrapper carries it: IconButton's size wins over sr-only).
          <span className={carouselDriftControlOnFocusClasses}>
            <IconButton
              role="ghost"
              size="sm"
              aria-label={driftPaused ? "Play" : "Pause"}
              icon={driftPaused ? <Play strokeWidth={2} /> : <Pause strokeWidth={2} />}
              onClick={() => setDriftPaused((paused) => !paused)}
              data-carousel-drift-control=""
            />
          </span>
        ) : (
          <IconButton
            role="ghost"
            size="sm"
            aria-label={driftPaused ? "Play" : "Pause"}
            icon={driftPaused ? <Play strokeWidth={2} /> : <Pause strokeWidth={2} />}
            onClick={() => setDriftPaused((paused) => !paused)}
            data-carousel-drift-control=""
          />
        )
      ) : null}
        </div>
      ) : null}
      {counterShown ? (
        // Always in the tree so a screen reader catches the change; the row's items already say
        // their place, so this is the one spoken update while the visitor moves.
        <p
          aria-live="polite"
          aria-atomic="true"
          data-carousel-counter=""
          data-overflowing={overflowState}
          className={cn(carouselCounterClasses, controls && carouselCounterInFooterClasses[progressShown])}
        >
          {counterLabel}
        </p>
      ) : null}
          </div>
          <div className={carouselNavClasses} data-carousel-nav="" data-overflowing={overflowState}>
            <IconButton
              role="outline"
              size="md"
              aria-label={labels?.previous ?? defaultLabels.previous}
              icon={<ChevronLeft strokeWidth={2} className={carouselNavGlyphClasses} />}
              disabled={!loop && ends.start}
              onClick={() => step(-1)}
              data-carousel-previous=""
            />
            <IconButton
              role="outline"
              size="md"
              aria-label={labels?.next ?? defaultLabels.next}
              icon={<ChevronRight strokeWidth={2} className={carouselNavGlyphClasses} />}
              disabled={!loop && ends.end}
              onClick={() => step(1)}
              data-carousel-next=""
            />
          </div>
        </div>
      ) : (
        <>
      {progressShown !== "none" || showDriftControl ? (
        <div
          className={
            showDriftControl && !(pauseOnFocus && progressShown === "none") ? carouselControlsClasses[progressShown] : "contents"
          }
        >
      {progressShown !== "none" ? (
        // Hidden from assistive tech and not a tab stop: the row takes the same keys, and a
        // second control for one position would say everything twice.
        <div
          aria-hidden="true"
          data-carousel-progress=""
          data-overflowing={overflowState}
          className={cn(
            carouselProgressClasses,
            showDriftControl ? carouselProgressInControlsClasses[progressShown] : carouselProgressPlacementClasses[progressShown],
          )}
          onPointerDown={handleProgressPointerDown}
          onPointerMove={handleProgressPointerMove}
          onPointerUp={handleProgressPointerEnd}
          onPointerCancel={handleProgressPointerEnd}
        >
          <div ref={progressTrackRef} className={carouselProgressTrackClasses}>
            <div ref={thumbRef} className={carouselProgressThumbClasses} data-carousel-progress-thumb="" />
          </div>
        </div>
      ) : null}
      {showDriftControl ? (
        pauseOnFocus ? (
          // Out of sight until the button inside has keyboard focus (the wrapper carries it: IconButton's size wins over sr-only).
          <span className={carouselDriftControlOnFocusClasses}>
            <IconButton
              role="ghost"
              size="sm"
              aria-label={driftPaused ? "Play" : "Pause"}
              icon={driftPaused ? <Play strokeWidth={2} /> : <Pause strokeWidth={2} />}
              onClick={() => setDriftPaused((paused) => !paused)}
              data-carousel-drift-control=""
            />
          </span>
        ) : (
          <IconButton
            role="ghost"
            size="sm"
            aria-label={driftPaused ? "Play" : "Pause"}
            icon={driftPaused ? <Play strokeWidth={2} /> : <Pause strokeWidth={2} />}
            onClick={() => setDriftPaused((paused) => !paused)}
            data-carousel-drift-control=""
          />
        )
      ) : null}
        </div>
      ) : null}
      {counterShown ? (
        // Always in the tree so a screen reader catches the change; the row's items already say
        // their place, so this is the one spoken update while the visitor moves.
        <p
          aria-live="polite"
          aria-atomic="true"
          data-carousel-counter=""
          data-overflowing={overflowState}
          className={carouselCounterClasses}
        >
          {counterLabel}
        </p>
      ) : null}
        </>
      )}
    </div>
  );
}

/** px a second: slow enough to read a quote as it passes. */
const defaultDriftSpeed = 24;

function CarouselItemSlot({
  label,
  clone = false,
  overlay = false,
  children,
}: {
  label: string;
  clone?: boolean;
  overlay?: boolean;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ label, clone, overlay }), [label, clone, overlay]);
  return <CarouselItemContext.Provider value={value}>{children}</CarouselItemContext.Provider>;
}

function CarouselItem({ children, className }: CarouselItemProps) {
  const context = useContext(CarouselItemContext);
  return (
    <div
      role={context?.clone ? undefined : "group"}
      aria-label={context?.clone ? undefined : context?.label}
      aria-hidden={context?.clone ? true : undefined}
      inert={context?.clone ? true : undefined}
      data-carousel-item=""
      data-carousel-clone={context?.clone ? "" : undefined}
      className={cn(context?.overlay ? carouselOverlayItemClasses : carouselItemClasses, className)}
    >
      {children}
    </div>
  );
}

export const Carousel = Object.assign(CarouselRoot, {
  Item: CarouselItem,
});
