---
bump: patch
---
**Chart.CalendarHeatmap: a year of daily activity as a grid of days.**

- **Chart.CalendarHeatmap** (new, also exported as `ChartCalendarHeatmap`): a column per week and a square per day, months labelled over the columns, five levels in the `tone` colour with a legend. Props: `days` (`{ date, value }[]`), `start`, `end`, `phoneStart` (a shorter range below `md`), `aria-label`, `dayLabel(day)`, `levelLabels`, `thresholds` (default `[1, 2, 3, 4]`), `weekLabel`, `weekTotalLabel`, `selectedWeek`, `onWeekSelect(week)`, `weekStartsOn` (`0` / `1`), `locale`, `tone`, `table` (`hidden` / `visible`), `labels`, `empty`, `className`.
- One tab stop: arrows move a day or a week, Home / End go to the ends of the row (with Ctrl, of the range), Page Up / Page Down move four weeks. The tooltip follows hover and focus. A click, a tap, Enter or Space picks the week; the picked week has a ring and `aria-selected`. A table of week totals follows the grid for screen readers.
- Helpers: `buildCalendarHeatmap`, `calendarHeatmapLevel`, `chartCalendarHeatmapDefaultThresholds`, and the `ChartCalendarHeatmap*` types.
- **Components/Chart → Pattern — posting activity** (new).

### Consumer actions

- None.
