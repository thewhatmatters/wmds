import { NavigationMenu } from "@base-ui/react/navigation-menu";
import { ChevronDown, Menu as MenuIcon, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "../../../lib/cn";
import { motionTransitionProp } from "../../../lib/motion";
import { Button, type ButtonSize } from "../../atoms/Button/Button";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { TextLink } from "../../atoms/TextLink/TextLink";
import {
  cardLayoutBodyOccupantRadiusClasses,
  cardLayoutBodyOccupantWellClasses,
} from "../../molecules/Card/Card";
import { Dropdown } from "../../molecules/Dropdown/Dropdown";
import { textOf, useOverflowMenu } from "../../molecules/Dropdown/useOverflowMenu";
import { uniqueSiteNavItemIds } from "./siteNavItemIds";
import {
  siteNavBarBaseClasses,
  siteNavBarCompactGlassClasses,
  siteNavBarCompactLayoutClasses,
  siteNavBarStateClasses,
  siteNavOverMediaClasses,
  siteNavBrandClasses,
  siteNavWordmarkBrandClasses,
  siteNavContainerClasses,
  siteNavEndClasses,
  siteNavExpandedHeightClasses,
  siteNavLinkClasses,
  siteNavLinkListClasses,
  siteNavLinksRootClasses,
  siteNavMeasureClipClasses,
  siteNavMeasureRailClasses,
  siteNavMenuBackdropClasses,
  siteNavMenuContentClasses,
  siteNavMenuLinkClasses,
  siteNavMenuLinkGridClasses,
  siteNavMenuPopupClasses,
  siteNavMenuPositionerClasses,
  siteNavMenuSideOffsetPx,
  siteNavMenuSectionClasses,
  siteNavMenuSectionLabelClasses,
  siteNavMenuSectionSpanClasses,
  siteNavMenuViewportClasses,
  siteNavMenuReadRowClasses,
  siteNavMenuReadThumbClasses,
  siteNavMiddleClasses,
  siteNavMiddleHugClasses,
  siteNavMiddleHugResponsiveClasses,
  siteNavMobileActionClasses,
  siteNavMobileLinkClasses,
  siteNavMobilePanelClasses,
  siteNavEndActionsClasses,
  siteNavMiddleResponsiveClasses,
  siteNavMobileListClasses,
  siteNavMobileTriggerClasses,
  siteNavMeasureItemClasses,
  siteNavMeasureMoreClasses,
  siteNavMoreIconClasses,
  siteNavMoreTriggerClasses,
  siteNavNavigationRootClasses,
  siteNavRootFixedClasses,
  siteNavRootFlowClasses,
  siteNavRootInlineClasses,
  siteNavRootStickyClasses,
  siteNavSlotsClasses,
  siteNavStartClasses,
  siteNavTriggerClasses,
  siteNavTriggerIconClasses,
  siteNavTriggerLabelClasses,
  type SiteNavCompactLayout,
  type SiteNavPlacement,
  type SiteNavState,
  type SiteNavVariant,
} from "./siteNavStyles";
import { useSiteNavCollapse } from "./useSiteNavCollapse";
import { useSiteNavMobileMenu } from "./useSiteNavMobileMenu";

export type { SiteNavCompactLayout, SiteNavPlacement, SiteNavState, SiteNavVariant } from "./siteNavStyles";
export {
  siteNavCompactLayouts,
  siteNavDefaultCollapseAt,
  siteNavDefaultCollapseRatio,
  siteNavExpandedHeightClasses,
  siteNavMenuReadRowClasses,
  siteNavMenuReadThumbClasses,
  siteNavPlacements,
  siteNavStates,
  siteNavVariants,
} from "./siteNavStyles";

/** Layout-only — placement or z-index adjustments; not for re-theming the bar. */
export type SiteNavLayoutClassName = string;

export interface SiteNavProps {
  /** Leading slot — **SiteNav.Brand** (logo + wordmark). */
  start?: ReactNode;
  /** Center slot — **SiteNav.Links** (links + mega menus). Hidden below `md` when `mobile` is set. */
  middle?: ReactNode;
  /**
   * Trailing slot — login link + primary CTA (**Button** `size="sm"`). With `mobile`, it gives way when it
   * doesn't fit beside the Menu button (Header rule N7); the menu's `mobileAction` carries the CTA.
   */
  end?: ReactNode;
  /**
   * Phone menu (below `md`): **SiteNav.MobileLink** rows (or a **NavList**) in a full-height panel under
   * the bar, opened by a "☰ Menu" button that becomes "✕ Close" in the same place. The panel is a
   * dialog: focus moves to its first link and cycles through the bar and the panel, Escape or Close
   * closes it, tapping any link closes it, focus returns to the Menu button, and the page doesn't scroll.
   */
  mobile?: ReactNode;
  /** The main action at the bottom of the open menu — usually the same **Button** as in `end`. */
  mobileAction?: ReactNode;
  /** The menu dialog's accessible name. Default: `"Menu"`. */
  mobileTitle?: string;
  /**
   * Scroll distance (px) that reveals the compact pill. Omit to use half the scrollport
   * height (`siteNavDefaultCollapseRatio` — 50% of the window or `scrollContainer`).
   */
  collapseAt?: number;
  /** Controlled state — overrides scroll detection (Storybook specimens, tests). */
  state?: SiteNavState;
  onStateChange?: (state: SiteNavState) => void;
  /** Compact (scrolled) pill width — `hug` (default, narrower) or `grid` (same as expanded `--grid-max`). */
  compactLayout?: SiteNavCompactLayout;
  /** Page chrome (`fixed`, default) or static specimen (`inline`). Pair `inline` + `scrollContainer` for scroll demos. */
  placement?: SiteNavPlacement;
  /** When set, compact pins sticky inside this scroller (page chrome) instead of `fixed` to the window. */
  scrollContainer?: RefObject<HTMLElement | null>;
  /**
   * The page opens on a full-bleed photo or video (Hero — Stage with a backdrop). While expanded, the bar
   * lays over the top of the next section instead of taking room above it, with no fill and the dark
   * theme's light ink, so the footage shows through. Once scrolled, the compact pill is the usual one.
   * The hero carries a top scrim so the links stay readable on bright frames.
   */
  overMedia?: boolean;
  /**
   * The compact pill's fill. `glass` is for a page whose sections are pictures, video or a canvas:
   * the pill is frosted (Card's glass, with the same `--card-glass-tint` and `--card-glass-blur`
   * knobs), so the page shows through it softly, like **PromptBar** `variant="glass"`. Whatever
   * passes behind must keep the links readable: raise the tint over bright pictures. Default: `"surface"`.
   */
  variant?: SiteNavVariant;
  /** Accessible name for the `<header>`. Default: `"Site"`. */
  "aria-label"?: string;
  className?: SiteNavLayoutClassName;
}

interface SiteNavContextValue {
  state: SiteNavState;
  /** Mega-menu width/position anchor — the grid container (not the hug pill). */
  anchorRef: RefObject<HTMLDivElement | null>;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
}

const SiteNavContext = createContext<SiteNavContextValue | null>(null);

function slotsLayoutClass(
  hasStart: boolean,
  hasMiddle: boolean,
  hasEnd: boolean,
  hugCluster: boolean,
): string {
  if (hasMiddle && (hasStart || hasEnd)) {
    return hugCluster ? siteNavSlotsClasses.threeHug : siteNavSlotsClasses.three;
  }
  if (hasMiddle) return siteNavSlotsClasses.middleOnly;
  if (hasStart && hasEnd) return siteNavSlotsClasses.ends;
  if (hasStart) return siteNavSlotsClasses.startOnly;
  return siteNavSlotsClasses.endOnly;
}

/**
 * Marketing site header — in-flow expanded band that scrolls away with the page. Once the
 * reader scrolls past half the viewport (or `collapseAt` px), a separate floating pill
 * pins 1rem from the top (`fixed` on the window, `sticky` inside a `scrollContainer`).
 *
 * Mental model: **page chrome** (`placement="fixed"`, optional `scrollContainer`) vs
 * **specimen** (`placement="inline"` without a scroller). Collapse ownership lives in
 * {@link useSiteNavCollapse}.
 */
/**
 * While the compact bar is pinned over the page, keep the focused element out from under it:
 * browsers honour `scroll-padding-top` when they scroll a newly focused element into view.
 */
function usePinnedScrollPadding(pinned: boolean, scrollContainer?: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!pinned || typeof document === "undefined") return;
    const scroller = scrollContainer?.current ?? document.documentElement;
    const previous = scroller.style.scrollPaddingTop;
    scroller.style.scrollPaddingTop = "calc(var(--site-nav-height) + var(--spacing) * 4)";
    return () => {
      scroller.style.scrollPaddingTop = previous;
    };
  }, [pinned, scrollContainer]);
}

/**
 * Below `md`, the bar's own actions give way when brand + actions + Menu don't fit (Header rule N7: the
 * main button hides first, never the Menu word); the open menu carries the action instead. Measured,
 * not a fixed width, so a short CTA stays as long as it fits. Remembers the width it needed, so it
 * comes back once there is room again.
 */
/**
 * The width the bar's slots need: their margin boxes plus the gaps between them. Not `scrollWidth`, which
 * counts the brand's and Menu button's deliberate pull past the content edges as overflow.
 */
function slotsWidth(row: HTMLElement): number {
  const slots = [...row.children].filter((slot) => getComputedStyle(slot).display !== "none");
  const gap = Number.parseFloat(getComputedStyle(row).columnGap) || 0;
  const boxes = slots.reduce((sum, slot) => {
    const style = getComputedStyle(slot);
    return sum + slot.getBoundingClientRect().width + Number.parseFloat(style.marginLeft) + Number.parseFloat(style.marginRight);
  }, 0);
  return boxes + gap * Math.max(0, slots.length - 1);
}

function useBarTight(rowRef: RefObject<HTMLDivElement | null>, enabled: boolean, layoutKey: string): boolean {
  const [tight, setTight] = useState(false);
  const neededRef = useRef(0);
  useEffect(() => {
    const row = rowRef.current;
    if (!enabled || row == null || typeof ResizeObserver === "undefined") return undefined;
    const wide = window.matchMedia("(min-width: 768px)");
    const check = () => {
      if (wide.matches) {
        setTight(false);
        return;
      }
      setTight((was) => {
        const needed = slotsWidth(row);
        if (!was && needed > row.clientWidth + 1) {
          neededRef.current = needed;
          return true;
        }
        if (was && row.clientWidth >= neededRef.current) return false;
        return was;
      });
    };
    const observer = new ResizeObserver(check);
    observer.observe(row);
    wide.addEventListener("change", check);
    check();
    return () => {
      observer.disconnect();
      wide.removeEventListener("change", check);
    };
  }, [rowRef, enabled, layoutKey]);
  return tight;
}

function SiteNavRoot({
  start,
  middle,
  end,
  mobile,
  mobileAction,
  mobileTitle = "Menu",
  collapseAt,
  state: controlledState,
  onStateChange,
  compactLayout = "hug",
  placement = "fixed",
  overMedia = false,
  variant = "surface",
  scrollContainer,
  "aria-label": ariaLabel = "Site",
  className,
}: SiteNavProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion() ?? false;
  const { state, compact } = useSiteNavCollapse({
    collapseAt,
    scrollContainer,
    controlledState,
    placement,
    onStateChange,
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileSheetId = useId();
  const headerRef = useRef<HTMLElement | null>(null);
  const mobilePanelRef = useRef<HTMLDivElement | null>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeMobile = useCallback(() => setMobileOpen(false), []);
  const slotsRowRef = useRef<HTMLDivElement | null>(null);
  const barTight = useBarTight(slotsRowRef, mobile != null && end != null, compact ? "compact" : "expanded");
  const mobilePanelTop = useSiteNavMobileMenu({
    open: mobileOpen,
    onClose: closeMobile,
    barRef: headerRef,
    panelRef: mobilePanelRef,
    triggerRef: mobileTriggerRef,
  });
  const [menuOpen, setMenuOpen] = useState(false);
  /** Compact hug is scroll-only — mega open must not change expanded chrome. */
  const hugCluster = compact && compactLayout === "hug";
  /** Slide + fade together — pixel `y` so the move stays readable; opacity feathers the edges. */
  const compactHidden = { y: -72, opacity: 0 } as const;
  const compactVisible = { y: 0, opacity: 1 } as const;
  const barTransition = shouldReduceMotion
    ? { duration: 0 }
    : { ...motionTransitionProp("medium"), type: "tween" as const };

  const hasScrollContainer = scrollContainer != null;
  /** Page / scroll-panel chrome: compact pins; expanded stays in normal document flow. */
  const isPageChrome = placement === "fixed" || hasScrollContainer;

  usePinnedScrollPadding(isPageChrome && compact, scrollContainer);

  const hasMobile = mobile != null;
  const hasStart = start != null;
  const hasMiddle = middle != null;
  const hasEnd = end != null || hasMobile;

  // The word stays visible and is the name (Header rule N7, QA #28): "☰ Menu" closed, "✕ Close" open.
  const mobileTrigger = hasMobile ? (
    <Button
      ref={mobileTriggerRef}
      role="ghost"
      size="md"
      icon={mobileOpen ? <X strokeWidth={2} /> : <MenuIcon strokeWidth={2} />}
      className={siteNavMobileTriggerClasses}
      aria-haspopup="dialog"
      aria-expanded={mobileOpen}
      /* The panel only exists while open — never point at a missing id. */
      aria-controls={mobileOpen ? mobileSheetId : undefined}
      onClick={() => setMobileOpen((open) => !open)}
    >
      {mobileOpen ? "Close" : "Menu"}
    </Button>
  ) : null;

  function renderSlots(useHugCluster: boolean) {
    return (
      <div ref={slotsRowRef} className={slotsLayoutClass(hasStart, hasMiddle, hasEnd, useHugCluster)}>
        {hasStart ? <div className={siteNavStartClasses}>{start}</div> : null}
        {hasMiddle ? (
          <div
            className={
              hasMobile
                ? useHugCluster
                  ? siteNavMiddleHugResponsiveClasses
                  : siteNavMiddleResponsiveClasses
                : useHugCluster
                  ? siteNavMiddleHugClasses
                  : siteNavMiddleClasses
            }
          >
            {middle}
          </div>
        ) : null}
        {hasEnd ? (
          <div className={siteNavEndClasses}>
            {end != null && hasMobile ? (
              <div className={siteNavEndActionsClasses} data-tight={barTight ? "" : undefined} data-menu-open={mobileOpen ? "" : undefined}>
                {end}
              </div>
            ) : (
              end
            )}
            {mobileTrigger}
          </div>
        ) : null}
      </div>
    );
  }

  const compactBarClassName = cn(
    siteNavBarBaseClasses,
    variant === "glass" ? siteNavBarCompactGlassClasses : siteNavBarStateClasses.compact,
    siteNavBarCompactLayoutClasses[compactLayout],
  );

  const expandedBar = (
    <div
      data-state="expanded"
      className={cn(siteNavBarBaseClasses, siteNavBarStateClasses.expanded)}
    >
      {renderSlots(false)}
    </div>
  );

  const compactShell = (
    <div
      ref={containerRef}
      className={cn(siteNavContainerClasses, "px-[var(--grid-margin)]")}
    >
      <div data-state="compact" data-variant={variant} className={compactBarClassName}>
        {renderSlots(hugCluster)}
      </div>
    </div>
  );

  /**
   * `initial` is the same with reduced motion on or off: the server can't know the setting, so branching here made the
   * first client render disagree with the server's markup (a hydration mismatch). Reduced motion still gets no slide,
   * because `barTransition` is instant.
   */
  const compactMotionProps = {
    initial: compactHidden,
    animate: compactVisible,
    exit: shouldReduceMotion ? compactVisible : compactHidden,
    transition: barTransition,
  };

  /** Page chrome: one AnimatePresence path; sticky pins inside a scroller, fixed pins to the window. */
  const pageCompactRootClass = hasScrollContainer
    ? cn(siteNavRootStickyClasses, "h-0 w-full overflow-visible")
    : siteNavRootFixedClasses;

  return (
    <SiteNavContext.Provider value={{ state, anchorRef: containerRef, menuOpen, setMenuOpen }}>
      {isPageChrome ? (
        <>
          <AnimatePresence>
            {compact ? (
              <motion.div
                key="site-nav-compact"
                {...compactMotionProps}
                className={cn(pageCompactRootClass, !hasScrollContainer && className)}
              >
                <header
                  ref={headerRef}
                  aria-label={ariaLabel}
                  data-state="compact"
                  data-menu={menuOpen ? "open" : "closed"}
                  className={cn(hasScrollContainer && cn("w-full", className))}
                >
                  {compactShell}
                </header>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {/* Holds the expanded band's place in the flow. Over media the band never had one. */}
          {compact && !overMedia ? (
            <div className={cn(siteNavExpandedHeightClasses, "w-full")} aria-hidden />
          ) : null}

          {!compact ? (
            <header
              ref={headerRef}
              aria-label={ariaLabel}
              data-state="expanded"
              data-menu={menuOpen ? "open" : "closed"}
              data-theme={overMedia ? "dark" : undefined}
              data-over-media={overMedia ? "" : undefined}
              className={cn(siteNavRootFlowClasses, overMedia && siteNavOverMediaClasses, className)}
            >
              <div ref={containerRef} className={siteNavContainerClasses}>
                {expandedBar}
              </div>
            </header>
          ) : null}
        </>
      ) : (
        <header
          ref={headerRef}
          aria-label={ariaLabel}
          data-state={state}
          data-menu={menuOpen ? "open" : "closed"}
          data-theme={overMedia && !compact ? "dark" : undefined}
          data-over-media={overMedia && !compact ? "" : undefined}
          className={cn(siteNavRootInlineClasses, overMedia && !compact && siteNavOverMediaClasses, className)}
        >
          <div
            ref={containerRef}
            className={cn(siteNavContainerClasses, compact && "px-[var(--grid-margin)]")}
          >
            <AnimatePresence initial={false} mode="popLayout">
              {compact ? (
                <motion.div
                  key="compact"
                  initial={shouldReduceMotion ? false : compactHidden}
                  animate={compactVisible}
                  exit={shouldReduceMotion ? compactVisible : compactHidden}
                  transition={barTransition}
                  data-state="compact"
                  data-variant={variant}
                  className={compactBarClassName}
                >
                  {renderSlots(true)}
                </motion.div>
              ) : (
                <div key="expanded">{expandedBar}</div>
              )}
            </AnimatePresence>
          </div>
        </header>
      )}

      {hasMobile && mobileOpen && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={mobilePanelRef}
              id={mobileSheetId}
              role="dialog"
              aria-modal="true"
              aria-label={mobileTitle}
              className={siteNavMobilePanelClasses}
              style={{ top: mobilePanelTop }}
              // Tapping any link in the menu closes it (Header rule N6, QA #25); the link still navigates.
              onClick={(event) => {
                if ((event.target as HTMLElement).closest("a[href]") != null) closeMobile();
              }}
            >
              <div className={siteNavMobileListClasses}>{mobile}</div>
              {mobileAction != null ? <div className={siteNavMobileActionClasses}>{mobileAction}</div> : null}
            </div>,
            document.body,
          )
        : null}
    </SiteNavContext.Provider>
  );
}

export interface SiteNavBrandProps {
  href: string;
  /**
   * Lucide mark for a circular **IconButton** brand. Prefer this over putting an
   * icon in `children`.
   */
  icon?: ReactElement;
  /** Wordmark text, or a Lucide icon when `icon` is omitted (still requires `aria-label`). */
  children?: ReactNode;
  /** Required when the brand is icon-only. */
  "aria-label"?: string;
}

/** Brand link — circular **IconButton** for marks, or ghost **Button** for wordmarks. */
function SiteNavBrand({ href, icon, children, "aria-label": ariaLabel }: SiteNavBrandProps) {
  const mark =
    icon ?? (isValidElement(children) && children.type !== undefined ? children : null);

  if (mark != null) {
    return (
      <IconButton
        icon={mark as ReactElement}
        aria-label={ariaLabel ?? "Home"}
        role="ghost"
        size="sm"
        title=""
        render={<a href={href} />}
        className={siteNavBrandClasses}
      />
    );
  }

  return (
    <Button
      role="ghost"
      size="sm"
      render={<a href={href} />}
      aria-label={ariaLabel}
      className={siteNavWordmarkBrandClasses}
    >
      {children}
    </Button>
  );
}

export interface SiteNavLinksProps {
  children: ReactNode;
  /** Accessible name for the navigation region. Default: `"Primary"`. */
  "aria-label"?: string;
  /** Hover-open delay for mega menus (ms). Default: `100`. */
  delay?: number;
  /** Close delay after the pointer leaves (ms). Default: `150`. */
  closeDelay?: number;
}

type SiteNavChild = ReactElement<SiteNavLinkProps | SiteNavMenuProps>;

function toSiteNavChildren(children: ReactNode): SiteNavChild[] {
  return Children.toArray(children).filter(isValidElement) as SiteNavChild[];
}

function siteNavItemBaseId(item: SiteNavChild): string {
  const props = item.props as SiteNavLinkProps & SiteNavMenuProps;
  if (typeof props.value === "string" && props.value.length > 0) return props.value;
  if (typeof props.href === "string") return props.href;
  if (typeof props.label === "string") return props.label;
  return "item";
}

function siteNavItemLabel(item: SiteNavChild): ReactNode {
  const props = item.props as SiteNavLinkProps & SiteNavMenuProps;
  return props.label ?? props.children;
}

function siteNavItemIsMenu(item: SiteNavChild): boolean {
  return "label" in item.props && !("href" in item.props);
}

function siteNavCurrentId(items: SiteNavChild[], ids: readonly string[]): string {
  const current = items.findIndex((item) => (item.props as SiteNavLinkProps).current);
  return ids[current === -1 ? 0 : current] ?? "";
}

/**
 * Primary link cluster — NavigationMenu + Tab-style More when items overflow.
 * Overflow math is shared ({@link resolveTabOverflow}); More UI stays here so mega flatten
 * and NavigationMenu triggers stay local (full shared More track deferred).
 */
function SiteNavLinks({
  children,
  "aria-label": ariaLabel = "Primary",
  delay = 100,
  closeDelay = 150,
}: SiteNavLinksProps) {
  const context = useContext(SiteNavContext);

  const items = useMemo(() => toSiteNavChildren(children), [children]);
  // Two links to one page share an href, so ids are made unique here, once, for every lookup below.
  const itemIds = useMemo(() => uniqueSiteNavItemIds(items.map(siteNavItemBaseId)), [items]);
  const itemsById = new Map(items.map((item, index) => [itemIds[index], item]));
  const pick = (ids: readonly string[]) => ids.flatMap((id) => itemsById.get(id) ?? []);
  const rowsFor = (ids: readonly string[]) =>
    ids.flatMap((id) => {
      const item = itemsById.get(id);
      return item != null ? overflowRows(item, id) : [];
    });

  const overflow = useOverflowMenu({
    ids: itemIds,
    activeId: siteNavCurrentId(items, itemIds),
    toMenuRows: (ids) => rowsFor(ids).map((row) => ({ label: textOf(row.label), disabled: row.href == null })),
  });
  const { menu } = overflow;
  const visibleItems = pick(overflow.visibleIds);
  const menuRows = rowsFor(overflow.overflowIds);

  function overflowRows(item: SiteNavChild, itemId: string): Array<{
    id: string;
    label: ReactNode;
    href?: string;
    current?: boolean;
  }> {
    if (!siteNavItemIsMenu(item)) {
      const props = item.props as SiteNavLinkProps;
      return [
        {
          id: itemId,
          label: props.children,
          href: props.href,
          current: props.current,
        },
      ];
    }

    const rows: Array<{ id: string; label: ReactNode; href?: string; current?: boolean }> = [];
    function walk(node: ReactNode) {
      Children.forEach(node, (child) => {
        if (!isValidElement(child)) return;
        const childProps = child.props as { href?: string; children?: ReactNode; label?: ReactNode };
        if (typeof childProps.href === "string" && childProps.label == null) {
          rows.push({
            id: childProps.href,
            label: childProps.children,
            href: childProps.href,
          });
          return;
        }
        if (childProps.children != null) walk(childProps.children);
      });
    }
    walk((item.props as SiteNavMenuProps).children);
    if (rows.length === 0) {
      rows.push({ id: itemId, label: siteNavItemLabel(item) });
    }
    return rows;
  }

  return (
    <div {...overflow.rowProps} className={siteNavLinksRootClasses}>
      <NavigationMenu.Root
        aria-label={ariaLabel}
        delay={delay}
        closeDelay={closeDelay}
        className={siteNavNavigationRootClasses}
        onValueChange={(value) => context?.setMenuOpen(value != null)}
      >
        <NavigationMenu.List className={siteNavLinkListClasses}>{visibleItems}</NavigationMenu.List>
        <NavigationMenu.Portal>
          <NavigationMenu.Backdrop className={siteNavMenuBackdropClasses} />
          <NavigationMenu.Positioner
            anchor={context?.anchorRef}
            positionMethod="fixed"
            side="bottom"
            align="center"
            sideOffset={siteNavMenuSideOffsetPx}
            collisionPadding={8}
            className={siteNavMenuPositionerClasses}
          >
            <NavigationMenu.Popup className={siteNavMenuPopupClasses}>
              <NavigationMenu.Viewport className={siteNavMenuViewportClasses} />
            </NavigationMenu.Popup>
          </NavigationMenu.Positioner>
        </NavigationMenu.Portal>
      </NavigationMenu.Root>

      {overflow.overflowIds.length > 0 ? (
        <Button
          ref={overflow.moreRef}
          role="ghost"
          size="sm"
          aria-haspopup="menu"
          aria-expanded={menu.open}
          aria-controls={menu.triggerProps["aria-controls"]}
          data-state={menu.open ? "open" : "closed"}
          className={siteNavMoreTriggerClasses}
          onClick={menu.toggle}
        >
          <span className={siteNavTriggerLabelClasses}>
            More
            <span className={siteNavMoreIconClasses} data-state={menu.open ? "open" : "closed"}>
              <ChevronDown strokeWidth={2} aria-hidden />
            </span>
          </span>
        </Button>
      ) : null}

      <div className={siteNavMeasureClipClasses} aria-hidden>
        <div className={siteNavMeasureRailClasses}>
          {items.map((item, index) => {
            const id = itemIds[index];
            const label = siteNavItemLabel(item);
            const menu = siteNavItemIsMenu(item);
            return (
              <span
                key={id}
                ref={overflow.measureRef(id)}
                className={cn(
                  siteNavMeasureItemClasses,
                  menu ? siteNavTriggerClasses : siteNavLinkClasses,
                )}
              >
                {label}
                {menu ? <ChevronDown className="ml-1 size-3.5" strokeWidth={2} /> : null}
              </span>
            );
          })}
          <span
            ref={overflow.moreMeasureRef}
            className={cn(siteNavMoreTriggerClasses, siteNavMeasureMoreClasses)}
          >
            More
            <ChevronDown className="size-3.5" strokeWidth={2} />
          </span>
        </div>
      </div>

      {menu.open && menu.menuStyle != null
        ? createPortal(
            <Dropdown.Menu {...menu.menuProps} role="menu" aria-label={`${ariaLabel} overflow`}>
              {menuRows.map((row, index) => (
                <li key={`${index}:${row.id}`} role="presentation">
                  {/* Real links: Cmd-click and middle-click open a new tab, as in the bar. */}
                  <Dropdown.Item
                    {...menu.rowProps(index)}
                    role="menuitem"
                    truncate={false}
                    selected={Boolean(row.current)}
                    disabled={row.href == null}
                    render={row.href != null ? <a href={row.href} aria-current={row.current ? "page" : undefined} /> : undefined}
                    onClick={() => menu.close()}
                  >
                    {row.label}
                  </Dropdown.Item>
                </li>
              ))}
            </Dropdown.Menu>,
            document.body,
          )
        : null}
    </div>
  );
}

export interface SiteNavLinkProps {
  href: string;
  children: ReactNode;
  /** Marks the current page — selected fill pill + `aria-current="page"`. */
  current?: boolean;
  /** Stable id for overflow measurement. Defaults to `href`; links that share an `href` still get their own id. */
  value?: string;
}

/** One top-level link — ghost **Button** anchor inside the NavigationMenu list. */
function SiteNavLink({ href, children, current = false, value }: SiteNavLinkProps) {
  return (
    <NavigationMenu.Item value={value ?? href}>
      <NavigationMenu.Link
        href={href}
        active={current}
        aria-current={current ? "page" : undefined}
        render={
          <Button role="ghost" size="sm" render={<a />} className={siteNavLinkClasses}>
            {children}
          </Button>
        }
      />
    </NavigationMenu.Item>
  );
}

export interface SiteNavMenuProps {
  /** Trigger label (e.g. "Resources"). */
  label: ReactNode;
  /** Panel body — compose **SiteNav.MenuSection** columns. */
  children: ReactNode;
  /** Stable value for controlled NavigationMenu usage. Defaults to the label when it is a string. */
  value?: string;
}

/** Mega-menu item — ghost **Button** trigger with a flipping chevron and a portaled content panel. */
function SiteNavMenu({ label, children, value }: SiteNavMenuProps) {
  const itemValue = value ?? (typeof label === "string" ? label : undefined);

  return (
    <NavigationMenu.Item value={itemValue}>
      <NavigationMenu.Trigger
        render={
          <Button role="ghost" size="sm" className={siteNavTriggerClasses}>
            <span className={siteNavTriggerLabelClasses}>
              {label}
              <NavigationMenu.Icon className={siteNavTriggerIconClasses}>
                <ChevronDown strokeWidth={2} aria-hidden />
              </NavigationMenu.Icon>
            </span>
          </Button>
        }
      />
      <NavigationMenu.Content className={siteNavMenuContentClasses}>{children}</NavigationMenu.Content>
    </NavigationMenu.Item>
  );
}

export interface SiteNavMenuSectionProps {
  /** Column overline (e.g. "Featured", "Read", "Links"). */
  label?: ReactNode;
  /** Column width in grid tracks. Default: `1`. */
  span?: 1 | 2 | 3;
  children: ReactNode;
}

/** One mega-menu column — overline + stacked content (**Card**, **SiteNav.MenuLink** rows, copy). */
function SiteNavMenuSection({ label, span = 1, children }: SiteNavMenuSectionProps) {
  return (
    <section className={cn(siteNavMenuSectionClasses, siteNavMenuSectionSpanClasses[span])}>
      {label != null ? <h3 className={siteNavMenuSectionLabelClasses}>{label}</h3> : null}
      {children}
    </section>
  );
}

export interface SiteNavMenuLinkProps {
  href: string;
  children: ReactNode;
  /** Leading Lucide glyph. */
  icon?: ReactElement;
  /** Another site: opens in the same tab (Links K9). Add `newTab` to open a new tab and say so. */
  external?: boolean;
  /** `external` only — opt in to a new tab; adds "(opens in a new tab)" to the accessible name. */
  newTab?: boolean;
  size?: Extract<ButtonSize, "xs" | "sm">;
}

/** Quiet link row inside a menu section — ghost **Button** anchor that closes the menu on click. */
function SiteNavMenuLink({ href, children, icon, external = false, newTab = false, size = "sm" }: SiteNavMenuLinkProps) {
  const opensNewTab = external && newTab;
  return (
    <NavigationMenu.Link
      href={href}
      target={opensNewTab ? "_blank" : undefined}
      rel={opensNewTab ? "noopener noreferrer" : undefined}
      render={
        <Button
          role="ghost"
          size={size}
          render={<a />}
          className={siteNavMenuLinkClasses[size]}
          icon={icon}
        >
          {children}
          {opensNewTab ? <span className="sr-only"> (opens in a new tab)</span> : null}
        </Button>
      }
    />
  );
}

/** Two-column grid of **SiteNav.MenuLink** rows. */
function SiteNavMenuLinkGrid({ children }: { children: ReactNode }) {
  return <div className={siteNavMenuLinkGridClasses}>{children}</div>;
}

export interface SiteNavMenuMediaProps {
  /** Spoken name for the placeholder / image. */
  label: string;
  /** `featured` = wide band; `thumb` = responsive read-row media (default). */
  variant?: "featured" | "thumb";
  className?: string;
}

/** Quiet media well for mega Featured / Read — owns Card occupant + responsive thumb recipes. */
function SiteNavMenuMedia({
  label,
  variant = "thumb",
  className,
}: SiteNavMenuMediaProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        cardLayoutBodyOccupantWellClasses,
        cardLayoutBodyOccupantRadiusClasses,
        variant === "featured" ? "aspect-[16/10] w-full" : siteNavMenuReadThumbClasses,
        className,
      )}
    />
  );
}

export interface SiteNavFeaturedProps {
  media: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  href: string;
  linkLabel?: ReactNode;
}

/** Featured mega column body — media + heading + copy + **TextLink** (no **Card**). */
function SiteNavFeatured({
  media,
  title,
  description,
  href,
  linkLabel = "Read now",
}: SiteNavFeaturedProps) {
  return (
    <div className="flex flex-col gap-1 type-body">
      {media}
      <h2 className="type-heading-2 text-fg">{title}</h2>
      {description != null ? <p className="text-muted">{description}</p> : null}
      <TextLink href={href}>{linkLabel}</TextLink>
    </div>
  );
}

export interface SiteNavReadRowProps {
  media: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  href: string;
  linkLabel?: ReactNode;
}

/** Read mega row — stacks media → copy below `md`; thumb beside copy from `md` up. */
function SiteNavReadRow({
  media,
  title,
  description,
  href,
  linkLabel = "Read now",
}: SiteNavReadRowProps) {
  return (
    <div className={siteNavMenuReadRowClasses}>
      {media}
      <div className="flex min-w-0 flex-col gap-1 type-body">
        <h3 className="type-heading-3 text-fg">{title}</h3>
        {description != null ? <p className="text-muted">{description}</p> : null}
        <TextLink href={href}>{linkLabel}</TextLink>
      </div>
    </div>
  );
}

export interface SiteNavMobileLinkProps {
  href: string;
  children: ReactNode;
  current?: boolean;
}

/** Full-width link row for the mobile **Sheet** — **Button** `layout="nav"` chrome on an anchor. */
function SiteNavMobileLink({ href, children, current = false }: SiteNavMobileLinkProps) {
  return (
    <Button
      role="ghost"
      size="md"
      render={<a href={href} />}
      aria-current={current ? "page" : undefined}
      className={siteNavMobileLinkClasses}
    >
      {children}
    </Button>
  );
}

export const SiteNav = Object.assign(SiteNavRoot, {
  Brand: SiteNavBrand,
  Links: SiteNavLinks,
  Link: SiteNavLink,
  Menu: SiteNavMenu,
  MenuSection: SiteNavMenuSection,
  MenuLink: SiteNavMenuLink,
  MenuLinkGrid: SiteNavMenuLinkGrid,
  MenuMedia: SiteNavMenuMedia,
  Featured: SiteNavFeatured,
  ReadRow: SiteNavReadRow,
  MobileLink: SiteNavMobileLink,
});
