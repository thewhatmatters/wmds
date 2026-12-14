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
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import { ChevronDown, PanelLeft } from "lucide-react";
import { Button } from "../../atoms/Button/Button";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { Kbd } from "../../atoms/Kbd/Kbd";
import { SkipLink } from "../../atoms/SkipLink/SkipLink";
import { Tooltip } from "../../atoms/Tooltip/Tooltip";
import { PageHeader } from "../../molecules/PageHeader/PageHeader";
import { pageHeaderTitleClasses } from "../../molecules/PageHeader/pageHeaderStyles";
import { cn } from "../../../lib/cn";
import { OverlayPanelHeader } from "../Dialog/OverlayPanelHeader";
import {
  overlayPanelBodyScrollClasses,
  overlayPanelFooterDelineatedShellClasses,
  overlayPanelFooterDelineatedInnerClasses,
  overlayPanelFooterHairlineClasses,
  overlayPanelSectionStackClasses,
} from "../Dialog/dialogStyles";
import { Panel } from "../Panel/Panel";
import { Sheet } from "../Sheet/Sheet";
import {
  appShellAsideDockedClasses,
  appShellAsideInsetClasses,
  appShellAsideInsetHeaderClasses,
  appShellInsetRowClasses,
  appShellToolbarClasses,
  appShellBrandClasses,
  appShellCanvasClasses,
  appShellCanvasFlushBelowLgClasses,
  appShellMainClasses,
  appShellMainInScrollerClasses,
  appShellRailClasses,
  appShellRailStripClasses,
  appShellRailSurfaceClasses,
  appShellScrollerClasses,
  appShellHeightClasses,
  appShellRootClasses,
  appShellSheetBodyClasses,
  appShellSidebarBodyClasses,
  appShellSidebarFooterClasses,
  appShellSidebarClasses,
  appShellSurfaceClasses,
  appShellSurfaceFlushBelowLgClasses,
  appShellToggleDesktopClasses,
  appShellToggleMobileClasses,
  type AppShellHeight,
} from "./appShellStyles";

export { appShellHeights, type AppShellHeight } from "./appShellStyles";

/** Layout-only — height and placement of the shell. */
export type AppShellLayoutClassName = string;

export interface AppShellLabels {
  /** Accessible name and tooltip of the collapse toggle while the sidebar is open. */
  collapse: string;
  /** Accessible name and tooltip of the collapse toggle while the sidebar is collapsed. */
  expand: string;
  /** Name of the phone menu button and the **Sheet** title. */
  menu: string;
  /** Default title of the aside **Panel**. */
  aside: string;
  /** The skip link, the first tab stop, which moves focus to the page content. */
  skipToContent: string;
  /** Name of the content rail's landmark (`aside`) and of its **Sheet** below `lg`. */
  rail: string;
}

const DEFAULT_LABELS: AppShellLabels = {
  collapse: "Collapse sidebar",
  expand: "Expand sidebar",
  menu: "Menu",
  aside: "Details",
  skipToContent: "Skip to content",
  rail: "Overview",
};

export const appShellAsideModes = ["overlay", "docked", "inset"] as const;
export type AppShellAsideMode = (typeof appShellAsideModes)[number];

export const appShellMenuButtons = ["icon", "label", "picker"] as const;
export type AppShellMenuButton = (typeof appShellMenuButtons)[number];

export const appShellRailSides = ["start", "end"] as const;
export type AppShellRailSide = (typeof appShellRailSides)[number];

export const appShellRailSurfaces = ["body", "muted"] as const;
export type AppShellRailSurface = (typeof appShellRailSurfaces)[number];

/** What the rail becomes below `lg`. */
export const appShellRailBelowLgModes = ["strip", "sheet", "hidden"] as const;
export type AppShellRailBelowLg = (typeof appShellRailBelowLgModes)[number];

export interface AppShellProps {
  /**
   * Page title — the `h1` in the title bar. Omit it for a shell with no title bar (the page's own
   * content then holds the `h1`); the sidebar toggle lives in the title bar, so a sidebar without a
   * title needs your own control calling `useAppShell().toggleSidebar`.
   */
  title?: string;
  /** Brand row at the top of the sidebar — wordmark or **Avatar** + name. Same 56px band as the title bar. */
  brand?: ReactNode;
  /** Sidebar body — a **NavList**. Omit it for a shell with no sidebar. */
  sidebar?: ReactNode;
  /** Pinned to the bottom of the sidebar and the phone menu while the **NavList** above it scrolls — a **DisplayControls** `controls="theme"` switch, an account row. */
  sidebarFooter?: ReactNode;
  /** Trailing title-bar controls — **Button**, **Avatar**, **MoreMenu** at one cluster tier. */
  header?: ReactNode;
  /** Full-width band under the title bar (a view toolbar). With an inset aside it spans above both. */
  toolbar?: ReactNode;
  /** Right slide-out content, in a non-blocking **Panel**. Omit it for no aside. */
  aside?: ReactNode;
  /** Title of the aside **Panel**. Defaults to `labels.aside`. */
  asideTitle?: ReactNode;
  asideDescription?: ReactNode;
  /** Pinned under the aside's scrolling body (actions that must stay in view, such as Copy and Reset). The **Panel** `footer` in overlay mode. */
  asideFooter?: ReactNode;
  /** Desktop sidebar expanded — controlled. */
  sidebarOpen?: boolean;
  defaultSidebarOpen?: boolean;
  onSidebarOpenChange?: (open: boolean) => void;
  /**
   * `overlay` (default): the aside is a non-blocking **Panel** over the page.
   * `docked`: from `lg` it sits beside the page, which narrows to make room, for controls you use while
   * watching the page change (a font panel). Below `lg` it's the overlay **Panel** either way.
   * `inset`: from `lg` a raised card floating inside the page surface, under the title bar and `toolbar`,
   * 12px from the end and bottom; the page body narrows beside it. Its header is the title bar's 56px band.
   */
  asideMode?: AppShellAsideMode;
  /** Aside open — controlled. */
  asideOpen?: boolean;
  defaultAsideOpen?: boolean;
  onAsideOpenChange?: (open: boolean) => void;
  /**
   * A wide content rail beside the page from `lg` — a profile, a kit, a summary the page works on. Its
   * own landmark (`aside`, named `labels.rail`), full height and sticky, scrolling on its own when taller
   * than the viewport. Sits after the sidebar (`railSide="start"`) or after the page (`end`).
   */
  rail?: ReactNode;
  /** Rail width from `lg`, any CSS length — default `"27.5rem"` (440px). Never more than half the shell. */
  railWidth?: string;
  /** Rail fill: `body` (default — the page background, like the sidebar) or `muted` (`bg-muted-surface`). */
  railSurface?: AppShellRailSurface;
  /** `start` (default — before the page, so the skip link jumps past it) or `end`. */
  railSide?: AppShellRailSide;
  /**
   * Below `lg`: `strip` (default) shows `railStrip` above the page in the rail's place; `sheet` opens the
   * rail in a **Sheet** (`railOpen` or `useAppShell().setRailOpen`), with `railStrip`, if given, above the
   * page as its trigger; `hidden` shows neither.
   */
  railBelowLg?: AppShellRailBelowLg;
  /**
   * The rail's compact form above the page below `lg` — a **StickyHeader** that collapses as the page
   * scrolls (give it `as="aside"` and an `aria-label`: it is the rail's landmark there). It scrolls in
   * the page's scroller, so it can stick.
   */
  railStrip?: ReactNode;
  /** Rail **Sheet** open below `lg` (`railBelowLg="sheet"`) — controlled. */
  railOpen?: boolean;
  defaultRailOpen?: boolean;
  onRailOpenChange?: (open: boolean) => void;
  labels?: Partial<AppShellLabels>;
  /**
   * The phone menu button (below `lg`): `icon` (default); `label`, the icon plus `labels.menu` as visible
   * text ("Patterns"), when the glyph alone wouldn't say what the menu holds; or `picker`, the icon plus the
   * current page (`title`) and a chevron, standing in for the title on phones, when the menu is a list of
   * pages and the button should say which one you're on ("Hero — Feature Center ▾"). With `picker` the
   * `h1` stays in the page for screen readers but is only visible from `lg`.
   */
  menuButton?: AppShellMenuButton;
  /**
   * Shell height: `fill` (default) takes the parent's height — the parent must have one; `viewport` is the
   * dynamic viewport height (`100dvh`), for a shell that is the whole page. Either way the page scrolls inside
   * the shell, so a **StickyHeader** in `railStrip` can stick. Set it here, not with a height in `className`.
   */
  height?: AppShellHeight;
  /**
   * Below `lg`: `true` (default) keeps the page an inset raised card, 8px from the edges; `false` runs it
   * edge to edge — no margin, radius or shadow — so the page (and a `railStrip`) meets both sides of a
   * phone. From `lg` the inset card is the same either way.
   */
  insetBelowLg?: boolean;
  /** Page content. **AppShell.Brand**, **Sidebar**, **Header**, and **Aside** children fill their slots instead. */
  children?: ReactNode;
  className?: AppShellLayoutClassName;
}

interface AppShellSlotProps {
  children?: ReactNode;
}

interface AppShellAsideSlotProps extends AppShellSlotProps {
  title?: ReactNode;
  description?: ReactNode;
}

function AppShellBrand({ children }: AppShellSlotProps) {
  return <>{children}</>;
}

function AppShellSidebar({ children }: AppShellSlotProps) {
  return <>{children}</>;
}

function AppShellSidebarFooter({ children }: AppShellSlotProps) {
  return <>{children}</>;
}

function AppShellHeader({ children }: AppShellSlotProps) {
  return <>{children}</>;
}

function AppShellToolbar({ children }: AppShellSlotProps) {
  return <>{children}</>;
}

function AppShellAside({ children }: AppShellAsideSlotProps) {
  return <>{children}</>;
}

export interface AppShellContextValue {
  /** Desktop sidebar is expanded. */
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  /** Phone menu **Sheet** is open. */
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  asideOpen: boolean;
  setAsideOpen: (open: boolean) => void;
  /** Collapses or expands the sidebar from `lg`; opens or closes the menu below it. */
  toggleSidebar: () => void;
  /** The rail's **Sheet** below `lg` (`railBelowLg="sheet"`) is open. */
  railOpen: boolean;
  setRailOpen: (open: boolean) => void;
}

const AppShellContext = createContext<AppShellContextValue | null>(null);

/** State of the nearest **AppShell** — for a header button that opens the aside. */
export function useAppShell(): AppShellContextValue {
  const context = useContext(AppShellContext);
  if (context == null) {
    throw new Error("useAppShell must be used inside <AppShell>.");
  }
  return context;
}

function useControllableOpen(
  controlled: boolean | undefined,
  defaultValue: boolean,
  onChange: ((open: boolean) => void) | undefined,
): [boolean, (open: boolean) => void] {
  const [inner, setInner] = useState(defaultValue);
  const value = controlled ?? inner;
  const set = useCallback(
    (next: boolean) => {
      if (controlled == null) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, set];
}

const DESKTOP_QUERY = "(min-width: 1024px)";

function isEditable(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && target.isContentEditable;
}

function pickSlots(children: ReactNode) {
  const slots: {
    brand?: ReactNode;
    sidebar?: ReactNode;
    sidebarFooter?: ReactNode;
    header?: ReactNode;
    toolbar?: ReactNode;
    aside?: { title?: ReactNode; description?: ReactNode; children?: ReactNode };
    content: ReactNode[];
  } = { content: [] };

  Children.forEach(children, (child) => {
    if (!isValidElement<AppShellSlotProps & AppShellAsideSlotProps>(child)) {
      if (child != null && child !== false) slots.content.push(child);
      return;
    }
    if (child.type === AppShellBrand) slots.brand = child.props.children;
    else if (child.type === AppShellSidebar) slots.sidebar = child.props.children;
    else if (child.type === AppShellSidebarFooter) slots.sidebarFooter = child.props.children;
    else if (child.type === AppShellHeader) slots.header = child.props.children;
    else if (child.type === AppShellToolbar) slots.toolbar = child.props.children;
    else if (child.type === AppShellAside) slots.aside = child.props;
    else slots.content.push(child);
  });
  return slots;
}

function AppShellRoot({
  title,
  brand: brandProp,
  sidebar: sidebarProp,
  sidebarFooter: sidebarFooterProp,
  header: headerProp,
  toolbar: toolbarProp,
  aside: asideProp,
  asideTitle,
  asideDescription,
  asideFooter,
  sidebarOpen: sidebarOpenProp,
  defaultSidebarOpen = true,
  onSidebarOpenChange,
  asideOpen: asideOpenProp,
  defaultAsideOpen = false,
  onAsideOpenChange,
  asideMode = "overlay",
  rail,
  railWidth = "27.5rem",
  railSurface = "body",
  railSide = "start",
  railBelowLg = "strip",
  railStrip,
  railOpen: railOpenProp,
  defaultRailOpen = false,
  onRailOpenChange,
  menuButton = "icon",
  height = "fill",
  insetBelowLg = true,
  labels: labelsProp,
  children,
  className,
}: AppShellProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const slots = pickSlots(children);
  const brand = brandProp ?? slots.brand;
  const sidebar = sidebarProp ?? slots.sidebar;
  const sidebarFooter = sidebarFooterProp ?? slots.sidebarFooter;
  const header = headerProp ?? slots.header;
  const toolbar = toolbarProp ?? slots.toolbar;
  const aside = asideProp ?? slots.aside?.children;
  const hasSidebar = sidebar != null;
  const hasAside = aside != null;

  const [sidebarOpen, setSidebarOpenState] = useControllableOpen(
    sidebarOpenProp,
    defaultSidebarOpen,
    onSidebarOpenChange,
  );
  const [asideOpen, setAsideOpen] = useControllableOpen(
    asideOpenProp,
    defaultAsideOpen,
    onAsideOpenChange,
  );
  const [railOpen, setRailOpen] = useControllableOpen(railOpenProp, defaultRailOpen, onRailOpenChange);
  const hasRail = rail != null;
  const [menuOpen, setMenuOpen] = useState(false);
  // False on the server and the first paint, so a docked aside starts as the overlay until the query runs.
  const [isDesktop, setIsDesktop] = useState(false);
  // Docked and inset asides wait for the query: rendering the overlay Panel first would differ from the
  // server HTML (a hydration mismatch) and flash an overlay before the aside settles beside the page.
  const [mediaKnown, setMediaKnown] = useState(false);

  const sidebarId = useId();
  const sidebarRef = useRef<HTMLDivElement>(null);
  const desktopToggleRef = useRef<HTMLButtonElement>(null);

  const setSidebarOpen = useCallback(
    (open: boolean) => {
      // Focus inside a column that is about to disappear returns to the toggle.
      if (!open && sidebarRef.current?.contains(document.activeElement)) {
        desktopToggleRef.current?.focus();
      }
      setSidebarOpenState(open);
    },
    [setSidebarOpenState],
  );

  const toggleSidebar = useCallback(() => {
    if (window.matchMedia(DESKTOP_QUERY).matches) {
      setSidebarOpen(!sidebarOpen);
    } else {
      setMenuOpen((open) => !open);
    }
  }, [setSidebarOpen, sidebarOpen]);

  // The rail's Sheet closes too (it is the rail itself from `lg`).
  const setRailSheetClosedRef = useRef(() => {});
  useEffect(() => {
    setRailSheetClosedRef.current = () => {
      if (railOpen) setRailOpen(false);
    };
  }, [railOpen, setRailOpen]);

  // Close the phone menu when the viewport grows past `lg`.
  useEffect(() => {
    const query = window.matchMedia(DESKTOP_QUERY);
    setIsDesktop(query.matches);
    setMediaKnown(true);
    function handleChange(event: MediaQueryListEvent) {
      setIsDesktop(event.matches);
      if (event.matches) {
        setMenuOpen(false);
        setRailSheetClosedRef.current();
      }
    }
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  // Cmd/Ctrl+B — the same toggle as the title-bar button.
  useEffect(() => {
    if (!hasSidebar) return undefined;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.shiftKey) return;
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "b") return;
      if (isEditable(event.target)) return;
      event.preventDefault();
      toggleSidebar();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [hasSidebar, toggleSidebar]);

  const context = useMemo<AppShellContextValue>(
    () => ({
      sidebarOpen,
      setSidebarOpen,
      menuOpen,
      setMenuOpen,
      asideOpen,
      setAsideOpen,
      toggleSidebar,
      railOpen,
      setRailOpen,
    }),
    [asideOpen, menuOpen, railOpen, setAsideOpen, setRailOpen, setSidebarOpen, sidebarOpen, toggleSidebar],
  );

  // A link or button chosen inside the navigation closes the phone menu.
  function handleMenuClick(event: MouseEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    if (target.closest("nav a[href], nav button") != null) setMenuOpen(false);
  }

  const docked = hasAside && (asideMode === "docked" || asideMode === "inset") && isDesktop;
  const inset = docked && asideMode === "inset";
  const asideId = `${sidebarId}-aside`;
  const asideRef = useRef<HTMLElement>(null);
  const asideReturnFocusRef = useRef<HTMLElement | null>(null);

  // Docked: remember what opened the aside, and give focus back there when it closes from inside.
  useEffect(() => {
    if (!docked) return;
    if (asideOpen) {
      asideReturnFocusRef.current = document.activeElement as HTMLElement | null;
    } else {
      asideReturnFocusRef.current = null;
    }
  }, [asideOpen, docked]);

  const dockedAside =
    docked && asideOpen ? (
      <aside
              ref={asideRef}
              id={asideId}
              aria-labelledby={`${asideId}-title`}
              className={inset ? appShellAsideInsetClasses : appShellAsideDockedClasses}
              onKeyDown={(event) => {
                if (event.key === "Escape" && !event.defaultPrevented) {
                  event.preventDefault();
                  closeDockedAside();
                }
              }}
            >
              <div className={overlayPanelSectionStackClasses}>
                <OverlayPanelHeader
                  titleId={`${asideId}-title`}
                  descriptionId={`${asideId}-description`}
                  title={asideTitle ?? slots.aside?.title ?? labels.aside}
                  description={asideDescription ?? slots.aside?.description}
                  closeLabel="Close panel"
                  onClose={closeDockedAside}
                  delineated={!inset}
                  className={inset ? appShellAsideInsetHeaderClasses : undefined}
                />
                <div className={cn(overlayPanelBodyScrollClasses, asideFooter == null && "pb-4")}>{aside}</div>
                {asideFooter != null ? (
                  // The same pinned footer as Panel: a hairline, then the actions, outside the scroll.
                  <footer className={overlayPanelFooterDelineatedShellClasses}>
                    <hr className={overlayPanelFooterHairlineClasses} aria-hidden="true" />
                    <div className={overlayPanelFooterDelineatedInnerClasses}>{asideFooter}</div>
                  </footer>
                ) : null}
              </div>
            </aside>
    ) : null;

  function closeDockedAside() {
    const returnTo = asideReturnFocusRef.current;
    const focusInside = asideRef.current?.contains(document.activeElement) ?? false;
    setAsideOpen(false);
    if (focusInside) {
      if (returnTo?.isConnected) returnTo.focus();
      else document.getElementById(`${sidebarId}-main`)?.focus();
    }
  }

  const railScroller = railStrip != null && railBelowLg !== "hidden";
  const railColumn = hasRail ? (
    <aside
      aria-label={labels.rail}
      className={cn(appShellRailClasses, appShellRailSurfaceClasses[railSurface])}
      style={{ "--app-shell-rail-width": railWidth } as CSSProperties}
    >
      {rail}
    </aside>
  ) : null;

  const desktopLabel = sidebarOpen ? labels.collapse : labels.expand;
  const mainId = `${sidebarId}-main`;
  const brandRow = brand != null ? <div className={appShellBrandClasses}>{brand}</div> : null;
  const footerRow = sidebarFooter != null ? <div className={appShellSidebarFooterClasses}>{sidebarFooter}</div> : null;

  const toggle = hasSidebar ? (
    <Tooltip.Provider>
      <Tooltip>
        <Tooltip.Trigger
          render={
            <IconButton
              ref={desktopToggleRef}
              role="ghost"
              size="sm"
              title=""
              icon={<PanelLeft strokeWidth={2} />}
              aria-label={desktopLabel}
              aria-expanded={sidebarOpen}
              aria-controls={sidebarId}
              aria-keyshortcuts="Control+B Meta+B"
              className={appShellToggleDesktopClasses}
              onClick={() => setSidebarOpen(!sidebarOpen)}
            />
          }
        />
        <Tooltip.Content>
          <span className="inline-flex items-center gap-2">
            {desktopLabel}
            <Kbd size="sm">Ctrl</Kbd>
            <Kbd size="sm">B</Kbd>
          </span>
        </Tooltip.Content>
      </Tooltip>
      {menuButton === "picker" ? (
        <Button
          role="ghost"
          size="sm"
          icon={<PanelLeft strokeWidth={2} />}
          aria-label={`${labels.menu}: ${title}`}
          aria-expanded={menuOpen}
          aria-haspopup="dialog"
          aria-keyshortcuts="Control+B Meta+B"
          // Button's label span may shrink, so the name truncates and the chevron stays on its line.
          className={cn(appShellToggleMobileClasses, "min-w-0 max-w-full [&>span:last-child]:min-w-0")}
          onClick={() => setMenuOpen(true)}
        >
          <span className="flex min-w-0 items-center gap-1">
            <span className="min-w-0 truncate">{title}</span>
            {/* A plain chevron, not `endIcon` (that's the filled square of a menu trigger). */}
            <ChevronDown strokeWidth={2} aria-hidden="true" className="size-4 shrink-0 text-muted" />
          </span>
        </Button>
      ) : menuButton === "label" ? (
        <Button
          role="ghost"
          size="sm"
          icon={<PanelLeft strokeWidth={2} />}
          aria-expanded={menuOpen}
          aria-haspopup="dialog"
          aria-keyshortcuts="Control+B Meta+B"
          className={cn(appShellToggleMobileClasses, "shrink-0")}
          onClick={() => setMenuOpen(true)}
        >
          {labels.menu}
        </Button>
      ) : (
        <IconButton
          role="ghost"
          size="sm"
          icon={<PanelLeft strokeWidth={2} />}
          aria-label={labels.menu}
          aria-expanded={menuOpen}
          aria-haspopup="dialog"
          aria-keyshortcuts="Control+B Meta+B"
          className={appShellToggleMobileClasses}
          onClick={() => setMenuOpen(true)}
        />
      )}
    </Tooltip.Provider>
  ) : null;

  return (
    <AppShellContext.Provider value={context}>
      <div className={cn(appShellRootClasses, appShellHeightClasses[height], className)}>
        <SkipLink target={mainId}>{labels.skipToContent}</SkipLink>
        {hasSidebar ? (
          <div
            ref={sidebarRef}
            id={sidebarId}
            className={cn(appShellSidebarClasses, !sidebarOpen && "lg:!hidden")}
          >
            {brandRow}
            <div className={appShellSidebarBodyClasses}>{sidebar}</div>
            {footerRow}
          </div>
        ) : null}

        {hasRail && railSide === "start" ? railColumn : null}
        <div className={cn(appShellCanvasClasses, !insetBelowLg && appShellCanvasFlushBelowLgClasses)}>
          <div
            data-app-shell-surface=""
            className={cn(appShellSurfaceClasses, !insetBelowLg && appShellSurfaceFlushBelowLgClasses)}
          >
            {title == null ? null : menuButton === "picker" ? (
              // The picker names the page below lg, so the h1 is visible only from lg (screen readers always get it).
              <PageHeader
                variant="app"
                aria-label={title}
                start={
                  <>
                    {toggle}
                    <h1 className={cn(pageHeaderTitleClasses.app, "max-lg:sr-only")}>{title}</h1>
                  </>
                }
                end={header}
              />
            ) : (
              <PageHeader variant="app" title={title} aria-label={title} start={toggle} end={header} />
            )}
            {toolbar != null ? <div className={appShellToolbarClasses}>{toolbar}</div> : null}
            {inset ? (
              <div className={appShellInsetRowClasses}>
                <main id={mainId} tabIndex={-1} className={appShellMainClasses}>
                  {slots.content}
                </main>
                {dockedAside}
              </div>
            ) : railScroller ? (
              // Below `lg` the strip scrolls with the page, in one scroller, so a StickyHeader can stick.
              <div className={appShellScrollerClasses}>
                <div className={appShellRailStripClasses}>{railStrip}</div>
                <main id={mainId} tabIndex={-1} className={appShellMainInScrollerClasses}>
                  {slots.content}
                </main>
              </div>
            ) : (
              <main id={mainId} tabIndex={-1} className={appShellMainClasses}>
                {slots.content}
              </main>
            )}
          </div>
          {docked && !inset ? dockedAside : null}
        </div>
        {hasRail && railSide === "end" ? railColumn : null}

        {hasSidebar ? (
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <Sheet.Content side="start" title={labels.menu}>
              {/* The click handler only closes the menu after a nav choice; it adds no control. */}
              <div className={appShellSheetBodyClasses} onClick={handleMenuClick}>
                {brandRow}
                <div className={appShellSidebarBodyClasses}>{sidebar}</div>
                {footerRow}
              </div>
            </Sheet.Content>
          </Sheet>
        ) : null}

        {hasRail && railBelowLg === "sheet" ? (
          <Sheet open={railOpen} onOpenChange={setRailOpen}>
            <Sheet.Content side={railSide} title={labels.rail}>
              {rail}
            </Sheet.Content>
          </Sheet>
        ) : null}

        {hasAside && !docked && (asideMode === "overlay" || mediaKnown) ? (
          <Panel open={asideOpen} onOpenChange={setAsideOpen}>
            <Panel.Content
              side="end"
              title={asideTitle ?? slots.aside?.title ?? labels.aside}
              description={asideDescription ?? slots.aside?.description}
              footer={asideFooter}
            >
              {aside}
            </Panel.Content>
          </Panel>
        ) : null}
      </div>
    </AppShellContext.Provider>
  );
}

/**
 * App chrome — a sidebar on the page background and the page as an inset, raised surface with a
 * title bar. Below `lg` the sidebar is a start **Sheet**; the optional aside is a non-blocking **Panel**,
 * or with `asideMode="docked"`, from `lg`, a column beside the page.
 */
export const AppShell = Object.assign(AppShellRoot, {
  Brand: AppShellBrand,
  Sidebar: AppShellSidebar,
  SidebarFooter: AppShellSidebarFooter,
  Header: AppShellHeader,
  Toolbar: AppShellToolbar,
  Aside: AppShellAside,
});
