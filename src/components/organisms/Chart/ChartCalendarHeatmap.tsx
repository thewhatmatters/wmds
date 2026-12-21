import { useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent } from "react";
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
  chartCalendarLegendScaleClasses,
  chartCalendarLegendSwatchClasses,
  chartCalendarLevelClasses,
  chartCalendarMonthLabelClasses,
  chartCalendarMonthsClasses,
  chartCalendarRootClasses,
  chartCalendarTableVisibleClasses,
  chartCalendarTooltipClasses,
  chartCalendarWeekRingClasses,
} from "./chartCalendarHeatmapStyles";
import { chartExplorationEmptyClasses, chartTooltipLabelClasses, chartTooltipPanelClasses } from "./chartStyles";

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

/** Space between the day label and the grid, in px. */
const tooltipGap = 6;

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
  const tooltipRef = useRef<HTMLDivElement>(null);
  // A tap (touch or pen) focuses the day too, but on touch nothing may cover the grid: the tap
  // picks the week and the line under the grid says it. Keyboard and mouse focus show the label.
  const touchFocus = useRef(false);
  const tableId = useId();
  const [tip, setTip] = useState<{ left: number; top: number; below: boolean } | null>(null);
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
    if (!frame || !grid) return;
    const frameBox = frame.getBoundingClientRect();
    if (shown != null) {
      const cell = grid.querySelector<HTMLElement>(`[data-date="${shown}"]`);
      if (cell) {
        const box = cell.getBoundingClientRect();
        const half = (tooltipRef.current?.offsetWidth ?? 0) / 2;
        const centre = box.left - frameBox.left + box.width / 2;
        const left = Math.min(Math.max(centre, half), Math.max(half, frameBox.width - half));
        const gridBox = grid.getBoundingClientRect();
        const height = tooltipRef.current?.offsetHeight ?? 0;
        const below = frameBox.top - height - tooltipGap < 0;
        setTip({ left, top: below ? gridBox.bottom - frameBox.top + tooltipGap : -tooltipGap, below });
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
        setRing({ left, top, width: right - left, height: bottom - top });
      }
    } else setRing(null);
  }, [shown, selectedIndex, model]);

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

  return (
    <div className={cn(chartCalendarRootClasses, className)} style={style} data-slot="chart-calendar-heatmap">
      <div ref={frameRef} className={chartCalendarFrameClasses}>
        <div className={chartCalendarMonthsClasses} aria-hidden>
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
            data-side={tip?.below ? "bottom" : "top"}
            className={cn(chartCalendarTooltipClasses, !tip?.below && "-translate-y-full", chartTooltipPanelClasses, "min-w-0")}
            style={{ left: tip?.left ?? 0, top: tip?.top ?? 0, visibility: tip ? "visible" : "hidden" }}
          >
            <span className={cn(chartTooltipLabelClasses, "mb-0 block")}>{dayLabel(shownCell)}</span>
          </div>
        ) : null}
      </div>

      <div className={chartCalendarLegendClasses} role="group" aria-label={labels?.legend ?? "Legend"}>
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

      <table id={tableId} className={table === "hidden" ? "sr-only" : chartCalendarTableVisibleClasses}>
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
    </div>
  );
}
