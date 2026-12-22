---
bump: patch
---
**Chart.CalendarHeatmap: the hidden week table no longer widens a narrow page.**

- **Chart.CalendarHeatmap** with `table="hidden"` (the default): the screen-reader table of week totals had `sr-only` on the `table` itself, and a table ignores `width: 1px`, or `height: 1px`, so at 320px with 200% text the page scrolled sideways, and at any width the page had empty scroll room under the chart (about 500px for a year). The table now sits in an `sr-only` block. Nothing visible changes; screen readers read the same table. No other WMDS component puts `sr-only` on a table.

### Consumer actions

None.
