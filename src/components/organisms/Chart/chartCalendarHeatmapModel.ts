/**
 * Calendar heatmap model — days in, weeks as columns. Dates are calendar days written
 * `YYYY-MM-DD` and handled as UTC day numbers, so no time zone moves a day: the app buckets posts
 * into days in the creator's own time before it passes them.
 */

export interface ChartCalendarHeatmapDay {
  /** Calendar day, `YYYY-MM-DD`. */
  date: string;
  /** The day's count. A missing day counts as 0. */
  value: number;
}

export interface ChartCalendarHeatmapCell extends ChartCalendarHeatmapDay {
  /** 0 (none) to 4 (most), from `thresholds`. */
  level: ChartCalendarHeatmapLevel;
  /** Column: the week, from 0. */
  week: number;
  /** Row: the day of the week, from 0 (`weekStartsOn`). */
  weekday: number;
}

export interface ChartCalendarHeatmapWeek {
  /** First day of the calendar week (may fall before the range). */
  start: string;
  /** Last day of the calendar week (may fall after the range). */
  end: string;
  /** Sum of the week's days inside the range. */
  total: number;
  /** The week's days inside the range, in order. */
  days: ChartCalendarHeatmapDay[];
}

export interface ChartCalendarHeatmapMonth {
  /** Column the label starts over. */
  week: number;
  /** `YYYY-MM-01` of the month. */
  month: string;
}

export type ChartCalendarHeatmapLevel = 0 | 1 | 2 | 3 | 4;

/** Lowest value of levels 1–4. Default `[1, 2, 3, 4]`: none, 1, 2, 3, 4 or more a day. */
export type ChartCalendarHeatmapThresholds = readonly [number, number, number, number];

export const chartCalendarHeatmapDefaultThresholds: ChartCalendarHeatmapThresholds = [1, 2, 3, 4];

const DAY_MS = 86_400_000;

/** `YYYY-MM-DD` → whole days since 1970-01-01 (UTC). */
export function calendarDayNumber(date: string): number {
  const [year, month, day] = date.split("-").map(Number);
  return Math.round(Date.UTC(year!, (month ?? 1) - 1, day ?? 1) / DAY_MS);
}

/** Whole days since 1970-01-01 → `YYYY-MM-DD`. */
export function calendarDate(dayNumber: number): string {
  return new Date(dayNumber * DAY_MS).toISOString().slice(0, 10);
}

/** 0 Sunday … 6 Saturday. */
const weekdayOf = (dayNumber: number) => (((dayNumber + 4) % 7) + 7) % 7;

export function calendarHeatmapLevel(
  value: number,
  thresholds: ChartCalendarHeatmapThresholds = chartCalendarHeatmapDefaultThresholds,
): ChartCalendarHeatmapLevel {
  let level = 0;
  for (const threshold of thresholds) if (value >= threshold) level += 1;
  return level as ChartCalendarHeatmapLevel;
}

export interface BuildCalendarHeatmapOptions {
  days: readonly ChartCalendarHeatmapDay[];
  /** First day shown. Default: the earliest day in `days`. */
  start?: string;
  /** Last day shown. Default: the latest day in `days`. */
  end?: string;
  /** 0 — weeks start on Sunday (default); 1 — on Monday. */
  weekStartsOn?: 0 | 1;
  thresholds?: ChartCalendarHeatmapThresholds;
  /** Fewest columns between two month labels, so short months don't collide. Default 3. */
  monthGap?: number;
}

export interface CalendarHeatmapModel {
  cells: ChartCalendarHeatmapCell[];
  weeks: ChartCalendarHeatmapWeek[];
  months: ChartCalendarHeatmapMonth[];
  start: string;
  end: string;
}

export function buildCalendarHeatmap({
  days,
  start,
  end,
  weekStartsOn = 0,
  thresholds = chartCalendarHeatmapDefaultThresholds,
  monthGap = 3,
}: BuildCalendarHeatmapOptions): CalendarHeatmapModel {
  const values = new Map<number, number>();
  for (const day of days) {
    const key = calendarDayNumber(day.date);
    values.set(key, (values.get(key) ?? 0) + day.value);
  }
  const keys = [...values.keys()];
  const first = start != null ? calendarDayNumber(start) : keys.length ? Math.min(...keys) : 0;
  const last = end != null ? calendarDayNumber(end) : keys.length ? Math.max(...keys) : -1;
  if (last < first) return { cells: [], weeks: [], months: [], start: start ?? "", end: end ?? "" };

  const offset = (dayNumber: number) => (weekdayOf(dayNumber) - weekStartsOn + 7) % 7;
  const gridStart = first - offset(first);
  const cells: ChartCalendarHeatmapCell[] = [];
  const weeks: ChartCalendarHeatmapWeek[] = [];

  for (let dayNumber = first; dayNumber <= last; dayNumber += 1) {
    const week = Math.floor((dayNumber - gridStart) / 7);
    const value = values.get(dayNumber) ?? 0;
    const date = calendarDate(dayNumber);
    cells.push({ date, value, level: calendarHeatmapLevel(value, thresholds), week, weekday: offset(dayNumber) });
    if (!weeks[week]) {
      const weekStart = gridStart + week * 7;
      weeks[week] = { start: calendarDate(weekStart), end: calendarDate(weekStart + 6), total: 0, days: [] };
    }
    weeks[week]!.total += value;
    weeks[week]!.days.push({ date, value });
  }

  // A month label sits over the week holding its 1st (the first month over column 0), and is
  // dropped when it would crowd the label before it.
  const months: ChartCalendarHeatmapMonth[] = [];
  for (const cell of cells) {
    const isFirst = cell.date.endsWith("-01");
    if (!isFirst && cell !== cells[0]) continue;
    const month = `${cell.date.slice(0, 7)}-01`;
    const previous = months[months.length - 1];
    if (previous && cell.week - previous.week < monthGap) {
      // The range's opening partial month gives way to the first whole one.
      if (months.length === 1 && isFirst) months[0] = { week: cell.week, month };
      continue;
    }
    months.push({ week: cell.week, month });
  }

  return { cells, weeks, months, start: calendarDate(first), end: calendarDate(last) };
}

/** Where focus goes from `date` on a key press, clamped to the range. `null` for other keys. */
export function calendarHeatmapNextDate(key: string, date: string, start: string, end: string, ctrl = false): string | null {
  const day = calendarDayNumber(date);
  const first = calendarDayNumber(start);
  const last = calendarDayNumber(end);
  const step: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 };
  let next: number;
  if (key in step) next = day + step[key]!;
  // Home / End: the first or last day in the same row (Ctrl: the whole range).
  else if (key === "Home") next = ctrl ? first : first + ((day - first) % 7);
  else if (key === "End") next = ctrl ? last : last - ((last - day) % 7);
  else if (key === "PageUp") next = day - 28;
  else if (key === "PageDown") next = day + 28;
  else return null;
  return calendarDate(Math.min(last, Math.max(first, next)));
}
