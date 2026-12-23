import { useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "../../../lib/cn";
import { chartStroke, type ChartTone } from "../../../lib/chartTheme";
import {
  buildCalendarHeatmap,
  calendarHeatmapNextDate,
  chartCalendarHeatmapDefaultThresholds,
  type ChartCalendarHeatmapDay,
  type ChartCalendarHeatmapThresholds,
  type ChartCalendarHeatmapWeek,
} from "./chartCalendarHeatmapModel";
import {
  chartCalendarCellClasses,
  chartCalendarFrameClasses,
  chartCalendarGridClasses,
  chartCalendarLegendClasses,
  chartCalendarLegendLabelClasses,
  chartCalendarLegendRowClasses,
  chartCalendarLegendScaleClasses,
  chartCalendarLegendStartClasses,
  chartCalendarLegendSwatchClasses,
  chartCalendarLevelClasses,
  chartCalendarMonthLabelClasses,
  chartCalendarMonthsClasses,
  chartCalendarRootClasses,
  chartCalendarTableVisibleClasses,
  chartCalendarTooltipClasses,
  chartCalendarWeekRingClasses,
} from "./chartCalendarHeatmapStyles";
import { chartLabelGapFor, hideOverlappingLabels } from "./chartLabelFit";
import { chartExplorationEmptyClasses, chartTooltipLabelClasses } from "./chartStyles";

export {
  buildCalendarHeatmap,
  calendarHeatmapLevel,
  chartCalendarHeatmapDefaultThresholds,
  type ChartCalendarHeatmapDay,
  type ChartCalendarHeatmapLevel,
  type ChartCalendarHeatmapThresholds,
  type ChartCalendarHeatmapWeek,
} from "./chartCalendarHeatmapModel";

export type ChartCalendarHeatmapLayoutClassName = string;

/** Words for the legend and the table of weeks. */
export interface ChartCalendarHeatmapLabels {
  /** Names the legend. Default "Legend". */
  legend?: string;
  /** Table caption. Default: the chart's `aria-label`. */
  tableCaption?: string;
  /** Table column heads. Default "Week" and "Total". */
  tableWeek?: string;
  tableTotal?: string;
}

export interface ChartCalendarHeatmapProps {
  /** Counts per calendar day, `YYYY-MM-DD`, already bucketed in the right time zone. Missing days are 0. */
  days: ChartCalendarHeatmapDay[];
  /** First day shown (default: the earliest in `days`). A phone shows fewer months: pass a later start. */
  start?: string;
  /** Last day shown (default: the latest in `days`). */
  end?: string;
  /**
   * First day shown below `md` (768px), where a year of squares is too small: "the last 6 months".
   * The server render and wider screens use `start`.
   */
  phoneStart?: string;
  /** Names the grid of days. */
  "aria-label": string;
  /** Each day's words, its accessible name and its hover / focus label: "3 posts on Aug 20". */
  dayLabel: (day: ChartCalendarHeatmapDay) => string;
  /** The five steps, lightest first; the legend shows the first and last and names all five: "No posts" … "4 or more a day". */
  levelLabels: readonly [string, string, string, string, string];
  /** Lowest value of steps 1–4. Default `[1, 2, 3, 4]`. */
  thresholds?: ChartCalendarHeatmapThresholds;
  /** A week's words, in the table and for the app's week line: "Week of Aug 17". Default "Week of <start>". */
  weekLabel?: (week: ChartCalendarHeatmapWeek) => string;
  /** A week's total in the table: "6 posts". Default the number. */
  weekTotalLabel?: (week: ChartCalendarHeatmapWeek) => string;
  /** The picked week, by its first day (`week.start`). Its column gets a ring. */
  selectedWeek?: string | null;
  /** A press, tap, Enter or Space on any day picks its week — squares are too small to tap one by one on a phone. */
  onWeekSelect?: (week: ChartCalendarHeatmapWeek) => void;
  /** 0 Sunday (default) or 1 Monday at the top of each column. */
  weekStartsOn?: 0 | 1;
  /** Month names and default dates. Default the browser's. */
  locale?: string;
  /** Series colour. Default `primary`. */
  tone?: ChartTone;
  /** The table of weeks: `hidden` (default — for screen readers only) or `visible` under the grid. */
  table?: "hidden" | "visible";
  labels?: ChartCalendarHeatmapLabels;
  /**
   * A line of text at the start of the legend's line ("Only you see this until Jan 12."), the legend at its end; the
   * legend goes under the text when both don't fit. Below `md` (768px) the text sits under the legend. Caption size, muted.
   */
  legendStart?: ReactNode;
  /** Shown when there are no days to draw. */
  empty?: string;
  className?: ChartCalendarHeatmapLayoutClassName;
}

const phoneQuery = "(max-width: 767.98px)";
const subscribePhone = (onChange: () => void) => {
  const media = window.matchMedia(phoneQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};
const readPhone = () => window.matchMedia(phoneQuery).matches;
const readPhoneOnServer = () => false;

/** Space between the day label and what it sits beside, in px. */
const tooltipGap = 6;
/** Space between the day label and the squares when it sits over the month labels, in px. */
const monthsGap = 4;
/** Space kept between the day label and the card's edges, in px. */
const tooltipEdge = 8;

type TipPlace = { left: number; top: number; side: "top" | "months" | "bottom" };

/** The surface the chart sits on (its card): the nearest ancestor that paints a background or clips. */
function surfaceBox(from: HTMLElement): DOMRect {
  for (let node = from.parentElement; node && node !== document.body; node = node.parentElement) {
    const style = getComputedStyle(node);
    const paints = style.backgroundColor !== "rgba(0, 0, 0, 0)" && style.backgroundColor !== "transparent";
    if (paints || style.overflowX !== "visible") return node.getBoundingClientRect();
  }
  return new DOMRect(0, 0, document.documentElement.clientWidth, window.innerHeight);
}

type Box = { left: number; top: number; right: number; bottom: number };

/**
 * Whether text outside the chart (a card title or subtitle) lies under a box, in viewport px. Only
 * the lines of text count, not the empty width of the block they sit in.
 */
function coversText(box: Box, root: HTMLElement) {
  const overlaps = (rect: DOMRect) => rect.width > 0 && rect.left < box.right && box.left < rect.right && rect.top < box.bottom && box.top < rect.bottom;
  const seen = new Set<Element>();
  const range = document.createRange();
  const steps = 6;
  for (let i = 0; i <= steps; i += 1) {
    for (const y of [box.top + 1, (box.top + box.bottom) / 2, box.bottom - 1]) {
      for (const hit of document.elementsFromPoint(box.left + ((box.right - box.left) * i) / steps, y)) {
        if (seen.has(hit) || root.contains(hit) || hit.contains(root)) continue;
        seen.add(hit);
        for (const node of hit.childNodes) {
          if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
          range.selectNodeContents(node);
          if ([...range.getClientRects()].some(overlaps)) return true;
        }
      }
    }
  }
  return false;
}

/**
 * The day label sits over the shown day's column, centred on it and held inside the card. Its
 * place, first that fits: in the band above the month labels; when that would touch text above
 * the chart (the card's title), just over the month labels; when the viewport has no room above,
 * under the grid. Never over the squares.
 */
function placeTip(cell: HTMLElement, frame: HTMLElement, grid: HTMLElement, tip: HTMLDivElement | null): TipPlace {
  const frameBox = frame.getBoundingClientRect();
  const gridBox = grid.getBoundingClientRect();
  const box = cell.getBoundingClientRect();
  const surface = surfaceBox(frame);
  const width = tip?.offsetWidth ?? 0;
  const height = tip?.offsetHeight ?? 0;
  const centre = box.left + box.width / 2;
  const min = surface.left + tooltipEdge + width / 2;
  const max = surface.right - tooltipEdge - width / 2;
  const x = min <= max ? Math.min(Math.max(centre, min), max) : (surface.left + surface.right) / 2;
  const left = x - frameBox.left;
  const span = { left: x - width / 2, right: x + width / 2 };
  const band = frameBox.top - tooltipGap - height;
  if (band >= 0 && !coversText({ ...span, top: band, bottom: band + height }, frame)) {
    return { left, top: band - frameBox.top, side: "top" };
  }
  const months = gridBox.top - monthsGap - height;
  if (months >= 0) return { left, top: months - frameBox.top, side: "months" };
  return { left, top: gridBox.bottom - frameBox.top + tooltipGap, side: "bottom" };
}

const formatDay = (date: string, locale?: string, options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

/**
 * A calendar of days: weeks as columns, square cells in five stepped shades, month labels along
 * the top and a legend. One tab stop; arrow keys move by day and week, each day named in words.
 * A press or tap picks a week. A table of weeks carries the same numbers for screen readers.
 */
export function ChartCalendarHeatmap({
  days,
  start: startProp,
  end,
  phoneStart,
  "aria-label": ariaLabel,
  dayLabel,
  levelLabels,
  thresholds = chartCalendarHeatmapDefaultThresholds,
  weekLabel,
  weekTotalLabel,
  selectedWeek,
  onWeekSelect,
  weekStartsOn = 0,
  locale,
  tone = "primary",
  table = "hidden",
  labels,
  legendStart,
  empty = "No days to show",
  className,
}: ChartCalendarHeatmapProps) {
  const phone = useSyncExternalStore(subscribePhone, readPhone, readPhoneOnServer);
  const start = phone && phoneStart != null ? phoneStart : startProp;
  const model = useMemo(
    () => buildCalendarHeatmap({ days, start, end, weekStartsOn, thresholds }),
    [days, start, end, weekStartsOn, thresholds],
  );
  const [active, setActive] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const monthsRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  // A tap (touch or pen) focuses the day too, but on touch nothing may cover the grid: the tap
  // picks the week and the line under the grid says it. Keyboard and mouse focus show the label.
  const touchFocus = useRef(false);
  const tableId = useId();
  const [tip, setTip] = useState<TipPlace | null>(null);
  const [ring, setRing] = useState<CSSProperties | null>(null);

  const weekText = weekLabel ?? ((week: ChartCalendarHeatmapWeek) => `Week of ${formatDay(week.start, locale)}`);
  const totalText = weekTotalLabel ?? ((week: ChartCalendarHeatmapWeek) => String(week.total));
  const lastDate = model.cells[model.cells.length - 1]?.date ?? null;
  const tabDate = active ?? lastDate;
  const shown = hovered ?? focused;
  const shownCell = shown != null ? model.cells.find((cell) => cell.date === shown) : undefined;
  const selectedIndex = selectedWeek != null ? model.weeks.findIndex((week) => week?.start === selectedWeek) : -1;

  // Place the label above the whole grid (month row included), never over the squares, centred on
  // the shown day's column and kept inside the frame; flip it under the grid only when the
  // viewport has no room above. Place the week ring.
  useLayoutEffect(() => {
    const frame = frameRef.current;
    const grid = gridRef.current;
    if (!frame || !grid) return undefined;
    const place = () => {
      const frameBox = frame.getBoundingClientRect();
      if (shown != null) {
        const cell = grid.querySelector<HTMLElement>(`[data-date="${shown}"]`);
        if (cell) {
          setTip(placeTip(cell, frame, grid, tooltipRef.current));
        }
      } else setTip(null);
      if (selectedIndex >= 0) {
        const column = [...grid.querySelectorAll<HTMLElement>(`[data-week="${selectedIndex}"]`)];
        if (column.length) {
          const boxes = column.map((cell) => cell.getBoundingClientRect());
          const left = Math.min(...boxes.map((box) => box.left)) - frameBox.left - 2;
          const top = Math.min(...boxes.map((box) => box.top)) - frameBox.top - 2;
          const right = Math.max(...boxes.map((box) => box.right)) - frameBox.left + 2;
          const bottom = Math.max(...boxes.map((box) => box.bottom)) - frameBox.top + 2;
          const next = { left, top, width: right - left, height: bottom - top };
          setRing((current) =>
            current != null &&
            current.left === next.left &&
            current.top === next.top &&
            current.width === next.width &&
            current.height === next.height
              ? current
              : next,
          );
        }
      } else setRing(null);
    };
    place();
    // Again when the grid changes size without a new week or day: the text size changes or the face loads late.
    // The ring and the label sit over the grid, outside its layout, so placing them never resizes it.
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(place);
    observer.observe(grid);
    observer.observe(frame);
    void document.fonts?.ready.then(place);
    return () => observer.disconnect();
  }, [shown, selectedIndex, model]);

  // Month names that would touch one already shown are hidden (a narrow card or large text), never printed over it.
  useLayoutEffect(() => {
    const row = monthsRef.current;
    if (row == null) return undefined;
    const fit = () => hideOverlappingLabels(row.children, { gap: chartLabelGapFor(row) });
    fit();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(fit);
    observer.observe(row);
    void document.fonts?.ready.then(fit);
    return () => observer.disconnect();
  }, [model.months, locale]);

  if (model.cells.length === 0) {
    return <div className={cn(chartExplorationEmptyClasses, className)}>{empty}</div>;
  }

  const weekCount = model.weeks.length;
  const style = {
    "--chart-calendar-tone": chartStroke(tone),
    "--chart-calendar-weeks": weekCount,
  } as CSSProperties;

  function focusDate(date: string) {
    setActive(date);
    gridRef.current?.querySelector<HTMLElement>(`[data-date="${date}"]`)?.focus();
  }

  function pick(date: string) {
    const cell = model.cells.find((item) => item.date === date);
    const week = cell ? model.weeks[cell.week] : undefined;
    if (week) onWeekSelect?.(week);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>, date: string) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pick(date);
      return;
    }
    if (event.key === "Escape") {
      setFocused(null);
      setHovered(null);
      return;
    }
    const next = calendarHeatmapNextDate(event.key, date, model.start, model.end, event.ctrlKey || event.metaKey);
    if (next == null) return;
    event.preventDefault();
    focusDate(next);
  }

  const rows = Array.from({ length: 7 }, (_, weekday) => model.cells.filter((cell) => cell.weekday === weekday));
  const monthFormat = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });

  const weekTable = (
    <table id={tableId} className={table === "hidden" ? undefined : chartCalendarTableVisibleClasses}>
      <caption className={table === "hidden" ? undefined : "sr-only"}>{labels?.tableCaption ?? ariaLabel}</caption>
      <thead>
        <tr>
          <th scope="col">{labels?.tableWeek ?? "Week"}</th>
          <th scope="col">{labels?.tableTotal ?? "Total"}</th>
        </tr>
      </thead>
      <tbody>
        {model.weeks.map((week) => (
          <tr key={week.start}>
            <th scope="row" className="font-normal">
              {weekText(week)}
            </th>
            <td>{totalText(week)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  const hasLegendStart = legendStart != null && legendStart !== false && legendStart !== "";
  const legend = (
    <div className={cn(chartCalendarLegendClasses, hasLegendStart && "md:order-1")} role="group" aria-label={labels?.legend ?? "Legend"}>
      <span className={chartCalendarLegendLabelClasses} aria-hidden>
        {levelLabels[0]}
      </span>
      <ul className={chartCalendarLegendScaleClasses}>
        {levelLabels.map((label, level) => (
          <li key={label} className={cn(chartCalendarLegendSwatchClasses, chartCalendarLevelClasses[level as 0 | 1 | 2 | 3 | 4])}>
            <span className="sr-only">{label}</span>
          </li>
        ))}
      </ul>
      <span className={chartCalendarLegendLabelClasses} aria-hidden>
        {levelLabels[4]}
      </span>
    </div>
  );

  return (
    <div className={cn(chartCalendarRootClasses, className)} style={style} data-slot="chart-calendar-heatmap">
      <div ref={frameRef} className={chartCalendarFrameClasses}>
        <div ref={monthsRef} className={chartCalendarMonthsClasses} aria-hidden>
          {model.months.map((month) => (
            <span key={month.month} className={chartCalendarMonthLabelClasses} style={{ left: `${(month.week / weekCount) * 100}%` }}>
              {monthFormat.format(new Date(`${month.month}T00:00:00Z`))}
            </span>
          ))}
        </div>
        <div
          ref={gridRef}
          role="grid"
          aria-label={ariaLabel}
          className={chartCalendarGridClasses}
          onPointerLeave={() => setHovered(null)}
          onPointerDown={(event) => {
            touchFocus.current = event.pointerType === "touch" || event.pointerType === "pen";
          }}
          onKeyDownCapture={() => {
            touchFocus.current = false;
          }}
        >
          {rows.map((row, weekday) => (
            <div key={weekday} role="row" className="contents">
              {row.map((cell) => {
                const selected = selectedIndex === cell.week;
                return (
                  <div
                    key={cell.date}
                    role="gridcell"
                    tabIndex={cell.date === tabDate ? 0 : -1}
                    aria-label={dayLabel(cell)}
                    aria-selected={onWeekSelect ? selected : undefined}
                    data-date={cell.date}
                    data-week={cell.week}
                    data-level={cell.level}
                    className={cn(chartCalendarCellClasses, chartCalendarLevelClasses[cell.level])}
                    style={{ gridColumn: cell.week + 1, gridRow: weekday + 1 }}
                    onFocus={() => {
                      setActive(cell.date);
                      setFocused(touchFocus.current ? null : cell.date);
                      touchFocus.current = false;
                    }}
                    onBlur={() => setFocused((current) => (current === cell.date ? null : current))}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse") setHovered(cell.date);
                    }}
                    onClick={() => {
                      setActive(cell.date);
                      pick(cell.date);
                    }}
                    onKeyDown={(event) => onKeyDown(event, cell.date)}
                  />
                );
              })}
            </div>
          ))}
        </div>
        {ring ? <span aria-hidden className={chartCalendarWeekRingClasses} style={ring} /> : null}
        {shownCell ? (
          <div
            ref={tooltipRef}
            aria-hidden
            data-slot="chart-calendar-tooltip"
            data-side={tip?.side ?? "top"}
            className={chartCalendarTooltipClasses}
            style={{ left: tip?.left ?? 0, top: tip?.top ?? 0, visibility: tip ? "visible" : "hidden" }}
          >
            <span className={cn(chartTooltipLabelClasses, "mb-0 block")}>{dayLabel(shownCell)}</span>
          </div>
        ) : null}
      </div>

      {hasLegendStart ? (
        <div className={chartCalendarLegendRowClasses}>
          {legend}
          <div className={chartCalendarLegendStartClasses} data-slot="chart-calendar-legend-start">
            {legendStart}
          </div>
        </div>
      ) : (
        legend
      )}

      {/* A table ignores `width: 1px`, so the hidden table sits in an sr-only block: at 320px and 200% text it
          never widens the page. */}
      {table === "hidden" ? <div className="sr-only">{weekTable}</div> : weekTable}
    </div>
  );
}
