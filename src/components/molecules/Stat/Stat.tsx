import { useDelayedLoading } from "../../../lib/useDelayedLoading";
import {
  Children,
  createContext,
  Fragment,
  isValidElement,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { Badge } from "../../atoms/Badge/Badge";
import { ButtonIcon } from "../../atoms/Button/ButtonIcon";
import { Skeleton } from "../../atoms/Skeleton/Skeleton";
import { cn } from "../../../lib/cn";
import {
  statContentClasses,
  statContentGapClassesFor,
  statContextClassesFor,
  statContextToneClassesFor,
  statGroupGridClasses,
  statIconButtonSize,
  statIconTileClasses,
  statIconTileSizeClasses,
  statLabelClasses,
  statLabelLgClasses,
  statLoadingContextHeight,
  statLoadingLineClasses,
  statLoadingLabelHeights,
  statLoadingValueHeights,
  statShellClasses,
  statShellSizeClasses,
  statShellVariantClasses,
  statTabActionClasses,
  statTabActionPadClasses,
  statTabClasses,
  statTabLabelRowReserveClasses,
  statGroupedLabelClasses,
  statGroupedLabelRowClasses,
  statGroupedTrailClasses,
  statTabListClasses,
  statTabSelectedClasses,
  statTabSeparatorClasses,
  statTabUnselectedClasses,
  statLabelEndClasses,
  statLabelRowClasses,
  statLevelFirstPaintClasses,
  statLabelStartClasses,
  statLabelTrailClasses,
  statStandaloneTrailClasses,
  statDetailClassesFor,
  statDividedActionFocusClasses,
  statDividedActionTapAreaClasses,
  statDividedCell,
  statDividedCellClasses,
  statDividedGroupCornerClasses,
  statDividedNarrowActionClasses,
  statDividedNarrowTabListClasses,
  statDividedLabelClasses,
  statDividedLabelRowGapClasses,
  statDividedTabReserveClasses,
  statDividedTabRowClasses,
  statDividedInlineRowClasses,
  statDividedInlineLabelClasses,
  statDividedInlineAnchorClasses,
  statDividedInlineTrailClasses,
  statDividedLoadingLabelBarClasses,
  statDividedLoadingLinesClasses,
  statDividedLoadingSecondLineClasses,
  statLabelClassesFor,
  statDividedLoadingKnownBarsClasses,
  statDividedLoadingKnownTextClasses,
  statDividedTabActionPadClasses,
  statDividedTabClasses,
  statDividedTabListClasses,
  statDividedTabLoadingClasses,
  statDividedTabUnselectedClasses,
  statGroupDividedGridClasses,
  statTrendBadgeVariant,
  statUnavailableClasses,
  statValueRowClasses,
  statValueSizeClasses,
  type StatContextTone,
  type StatGroupColumns,
  type StatGroupLead,
  type StatGroupVariant,
  type StatLabelTone,
  type StatSize,
  type StatTrendDirection,
  type StatVariant,
} from "./statStyles";

export type {
  StatContextTone,
  StatGroupColumns,
  StatGroupLead,
  StatGroupVariant,
  StatLabelTone,
  StatSize,
  StatTrendDirection,
  StatVariant,
} from "./statStyles";
export {
  statContextTones,
  statGroupColumns,
  statGroupGridClasses,
  statGroupVariants,
  statLabelTones,
  statSizes,
  statTrendDirections,
  statVariants,
} from "./statStyles";

/** Layout-only — grid width, margin; not for re-theming the tile shell. */
export type StatLayoutClassName = string;

export interface StatTrend {
  /** Trend copy — e.g. `+2.1%` or `-0.8%`. */
  value: string;
  /** `up` / `down` tint the badge. `neutral` and `flat` stay muted. */
  direction?: StatTrendDirection;
  /** Optional tooltip on the trend badge. Visible "vs" copy belongs on `context`. */
  label?: string;
}

/** Replaces the figure when the metric source is not wired. */
export interface StatUnavailable {
  /** Stand-in for the figure. Default `Not connected`. */
  label?: string;
  /** Why the figure is missing — visible under the stand-in. */
  reason: string;
}

/**
 * Other attributes (`id`, `data-*`, `aria-*`) land on the root, so a page can anchor, test or
 * choreograph a figure without a wrapper.
 */
export interface StatProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "className"> {
  /** Metric name — e.g. Followers, ER, Reach. */
  label: string;
  /** Headline figure — pre-formatted string or number. */
  value: ReactNode;
  /** Compact delta — **Badge** `emphasis="muted"` in the value row. */
  trend?: StatTrend;
  /**
   * Visible secondary line under the figure — e.g. `vs $14,850` or `of $1M goal`.
   * Tabular figures. Hidden while `unavailable` is set (the reason takes this line).
   */
  context?: ReactNode;
  /**
   * The ink of `context`: `neutral` (default, the muted caption), `success` (a change for the better) or
   * `destructive` (a change for the worse). The same names as **Badge** `variant`. Not tied to
   * `trend.direction`: a fall can be neutral. Colour is never the only signal; keep the sign in the text
   * ("+38%", "−0.4 pts"), which is what a screen reader hears.
   */
  contextTone?: StatContextTone;
  /**
   * The label's ink: `muted` (default, the secondary text colour) or `primary` (the text colour), at the same
   * size and weight — 14px medium for `lg` and `xl`.
   */
  labelTone?: StatLabelTone;
  /**
   * One tabular line under the figure — for example "3 new" or "vs last scan".
   * Hidden while `loading` or `unavailable`.
   */
  detail?: ReactNode;
  /**
   * In a `divided` **Stat.Group**: this cell's lines under the figure while loading, in place of the group's
   * `loadingLines` — for the one tile whose line wraps. Cells in a visual row share the tallest height, so one
   * tile per row is enough.
   */
  loadingLines?: StatGroupLoadingLines;
  /** Leading tile — pass a Lucide glyph. Composed with **ButtonIcon**. */
  icon?: ReactNode;
  /** Label-row action — pass **Button** `size="sm"` (e.g. View details). */
  action?: ReactNode;
  /** Replaces the figure and hides `trend`, `context`, and `detail` when the source is not wired. */
  unavailable?: StatUnavailable;
  /** Leading slot — inline with the label row, after `icon`. */
  start?: ReactNode;
  /** Trailing slot — inline with the label row, before `action`. */
  end?: ReactNode;
  size?: StatSize;
  /**
   * The frame. `tile` (default): the bordered metric tile. `plain`: the figure alone, when the
   * surface around it is the frame (a card, a band, a picture). `ruled`: a hairline above, for
   * editorial figure rows.
   */
  variant?: StatVariant;
  /** Skeleton label + value — sets `aria-busy` on the tile. */
  loading?: boolean;
  className?: StatLayoutClassName;
}

/** Other attributes (`id`, `data-*`) land on the grid. */
export interface StatGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "className"> {
  children: ReactNode;
  /** Landmark label when the group summarizes a dashboard region — e.g. Insights metrics. */
  "aria-label"?: string;
  /** Desktop column count — mobile stays 2-up. Default `4`. */
  columns?: StatGroupColumns;
  /**
   * The selected **Stat.Tab** (its `tabValue`). With **Stat.Tab** children the group holds one
   * `tablist`, named by `aria-label`; plain **Stat** tiles stay outside it.
   */
  value?: string;
  /** Called with a tab's `tabValue` when it is clicked or reached with the arrow keys, Home or End. */
  onValueChange?: (value: string) => void;
  /**
   * A row without **Stat.Tab** laid out the way a row with tabs is: label rows share the tallest one's
   * height per visual row (so values line up), labels stop at two lines, and an `action` overhangs into
   * the tile's padding instead of taking room from the label. Default `false` (each tile on its own).
   * A group with tabs is always aligned.
   */
  aligned?: boolean;
  /**
   * The frame of the row. `grid` (default): separate tiles with a gap. `divided`: one ruled row — no gap,
   * a hairline between columns and between rows, a rule under the row, each cell padded to the card inset
   * (16px in a layout **Card**) — for a header set flush in a **Card** as its first **Card.Media**. The
   * group draws the cells, so leave each tile's `variant` out. In a `divided` row a **Stat.Tab** may sit in
   * any column between plain tiles, the selected tab's bar sits on the rule, unselected tabs show no bar at
   * rest, the focus ring is inset, labels line up as with `aligned`, and a loading plain tile holds the
   * same three lines as a loading tab.
   */
  variant?: StatGroupVariant;
  /**
   * `divided` rows: how many lines under the figure each loading cell holds — `1` (default), `2`, or `0` (none: a
   * tile whose loaded form has no line under the figure; set it on that **Stat** / **Stat.Tab**), or per width
   * (`{ base: 2, lg: 1 }`: two below lg, one from lg). Set it to the most lines the loaded row's line under the figure
   * takes at that width (a context that wraps), so the loading row is the loaded row's height and Refresh does not
   * move the page. Cells in a visual row always share the tallest one's height.
   */
  loadingLines?: StatGroupLoadingLines;
  /**
   * `divided` rows below lg: `"full"` puts the first cell across the whole first row (the lead figure,
   * Followers) and the rest two across under it, with the hairlines drawn for that layout. From lg the row is
   * `columns` across, unchanged. Default: two across from the first cell.
   */
  lead?: StatGroupLead;
  className?: StatLayoutClassName;
}

/**
 * Lines under the figure a loading `divided` cell holds: one number, or per width (`base` below lg, `lg` from lg).
 * `0` holds none — for a tile whose loaded form has no line under the figure.
 */
export type StatGroupLoadingLines = 0 | 1 | 2 | { base?: 0 | 1 | 2; lg?: 0 | 1 | 2 };

/** The custom properties a `divided` cell's second loading line reads (`statDividedLoadingSecondLineClasses`). */
function statLoadingLineVars(loadingLines: StatGroupLoadingLines): CSSProperties {
  const lines = typeof loadingLines === "number" ? { base: loadingLines, lg: loadingLines } : loadingLines;
  const base = lines.base ?? 1;
  const lg = lines.lg ?? lines.base ?? 1;
  return {
    "--stat-line-2": base === 2 ? "flex" : "none",
    "--stat-line-2-lg": lg === 2 ? "flex" : "none",
    // Only a `0` sets the first line's variables, so every other cell's inline style stays as it was.
    ...(base === 0 || lg === 0
      ? { "--stat-line-1": base === 0 ? "none" : "flex", "--stat-line-1-lg": lg === 0 ? "none" : "flex" }
      : {}),
  } as CSSProperties;
}

function StatTrendBadge({ trend }: { trend: StatTrend }) {
  const direction = trend.direction ?? "neutral";

  return (
    <span title={trend.label}>
      <Badge size="sm" emphasis="muted" variant={statTrendBadgeVariant(direction)}>
        {trend.value}
      </Badge>
    </span>
  );
}

function StatLoadingContent({
  size,
  index = 0,
  lines = false,
  cell,
}: {
  size: StatSize;
  index?: number;
  /** Tab tiles: each bar sits in the line box its text takes once loaded, plus the line under the figure. */
  lines?: boolean;
  /**
   * A `divided` cell: its label (laid out invisibly), whether it keeps room for an info button, and the line under
   * the figure when it is already known (Refresh) — laid out invisibly too, so the bars wrap as the text does.
   */
  cell?: { label: string; reserve: boolean; context?: ReactNode };
}) {
  if (cell != null) {
    const line = statDetailClassesFor(size);
    return (
      <>
        <div
          className={cn(statGroupedLabelRowClasses, cell.reserve && cn(statTabLabelRowReserveClasses, statDividedTabReserveClasses))}
          data-stat-label-row
        >
          <span className={cn(statLabelClassesFor(size), statGroupedLabelClasses, statDividedLabelClasses, "relative")}>
            <span className={statDividedLoadingKnownTextClasses} aria-hidden>
              {cell.label}
            </span>
            <span className={statDividedLoadingLabelBarClasses}>
              <Skeleton width="45%" height="0.75em" radius="inner" index={index} />
            </span>
          </span>
        </div>
        <div className={cn(statValueSizeClasses[size], statLoadingLineClasses)}>
          <Skeleton width="70%" height="0.8em" radius="inner" index={index + 1} />
        </div>
        {cell.context != null ? (
          <div className={line}>
            <span className="relative inline-block max-w-full align-top">
              <span className={statDividedLoadingKnownTextClasses} aria-hidden>
                {cell.context}
              </span>
              <span className={statDividedLoadingKnownBarsClasses}>
                <Skeleton width="100%" height="100%" radius="inner" index={index + 2} />
              </span>
            </span>
          </div>
        ) : (
        <div className={statDividedLoadingLinesClasses}>
          <div className={cn(line, statLoadingLineClasses)}>
            <Skeleton width="40%" height="0.75em" radius="inner" index={index + 2} />
          </div>
          {/* The wrapper owns `display` (the line itself is `flex`), from `loadingLines` on the group. */}
          <div className={statDividedLoadingSecondLineClasses}>
            <div className={cn(line, statLoadingLineClasses)}>
              <Skeleton width="25%" height="0.75em" radius="inner" index={index + 3} />
            </div>
          </div>
        </div>
        )}
      </>
    );
  }
  const label = (
    <Skeleton width="45%" height={statLoadingLabelHeights[size]} radius="inner" index={index} />
  );
  const value = (
    <Skeleton width="70%" height={statLoadingValueHeights[size]} radius="inner" index={index + 1} />
  );
  const third = <Skeleton width="40%" height={statLoadingContextHeight} radius="inner" index={index + 2} />;

  if (lines) {
    return (
      <>
        <div className={cn(large(size) ? statLabelLgClasses : statLabelClasses, statLoadingLineClasses)}>
          {label}
        </div>
        <div className={cn(statValueSizeClasses[size], statLoadingLineClasses)}>{value}</div>
        <div className={cn(statDetailClassesFor(size), statLoadingLineClasses)}>{third}</div>
      </>
    );
  }

  return (
    <>
      {label}
      {value}
      {large(size) ? third : null}
    </>
  );
}

interface StatBodyProps {
  label: string;
  value: ReactNode;
  trend?: StatTrend;
  context?: ReactNode;
  contextTone?: StatContextTone;
  labelTone?: StatLabelTone;
  detail?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  unavailable?: StatUnavailable;
  start?: ReactNode;
  end?: ReactNode;
  size: StatSize;
  loading: boolean;
  /** Tab tiles: commas between the parts of the name, and the room the action takes outside the tab. */
  tab?: { detailId: string; reserveAction: boolean; hasAction: boolean };
  /** In a **Stat.Group** row with tabs: top-aligned label row, two-line labels, the overhanging action. */
  grouped?: boolean;
  /** A cell of a `divided` **Stat.Group**. */
  cell?: boolean;
}

/** `lg` and `xl` share the sentence-case label, the wider content gap and the third loading line. */
function large(size: StatSize) {
  return size === "lg" || size === "xl";
}

/** Zero-size comma, so a tab's name reads "Daily reach, 61.4K, +38% vs previous". */
function StatTabSeparator() {
  return (
    <span className={statTabSeparatorClasses} data-stat-sep>
      ,
    </span>
  );
}

/** The label with the button's room after its last word; `together` keeps that word and the button on one line. */
function InlineLabel({ label, together, after }: { label: string; together: boolean; after: ReactNode }) {
  const cut = label.trimEnd().lastIndexOf(" ");
  const head = cut < 0 ? "" : label.slice(0, cut + 1);
  const last = cut < 0 ? label : label.slice(cut + 1);
  return (
    <>
      {head}
      {together ? (
        <span className="whitespace-nowrap">
          {last}
          {after}
        </span>
      ) : (
        <>
          {last}
          {after}
        </>
      )}
    </>
  );
}

/**
 * Whether this environment can measure a `divided` label: a DOM without layout (jsdom in an app's unit tests) may
 * lack any of these, and the label then keeps its default layout.
 */
function canMeasureLabels(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof NodeFilter !== "undefined" &&
    typeof document.createTreeWalker === "function" &&
    typeof document.createRange === "function" &&
    typeof Range !== "undefined" &&
    typeof Range.prototype.getClientRects === "function" &&
    typeof window.matchMedia === "function" &&
    typeof ResizeObserver === "function" &&
    typeof requestAnimationFrame === "function"
  );
}

/** Whether a tab's placed info button can be found and followed (`CSS.escape`, a ResizeObserver, frames). */
function canPlaceTabAction(): boolean {
  return (
    typeof CSS !== "undefined" &&
    typeof CSS.escape === "function" &&
    typeof ResizeObserver === "function" &&
    typeof requestAnimationFrame === "function"
  );
}

/** The widest word in an element's text (its min-content width for plain text), skipping a button inside it. */
function widestWord(element: HTMLElement): { widest: number; last: number } {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) =>
      node.parentElement?.closest("[data-stat-inline-trail], [data-stat-sep]") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  });
  let widest = 0;
  let last = 0;
  for (let node = walker.nextNode(); node != null; node = walker.nextNode()) {
    const text = node as Text;
    const pattern = /\S+/g;
    for (let match = pattern.exec(text.data); match != null; match = pattern.exec(text.data)) {
      const range = document.createRange();
      range.setStart(text, match.index);
      range.setEnd(text, match.index + match[0].length);
      // Summed over its lines: a word broken over two lines (inline, wider than the line) still measures whole, so
      // the layout never flips back to `corner` on a part of it. One width per line: on the last line of a clamped
      // label Chromium reports the same word twice, and counted double it would swing between the layouts for good.
      const lines = new Map<number, number>();
      for (const rect of range.getClientRects()) lines.set(rect.top, Math.max(lines.get(rect.top) ?? 0, rect.width));
      const width = [...lines.values()].reduce((sum, w) => sum + w, 0);
      widest = Math.max(widest, width);
      last = width;
    }
  }
  return { widest, last };
}

/** One rem in px: the glyph, the gap and the circle are rem sizes, so they grow with the browser's text size. */
function rootRem() {
  return Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
}

/** The info button's room beside a `divided` label: its 16px glyph and the gap (8px, 4px below `sm`). */
function dividedActionRoom(gapOnly = false) {
  const rem = rootRem();
  const gap = (window.matchMedia("(width < 40rem)").matches ? 0.25 : 0.5) * rem;
  return gapOnly ? gap : rem + gap;
}

type DividedLabelMode = "corner" | "inline" | "inline-break";

/**
 * A `divided` cell's label row: `corner` (the button at the row's top-end), `inline` (the longest word doesn't fit
 * beside it: the button follows the last word on its line) or `inline-break` (the last word and the button don't fit
 * one line: the button follows on the next). A tab's placed button is moved onto the room after the last word.
 */
function useDividedLabelLayout(enabled: boolean) {
  const rowRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [mode, setMode] = useState<DividedLabelMode>("corner");
  /** Whether the label has been measured at least once (false in the server render and the first paint). */
  const [measured, setMeasured] = useState(false);

  useLayoutEffect(() => {
    const row = rowRef.current;
    const label = labelRef.current;
    if (!enabled || row == null || label == null || !canMeasureLabels()) {
      setMode("corner");
      return undefined;
    }
    const measure = () => {
      setMeasured(true);
      const box = row.getBoundingClientRect();
      const { widest, last } = widestWord(label);
      if (widest + dividedActionRoom() <= box.width + 0.5) {
        setMode("corner");
        return;
      }
      // The last word and the button share a line while the button's 36px circle (10px past its glyph) stays
      // inside the cell's padding. Sizes in rem: at 200% text the glyph is 32px.
      const cellBox = row.closest("article, [role='tab']")?.getBoundingClientRect() ?? box;
      const rtl = getComputedStyle(row).direction === "rtl";
      const rem = rootRem();
      const spare = Math.max(0, (rtl ? box.left - cellBox.left : cellBox.right - box.right) - 0.625 * rem);
      setMode(last + 1.25 * rem <= box.width + spare + 0.5 ? "inline" : "inline-break");
    };
    measure();
    // Next frame: a mode change resizes the row, so measuring inside the observer would loop.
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
  }, [enabled]);

  // A tab's info button is placed over its cell's corner, outside the tab: move its glyph onto the anchor.
  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!canPlaceTabAction()) return undefined;
    const tabElement = row?.closest<HTMLElement>("[role='tab']");
    const value = tabElement?.dataset.value;
    const placed =
      value == null
        ? null
        : row?.closest("[data-variant='divided']")?.querySelector<HTMLElement>(`[data-stat-tab-action="${CSS.escape(value)}"]`);
    if (placed == null) return undefined;
    const place = () => {
      placed.style.translate = "";
      const anchor = anchorRef.current;
      const glyph = placed.querySelector("svg");
      if (mode === "corner" || anchor == null || glyph == null) return;
      const to = anchor.getBoundingClientRect();
      const from = glyph.getBoundingClientRect();
      const rtl = getComputedStyle(row!).direction === "rtl";
      const dx = rtl ? to.right - from.right : to.left - from.left;
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      placed.style.translate = `${Math.round(dx * 2) / 2}px ${Math.round(dy * 2) / 2}px`;
    };
    place();
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    });
    observer.observe(row!);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      placed.style.translate = "";
    };
  }, [mode]);

  return { rowRef, labelRef, anchorRef, mode, measured };
}

/**
 * Plain **Stat** tiles side by side (siblings in one grid or flex row) stretched to one height: each label row takes
 * a bottom margin up to the tallest label row of its row, so the figures are level when one label wraps and the next
 * doesn't. Tiles alone, tiles of different heights (not stretched) and rows whose label rows match are untouched.
 */
function levelStandaloneRows(parent: Element) {
  const tiles = [...parent.children].filter((child): child is HTMLElement =>
    child instanceof HTMLElement && child.hasAttribute("data-stat-level"),
  );
  // The first-paint CSS (`statLevelFirstPaintClasses`) steps aside: the margin below is measured from natural rows.
  for (const tile of tiles) tile.setAttribute("data-stat-measured", "");
  const rows = tiles.map((tile) => tile.querySelector<HTMLElement>(":scope > div > [data-stat-level-row]"));
  for (const row of rows) if (row != null) row.style.marginBottom = "";
  const lines = new Map<number, number[]>();
  tiles.forEach((tile, index) => {
    if (rows[index] == null) return;
    const top = Math.round(tile.getBoundingClientRect().top);
    lines.set(top, [...(lines.get(top) ?? []), index]);
  });
  for (const members of lines.values()) {
    if (members.length < 2) continue;
    const heights = members.map((index) => tiles[index]!.getBoundingClientRect().height);
    if (Math.max(...heights) - Math.min(...heights) > 0.5) continue;
    const rowHeights = members.map((index) => rows[index]!.getBoundingClientRect().height);
    const tallest = Math.max(...rowHeights);
    members.forEach((index, at) => {
      const spare = tallest - rowHeights[at]!;
      if (spare > 0.5) rows[index]!.style.marginBottom = `${spare}px`;
    });
  }
}

function useLevelStandaloneRow(enabled: boolean) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const tile = ref.current;
    const parent = tile?.parentElement;
    if (!enabled || tile == null || parent == null || typeof ResizeObserver === "undefined") return undefined;
    let frame = 0;
    const level = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => levelStandaloneRows(parent));
    };
    levelStandaloneRows(parent);
    // The parent's width (a new column count) and this tile's height (its text, the font) both move the rows.
    const observer = new ResizeObserver(level);
    observer.observe(parent);
    observer.observe(tile);
    // Its label row too: when the info button moves into the label the row can get shorter while the room under it
    // still holds the tiles' height, so nothing else would report it. The room is a margin, not part of this size.
    const labelRow = tile.querySelector("[data-stat-level-row]");
    if (labelRow != null) observer.observe(labelRow);
    void document.fonts?.ready.then(level);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      const row = tile.querySelector<HTMLElement>("[data-stat-level-row]");
      if (row != null) row.style.marginBottom = "";
      tile.removeAttribute("data-stat-measured");
    };
  }, [enabled]);
  return ref;
}

function StatBody({
  label,
  value,
  trend,
  context,
  contextTone = "neutral",
  labelTone = "muted",
  detail,
  icon,
  action,
  unavailable,
  start,
  end,
  size,
  loading,
  tab,
  grouped = false,
  cell = false,
}: StatBodyProps) {
  const skeletonShown = useDelayedLoading(loading);
  // Tabs, and every cell of a `divided` row: the skeleton holds the loaded line boxes, so the row lines up.
  const loadingLines = tab != null || cell;
  const trail = end != null || action != null;
  // A `divided` cell with an info button (no icon or `start`): when its longest word doesn't fit beside the
  // button, the button follows the label's last word instead (`inline`), so a word never splits.
  // A standalone tile (no group, no tab) takes the same layout: its label never runs under the button.
  const standalone = !grouped && !cell && tab == null;
  const inlineCapable =
    (cell || standalone) && icon == null && start == null && (tab != null ? tab.reserveAction : action != null);
  const labelLayout = useDividedLabelLayout(inlineCapable && !loading);
  const inline = labelLayout.mode !== "corner";
  const sep = tab != null ? <StatTabSeparator /> : null;

  return (
    <div className={cn(statContentClasses, statContentGapClassesFor(size))}>
      {loading ? (
        // Loading states Y7: the skeleton keeps its room at once, and shows after 400ms.
        <div
          className={cn(
            "transition-opacity",
            loadingLines && cn(statContentClasses, statContentGapClassesFor(size)),
            skeletonShown ? "opacity-100" : "opacity-0",
          )}
        >
          <StatLoadingContent
            size={size}
            lines={loadingLines}
            cell={
              cell
                ? { label, reserve: tab != null ? tab.hasAction : action != null, context: unavailable == null ? context : undefined }
                : undefined
            }
          />
        </div>
      ) : (
        <>
          <div
            ref={labelLayout.rowRef}
            className={cn(
              inline ? statDividedInlineRowClasses : grouped ? statGroupedLabelRowClasses : statLabelRowClasses,
              !inline && tab?.reserveAction && statTabLabelRowReserveClasses,
              cell && tab?.reserveAction && statDividedTabRowClasses,
              !inline && cell && (tab?.reserveAction ? statDividedTabReserveClasses : statDividedLabelRowGapClasses),
            )}
            data-stat-label-row={grouped || undefined}
            data-stat-level-row={!grouped && !cell ? "" : undefined}
            data-stat-label-inline={inline || undefined}
          >
            {icon != null ? (
              <span className={cn(statIconTileClasses, statIconTileSizeClasses[size])}>
                <ButtonIcon size={statIconButtonSize[size]}>{icon}</ButtonIcon>
              </span>
            ) : null}
            {start != null ? <div className={statLabelStartClasses}>{start}</div> : null}
            <span
              ref={labelLayout.labelRef}
              className={cn(
                statLabelClassesFor(size, labelTone),
                grouped && !inline && statGroupedLabelClasses,
                // A standalone label takes the longest-word floor once measured: before that (the server render, the
                // first paint) it shrinks beside the button as it always has, so its height is the one measuring keeps
                // and figures levelled in the first paint don't move after mount.
                (cell || (standalone && action != null && labelLayout.measured)) && !inline && statDividedLabelClasses,
                inline && statDividedInlineLabelClasses,
              )}
            >
              {inline ? (
                <InlineLabel
                  label={label}
                  together={labelLayout.mode === "inline"}
                  after={
                    tab != null ? (
                      <span ref={labelLayout.anchorRef} className={statDividedInlineAnchorClasses} aria-hidden />
                    ) : (
                      <span className={cn(statDividedInlineTrailClasses, statDividedActionTapAreaClasses, statDividedActionFocusClasses)} data-stat-inline-trail>
                        {end}
                        {action}
                      </span>
                    )
                  }
                />
              ) : (
                label
              )}
              {sep}
            </span>
            {trail && !inline ? (
              <div
                className={cn(
                  action != null
                    ? grouped
                      ? statGroupedTrailClasses
                      : cell
                        ? statLabelTrailClasses
                        : statStandaloneTrailClasses
                    : statLabelEndClasses,
                  // The 44px touch layer: a divided cell, and a standalone Stat (its label row is the button's height, so
                  // the layer stays clear of the label and the value). A grid cell's trail overhangs its label, so not there.
                  (cell || !grouped) && action != null && statDividedActionTapAreaClasses,
                  cell && action != null && statDividedActionFocusClasses,
                  // A plain tile's info button stays on the label's first line when the label wraps.
                  !grouped && !cell && action != null && icon == null && start == null && "self-start",
                )}
              >
                {end}
                {action}
              </div>
            ) : null}
          </div>
          {unavailable != null ? (
            <>
              <p className={statUnavailableClasses}>
                {unavailable.label ?? "Not connected"}
                {sep}
              </p>
              <p className={statContextClassesFor(size)}>{unavailable.reason}</p>
            </>
          ) : (
            <>
              <div className={statValueRowClasses}>
                <span className={statValueSizeClasses[size]}>
                  {value}
                  {trend != null || context != null ? sep : null}
                </span>
                {trend != null ? <StatTrendBadge trend={trend} /> : null}
                {trend != null && context != null ? sep : null}
              </div>
              {context != null ? (
                <p className={statContextToneClassesFor(size, contextTone)} data-tone={contextTone === "neutral" ? undefined : contextTone}>
                  {context}
                </p>
              ) : null}
              {detail != null ? (
                <p
                  className={statDetailClassesFor(size)}
                  id={tab?.detailId}
                  // A tab's detail is its description (aria-describedby), not part of its name.
                  aria-hidden={tab != null ? true : undefined}
                >
                  {detail}
                </p>
              ) : null}
            </>
          )}
        </>
      )}
    </div>
  );
}

function StatRoot({
  label,
  value,
  trend,
  context,
  contextTone,
  labelTone,
  detail,
  icon,
  action,
  unavailable,
  start,
  end,
  size = "sm",
  variant = "tile",
  loading = false,
  loadingLines,
  className,
  style,
  "aria-label": ariaLabel,
  ...props
}: StatProps) {
  // In a row with tabs, or an `aligned` group, a plain tile lines up with the row (label row, two-line
  // label, action overhang).
  const inTabRow = useContext(StatGroupContext) != null;
  const aligned = useContext(StatGroupAlignedContext);
  const cell = useContext(StatCellContext);
  const grouped = inTabRow || aligned || cell != null;
  const levelRef = useLevelStandaloneRow(!grouped && !loading);

  return (
    <article
      {...props}
      ref={levelRef}
      data-stat-level={!grouped && !loading ? "" : undefined}
      style={cell != null ? { ...cell.style, ...(loadingLines != null && statLoadingLineVars(loadingLines)), ...style } : style}
      className={
        cell != null
          ? cn(statShellClasses, statShellSizeClasses.plain[size], statDividedCellClasses, cell.className, className)
          : cn(
              statShellClasses,
              statShellVariantClasses[variant],
              statShellSizeClasses[variant][size],
              !grouped && !loading && statLevelFirstPaintClasses,
              className,
            )
      }
      data-variant={variant}
      aria-busy={loading || undefined}
      aria-label={loading ? label : ariaLabel}
    >
      <StatBody
        label={label}
        value={value}
        trend={trend}
        context={context}
        contextTone={contextTone}
        labelTone={labelTone}
        detail={detail}
        icon={icon}
        action={action}
        unavailable={unavailable}
        start={start}
        end={end}
        size={size}
        loading={loading}
        grouped={grouped}
        cell={cell != null}
      />
    </article>
  );
}

/**
 * A metric tile that is also a tab: it selects the panel under the row (a chart). Render it as a direct
 * child of **Stat.Group** with `value` / `onValueChange`; every **Stat.Tab** in the group joins one
 * `tablist`, plain **Stat** tiles stay outside it.
 */
export interface StatTabProps
  extends Omit<StatProps, "aria-label" | "role" | "tabIndex" | "onClick" | "onKeyDown" | "id"> {
  /** This tab's value, matched against **Stat.Group** `value`. */
  tabValue: string;
  /** ID of the panel this tab controls (`aria-controls`). The app renders the panel with `role="tabpanel"`. */
  panelId?: string;
  /** ID of the tab element — for the panel's `aria-labelledby`. Generated when omitted. */
  id?: string;
  /**
   * Info button (an **IconButton** `size="sm"`, or a **Tooltip** trigger around one). A button can't sit
   * inside a tab, so it renders after the tablist as its own Tab stop, placed over the tile's top-end
   * corner; the label row keeps that corner free.
   */
  action?: ReactNode;
  /** Not interactive inside a tab — put buttons in `action`. */
  end?: ReactNode;
  disabled?: boolean;
}

interface StatGroupContextValue {
  value: string | undefined;
  select: (value: string, focus: boolean) => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>, value: string) => void;
  register: (value: string, node: HTMLButtonElement | null) => void;
}

const StatGroupContext = createContext<StatGroupContextValue | null>(null);

/** True inside a **Stat.Group** `aligned` row without tabs. */
const StatGroupAlignedContext = createContext(false);

/** A child's cell in a `divided` **Stat.Group**: its placement (CSS variables) and its hairlines. */
interface StatCell {
  style: CSSProperties;
  className: string;
  /** A tab's focus ring corners. */
  ringClassName: string;
}

const StatCellContext = createContext<StatCell | null>(null);

function StatTab({
  tabValue,
  panelId,
  id,
  label,
  value,
  trend,
  context,
  contextTone,
  labelTone,
  detail,
  icon,
  action,
  unavailable,
  start,
  end,
  size = "sm",
  variant = "tile",
  loading = false,
  loadingLines,
  disabled,
  className,
  style,
  ...props
}: StatTabProps) {
  const group = useContext(StatGroupContext);
  const cell = useContext(StatCellContext);
  if (group == null) {
    throw new Error("[WMDS Stat] Stat.Tab must be a direct child of Stat.Group with value and onValueChange.");
  }
  const autoId = useId();
  const detailId = `${autoId}-detail`;
  const selected = group.value === tabValue;
  const describedBy = detail != null && !loading && unavailable == null ? detailId : undefined;

  return (
    <button
      {...props}
      ref={(node) => group.register(tabValue, node)}
      id={id ?? `${autoId}-tab`}
      type="button"
      role="tab"
      aria-selected={selected}
      aria-controls={panelId}
      aria-describedby={describedBy}
      aria-busy={loading || undefined}
      aria-label={loading ? label : undefined}
      tabIndex={selected ? 0 : -1}
      disabled={disabled}
      style={cell != null ? { ...cell.style, ...(loadingLines != null && statLoadingLineVars(loadingLines)), ...style } : style}
      className={
        cell != null
          ? cn(
              statShellClasses,
              statShellSizeClasses.plain[size],
              statDividedCellClasses,
              cell.className,
              statDividedTabClasses,
              cell.ringClassName,
              selected ? statTabSelectedClasses : statDividedTabUnselectedClasses,
              loading && statDividedTabLoadingClasses,
              className,
            )
          : cn(
              statShellClasses,
              statShellVariantClasses[variant],
              statShellSizeClasses[variant][size],
              statTabClasses,
              selected ? statTabSelectedClasses : statTabUnselectedClasses,
              className,
            )
      }
      data-variant={variant}
      data-value={tabValue}
      data-selected={selected || undefined}
      onClick={() => group.select(tabValue, false)}
      onKeyDown={(event) => group.onKeyDown(event, tabValue)}
    >
      <StatBody
        label={label}
        value={value}
        trend={trend}
        context={context}
        contextTone={contextTone}
        labelTone={labelTone}
        detail={detail}
        icon={icon}
        unavailable={unavailable}
        start={start}
        end={end}
        size={size}
        loading={loading}
        tab={{ detailId, reserveAction: action != null && !loading, hasAction: action != null }}
        grouped
        cell={cell != null}
      />
    </button>
  );
}

/** Children in order, with fragments opened — so `<>{tabs}</>` still finds each **Stat.Tab**. */
function flattenChildren(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flattenChildren(child.props.children)
      : [child],
  );
}

function isStatTab(child: ReactNode): child is ReactElement<StatTabProps> {
  return isValidElement<StatTabProps>(child) && child.type === StatTab;
}

/** Where tab `index` sits in a grid of `columns` — 1-based CSS line numbers. */
function cellOf(index: number, columns: number) {
  return { column: (index % columns) + 1, row: Math.floor(index / columns) + 1 };
}

function StatGroup({
  children,
  "aria-label": ariaLabel,
  columns = 4,
  value,
  onValueChange,
  aligned = false,
  variant = "grid",
  loadingLines = 1,
  lead,
  className,
  style,
  ...props
}: StatGroupProps) {
  const items = flattenChildren(children);
  const tabs = items.filter(isStatTab);
  const rest = items.filter((child) => !isStatTab(child));
  const tabRefs = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocus = useRef<string | null>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const hasTabs = tabs.length > 0;

  // Rows with tabs, and `aligned` rows: every label row in a visual row takes the tallest one's height, so a label that wraps
  // to two lines does not push its value below the neighbour's. Re-measured when the group or a label resizes.
  useLayoutEffect(() => {
    const group = groupRef.current;
    if (group == null) return;
    if (!hasTabs && !aligned && variant !== "divided") {
      // Turned off: drop heights a previous pass set.
      for (const row of group.querySelectorAll<HTMLElement>("[data-stat-label-row]")) row.style.minHeight = "";
      return;
    }
    const equalize = () => {
      const rows = [...group.querySelectorAll<HTMLElement>("[data-stat-label-row]")];
      for (const row of rows) row.style.minHeight = "";
      const byTop = new Map<number, HTMLElement[]>();
      for (const row of rows) {
        const top = Math.round(row.getBoundingClientRect().top);
        byTop.set(top, [...(byTop.get(top) ?? []), row]);
      }
      for (const line of byTop.values()) {
        if (line.length < 2) continue;
        const tallest = Math.max(...line.map((row) => row.getBoundingClientRect().height));
        for (const row of line) row.style.minHeight = `${tallest}px`;
      }
    };
    equalize();
    if (typeof ResizeObserver !== "function") return undefined;
    // The group's width, and each label's own size (a web font arriving re-wraps a label).
    const observer = new ResizeObserver(equalize);
    observer.observe(group);
    for (const label of group.querySelectorAll("[data-stat-label-row] > span")) observer.observe(label);
    return () => observer.disconnect();
  });

  useLayoutEffect(() => {
    const pending = pendingFocus.current;
    if (pending == null) return;
    pendingFocus.current = null;
    tabRefs.current.get(pending)?.focus();
  }, [value]);

  const divided = variant === "divided";
  // `divided`: the second loading line under the figure, shown per width (see `loadingLines`).
  const dividedStyle = { ...statLoadingLineVars(loadingLines), ...style };
  /** `divided`: each child gets the cell of its place among the children, tabs and plain tiles alike. */
  const cellAt = (index: number): StatCell => {
    const { base, lg, narrowRow, className: cellClassName, ringClassName } = statDividedCell(
      index,
      items.length,
      columns,
      lead,
    );
    return {
      className: cellClassName,
      ringClassName,
      style: {
        "--stat-cell-col": base.col,
        "--stat-cell-row": base.row,
        "--stat-cell-col-lg": lg.col,
        "--stat-cell-row-lg": lg.row,
        "--stat-cell-row-1": narrowRow,
      } as CSSProperties,
    };
  };
  const inCell = (child: ReactNode, index: number) => (
    <StatCellContext.Provider
      key={isValidElement(child) && child.key != null ? child.key : index}
      value={cellAt(index)}
    >
      {child}
    </StatCellContext.Provider>
  );

  if (divided && tabs.length === 0) {
    return (
      <StatGroupAlignedContext.Provider value>
        <div
          {...props}
          ref={groupRef}
          style={dividedStyle}
          className={cn(statGroupDividedGridClasses(columns), statDividedGroupCornerClasses, className)}
          role={ariaLabel != null ? "group" : undefined}
          aria-label={ariaLabel}
          data-variant="divided"
        >
          {items.map(inCell)}
        </div>
      </StatGroupAlignedContext.Provider>
    );
  }

  if (tabs.length === 0) {
    const grid = (
      <div
        {...props}
        ref={groupRef}
        style={style}
        className={cn(statGroupGridClasses(columns), className)}
        role={ariaLabel != null ? "group" : undefined}
        aria-label={ariaLabel}
      >
        {children}
      </div>
    );
    return aligned ? <StatGroupAlignedContext.Provider value>{grid}</StatGroupAlignedContext.Provider> : grid;
  }

  const select = (next: string, focus: boolean) => {
    if (focus) pendingFocus.current = next;
    if (next !== value) onValueChange?.(next);
    else if (focus) {
      pendingFocus.current = null;
      tabRefs.current.get(next)?.focus();
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, current: string) => {
    const enabled = tabs.filter((tab) => !tab.props.disabled).map((tab) => tab.props.tabValue);
    const index = enabled.indexOf(current);
    let next = index;
    // A `divided` row wraps two by two below lg, so Down and Up move too (to the next and the previous tab).
    const forward = event.key === "ArrowRight" || (divided && event.key === "ArrowDown");
    const back = event.key === "ArrowLeft" || (divided && event.key === "ArrowUp");
    if (forward) next = (index + 1) % enabled.length;
    else if (back) next = (index - 1 + enabled.length) % enabled.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = enabled.length - 1;
    else return;
    event.preventDefault();
    const nextValue = enabled[next];
    if (nextValue != null) select(nextValue, true);
  };

  const context: StatGroupContextValue = {
    value,
    select,
    onKeyDown,
    register: (tabValue, node) => {
      if (node == null) tabRefs.current.delete(tabValue);
      else tabRefs.current.set(tabValue, node);
    },
  };

  // Phones are two across; from lg, `columns`. The tablist spans the cells its tabs take (a subgrid,
  // so the tabs keep the row's tracks) and each info action is placed over its tab's cell.
  const count = tabs.length;
  const placement = {
    "--stat-tabs-span": Math.min(count, 2),
    "--stat-tabs-rows": Math.ceil(count / 2),
    "--stat-tabs-span-lg": Math.min(count, columns),
    "--stat-tabs-rows-lg": Math.ceil(count / columns),
  } as CSSProperties;

  if (divided) {
    const rows = {
      "--stat-rows": lead === "full" ? 1 + Math.ceil((items.length - 1) / 2) : Math.ceil(items.length / 2),
      "--stat-rows-lg": Math.ceil(items.length / columns),
      "--stat-rows-1": items.length,
    } as CSSProperties;
    return (
      <StatGroupContext.Provider value={context}>
        <div
          {...props}
          ref={groupRef}
          style={dividedStyle}
          className={cn(statGroupDividedGridClasses(columns), statDividedGroupCornerClasses, className)}
          role={ariaLabel != null ? "group" : undefined}
          aria-label={ariaLabel}
          data-variant="divided"
        >
          <div
            role="tablist"
            aria-label={ariaLabel}
            aria-orientation="horizontal"
            className={cn(statDividedTabListClasses, statDividedNarrowTabListClasses)}
            style={rows}
          >
            {items.map((child, index) => (isStatTab(child) ? inCell(child, index) : null))}
          </div>
          {/* After the tablist, in the children's order: each tab's info action, and each plain tile (with its
              own action), so the info buttons take focus in visual order. */}
          {items.map((child, index) => {
            if (!isStatTab(child)) return inCell(child, index);
            if (child.props.action == null || child.props.loading) return null;
            const { base, lg, narrowRow } = statDividedCell(index, items.length, columns, lead);
            const cell = {
              "--stat-tab-row-1": narrowRow,
              "--stat-tab-col": base.col,
              "--stat-tab-row": base.row,
              "--stat-tab-col-lg": lg.col,
              "--stat-tab-row-lg": lg.row,
            } as CSSProperties;
            return (
              <div
                key={child.props.tabValue}
                className={cn(
                  statTabActionClasses,
                  statDividedNarrowActionClasses,
                  statDividedTabActionPadClasses,
                  statDividedActionTapAreaClasses,
                  statDividedActionFocusClasses,
                )}
                style={cell}
                data-stat-tab-action={child.props.tabValue}
              >
                {child.props.action}
              </div>
            );
          })}
        </div>
      </StatGroupContext.Provider>
    );
  }

  return (
    <StatGroupContext.Provider value={context}>
      <div
        {...props}
        ref={groupRef}
        style={style}
        className={cn(statGroupGridClasses(columns), className)}
        role={ariaLabel != null ? "group" : undefined}
        aria-label={ariaLabel}
      >
        <div role="tablist" aria-label={ariaLabel} aria-orientation="horizontal" className={statTabListClasses} style={placement}>
          {tabs}
        </div>
        {tabs.map((tab, index) => {
          if (tab.props.action == null || tab.props.loading) return null;
          const base = cellOf(index, 2);
          const lg = cellOf(index, columns);
          const cell = {
            "--stat-tab-col": base.column,
            "--stat-tab-row": base.row,
            "--stat-tab-col-lg": lg.column,
            "--stat-tab-row-lg": lg.row,
          } as CSSProperties;
          const variant = tab.props.variant ?? "tile";
          const size = tab.props.size ?? "sm";
          return (
            <div
              key={tab.props.tabValue}
              className={cn(statTabActionClasses, statTabActionPadClasses[variant][size])}
              style={cell}
              data-stat-tab-action={tab.props.tabValue}
            >
              {tab.props.action}
            </div>
          );
        })}
        {rest}
      </div>
    </StatGroupContext.Provider>
  );
}

/**
 * At-a-glance metric — label, headline value, optional muted trend badge. `variant` picks the
 * frame: the bordered `tile` (default), `plain` (the figure alone) or `ruled` (a hairline above).
 * `size="lg"` is the hero figure (`type-display-3`, tabular). `context` is the visible
 * "vs" line. `detail` is one tabular line under the figure. Compose in **Stat.Group**
 * for insights rows; pair **Card** + **Chart** below for history.
 */
export const Stat = Object.assign(StatRoot, {
  Group: StatGroup,
  Tab: StatTab,
});
