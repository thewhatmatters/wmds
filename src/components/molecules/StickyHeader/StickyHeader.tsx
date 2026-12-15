import {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { MotionConfigContext } from "motion/react";
import { cn } from "../../../lib/cn";
import { findScrollParent, findStickyHeaderTwin } from "./stickyHeaderFocus";
import {
  stickyHeaderCollapsedInFlowClasses,
  stickyHeaderCollapsedOverlayClasses,
  stickyHeaderDefaultCollapsedHeight,
  stickyHeaderHiddenPartClasses,
  stickyHeaderPartTransitionClasses,
  stickyHeaderRootClasses,
  stickyHeaderSentinelClasses,
  stickyHeaderSentinelMarkClasses,
  stickyHeaderSurfaceClasses,
  type StickyHeaderState,
  type StickyHeaderSurface,
} from "./stickyHeaderStyles";

export type { StickyHeaderState, StickyHeaderSurface } from "./stickyHeaderStyles";
export { stickyHeaderDefaultCollapsedHeight, stickyHeaderStates, stickyHeaderSurfaces } from "./stickyHeaderStyles";

/** Layout-only — width, margins. Not for re-theming the surface. */
export type StickyHeaderLayoutClassName = string;

export interface StickyHeaderProps {
  /** The full header, shown at the top of the page. Omit it for a header that is always the collapsed row. */
  expanded?: ReactNode;
  /** The compact row pinned to the top once the expanded header has scrolled away (60px by default). */
  collapsed: ReactNode;
  /**
   * How far (px) the header scrolls up before it collapses. Default, and the most it can be: the
   * expanded height less the collapsed row, the point where the header sticks.
   */
  collapseAt?: number;
  /**
   * Controlled state. `collapsed` while the page is at the top shows only the collapsed row (a view where
   * the expanded header doesn't apply); feeding `onStateChange` back in behaves as uncontrolled.
   */
  state?: StickyHeaderState;
  /** Called when scrolling crosses `collapseAt`. */
  onStateChange?: (state: StickyHeaderState) => void;
  /** The element that scrolls. Default: the nearest scrolling ancestor, else the page. */
  scrollContainer?: RefObject<HTMLElement | null>;
  /** Height of the collapsed row, in px. Default `60`. */
  collapsedHeight?: number;
  /** Fill behind both parts: `surface` (default — a raised page, an **AppShell** page) or `body` (the page background). */
  surface?: StickyHeaderSurface;
  /** Element: `div` (default), `header` (a page's banner, outside **AppShell**), `section`, or `aside`. */
  as?: "div" | "header" | "section" | "aside";
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: StickyHeaderLayoutClassName;
}

/**
 * A header that collapses to a compact pinned row as the page scrolls — the expanded part scrolls
 * away, the collapsed row stays. Its height never changes, so the content below never moves.
 */
export function StickyHeader({
  expanded,
  collapsed,
  collapseAt,
  state: stateProp,
  onStateChange,
  scrollContainer,
  collapsedHeight = stickyHeaderDefaultCollapsedHeight,
  surface = "surface",
  as: Root = "div",
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  className,
}: StickyHeaderProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const expandedRef = useRef<HTMLDivElement>(null);
  const collapsedRef = useRef<HTMLDivElement>(null);
  const lastFocused = useRef<HTMLElement | null>(null);
  const hasExpanded = expanded != null && expanded !== false;
  // The OS setting (`motion-reduce:transition-none` in the classes) or `MotionConfig reducedMotion="always"` above:
  // the parts swap at once. Only the config is read in render: it is the same on the server and the client, where
  // the OS setting is not, so the class list hydrates for a reader who prefers reduced motion.
  const reduce = useContext(MotionConfigContext).reducedMotion === "always";
  const transition = reduce ? undefined : stickyHeaderPartTransitionClasses;

  // Expanded height in layout pixels (offsetHeight), so a scaled ancestor doesn't skew it.
  const [expandedHeight, setExpandedHeight] = useState<number | null>(null);
  // Scroll-derived: the sentinel has left the top of the scroller.
  const [scrolledPast, setScrolledPast] = useState(false);

  // `collapsed` handed in while the page is at the top: show the collapsed row alone. Latched per
  // value of `state`, so the expanded part never pops back in mid-scroll (no layout loop).
  const [latch, setLatch] = useState(() => ({
    state: stateProp,
    alone: stateProp === "collapsed",
  }));
  if (latch.state !== stateProp) {
    setLatch({ state: stateProp, alone: stateProp === "collapsed" && !scrolledPast });
  }
  const alone = !hasExpanded || latch.alone;
  const isCollapsed = alone || (stateProp != null ? stateProp === "collapsed" : scrolledPast);

  const onStateChangeRef = useRef(onStateChange);
  useLayoutEffect(() => {
    onStateChangeRef.current = onStateChange;
  }, [onStateChange]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (root == null || alone) return undefined;
    const measure = () => setExpandedHeight(root.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [alone]);

  const travel = expandedHeight == null ? null : Math.max(0, expandedHeight - collapsedHeight);
  // Collapse 2px before the header sticks, so the 1px sentinel is clear of the edge once stuck.
  const sentinelTop = travel == null ? null : Math.max(0, Math.min(collapseAt ?? travel, travel) - 2);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    const root = rootRef.current;
    if (alone || sentinel == null || root == null || sentinelTop == null) return undefined;
    const scroller = scrollContainer != null ? scrollContainer.current : findScrollParent(root);
    // Comparing edges in the same (visual) space keeps this right inside a scaled ancestor.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry == null) return;
        const top = entry.rootBounds?.top ?? 0;
        const past = !entry.isIntersecting && entry.boundingClientRect.top < top;
        setScrolledPast((previous) => {
          if (previous !== past) onStateChangeRef.current?.(past ? "collapsed" : "expanded");
          return past;
        });
      },
      { root: scroller, threshold: 0 },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [alone, scrollContainer, sentinelTop]);

  // Focus survives the swap: a control focused in the part going away hands focus to its twin.
  const previousCollapsed = useRef(isCollapsed);
  useLayoutEffect(() => {
    if (previousCollapsed.current === isCollapsed) return;
    previousCollapsed.current = isCollapsed;
    const focused = lastFocused.current;
    const leaving = isCollapsed ? expandedRef.current : collapsedRef.current;
    const arriving = isCollapsed ? collapsedRef.current : expandedRef.current;
    if (focused == null || leaving == null || arriving == null || !leaving.contains(focused)) return;
    const active = document.activeElement;
    if (active !== focused && active !== document.body && active != null) return;
    findStickyHeaderTwin(focused, arriving)?.focus({ preventScroll: true });
  }, [isCollapsed]);

  const handleFocus = useCallback((event: FocusEvent<HTMLElement>) => {
    lastFocused.current = event.target;
  }, []);

  const surfaceClasses = stickyHeaderSurfaceClasses[surface];

  if (alone) {
    return (
      <Root
        ref={rootRef as RefObject<never>}
        id={id}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        data-state="collapsed"
        className={cn(stickyHeaderRootClasses, "sticky top-0", className)}
        onFocus={handleFocus}
      >
        <div
          ref={collapsedRef}
          className={cn(stickyHeaderCollapsedInFlowClasses, surfaceClasses)}
          style={{ height: collapsedHeight }}
        >
          {collapsed}
        </div>
      </Root>
    );
  }

  const stuck = travel != null;
  const rootStyle: CSSProperties | undefined = stuck ? { position: "sticky", top: -travel } : { position: "relative" };

  return (
    <Root
      ref={rootRef as RefObject<never>}
      id={id}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      data-state={isCollapsed ? "collapsed" : "expanded"}
      className={cn(stickyHeaderRootClasses, surfaceClasses, className)}
      style={rootStyle}
      onFocus={handleFocus}
    >
      <div className={stickyHeaderSentinelClasses} aria-hidden="true">
        {sentinelTop != null ? (
          <div ref={sentinelRef} className={stickyHeaderSentinelMarkClasses} style={{ top: sentinelTop }} />
        ) : null}
      </div>
      <div
        ref={expandedRef}
        inert={isCollapsed ? true : undefined}
        aria-hidden={isCollapsed ? true : undefined}
        className={cn(transition, isCollapsed && stickyHeaderHiddenPartClasses)}
      >
        {expanded}
      </div>
      <div
        ref={collapsedRef}
        inert={isCollapsed ? undefined : true}
        aria-hidden={isCollapsed ? undefined : true}
        className={cn(
          stickyHeaderCollapsedOverlayClasses,
          surfaceClasses,
          transition,
          !isCollapsed && stickyHeaderHiddenPartClasses,
        )}
        style={{ height: collapsedHeight }}
      >
        {collapsed}
      </div>
    </Root>
  );
}
