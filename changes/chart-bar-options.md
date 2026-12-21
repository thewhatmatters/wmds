---
bump: minor
---
**Chart.Cartesian: bars in a series colour, a maximum bar width, and tooltip formatters — for one bar per post.**

All opt-in; a chart that sets none of them draws exactly as before.

- **Bar colour** — `barFill: "series"` on a bar series entry (`chartBarSeriesEntry(label, { barFill: "series", color })`) draws its bars in `color`, the way a line takes it; the legend and tooltip keys follow. Default `"bar"`: the bar grey. `barTone` `emphasis` stays the ink and `pending` outlines in the series colour. New `chartSeriesBarFills` and type `ChartSeriesBarFill`.
- **Bar width** — `barMaxWidth` (px) on **Chart.Cartesian** caps each bar, centred on its slot, so one or two points don't draw as bars hundreds of px wide. `barGap` (px) fixes the gap between bars in place of the default (15% of the slot, 1–8px). A bar is never under 1px.
- **Tooltip header** — `tooltipLabel(point)` replaces the date header (a post's own date when the x position is only a slot). It also opens each bar's default accessible name.
- **Tooltip values** — `valueFormat(value)` on any series entry sets its tooltip text ("6.1%") and the value in each bar's default name. It is also used by `chartTooltipItemsFromConfig`. New `chartFormatSeriesValue(entry, value)`.
- **Tooltip lines** — `tooltipLines(point)` adds muted caption lines: a string, a list of strings (one line each) or a small element, under the series rows; or `{ start, end }` for lines above the rows (a post's type, its caption) and under them ("1.2x typical"). Text lines join each bar's default name; an element does not, so say it in `pointLabel`. **ChartTooltipContent** takes the same blocks as `start` / `end`.
- **Reference line across the plot** — `extendToEdges: true` on a reference entry (`chartReferenceSeriesEntry(label, { extendToEdges: true })`) runs the dashed line from the plot's left edge to its right, level with its first and last values. A single point draws a full-width line.
- **Bar charts' last x label** — the last label is end-anchored only when it is the last point, at the plot's end. In a row padded with empty slots, the last listed label now stays centred on its bar. When the last label is the last point (every bar chart until now), it is unchanged.
- Keyboard, touch and Escape behaviour are unchanged.
- New **Components/Chart → Pattern — bars per post**, **Pattern — rate per post** and **Reference — bar max width** (1, 2, 12 and 120 bars).
- New helper exports: `chartCartesianBarGap` and `chartCartesianBarWidth` (with `{ maxWidth, gap }`), `chartCartesianReferencePoints`, `chartCartesianSplitTooltipLines` and `chartCartesianTooltipLineTexts`. New types `ChartCartesianTooltipLines` and `ChartCartesianTooltipLinesResult`.

### Consumer actions

- None. For one bar per post, copy **Pattern — bars per post** or **Pattern — rate per post**.
