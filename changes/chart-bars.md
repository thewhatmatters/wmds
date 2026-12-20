---
bump: patch
---
**Chart.Cartesian: bar series, with an ink bar, pending bars, blank days and keyboard access.**

- **Chart.Cartesian** draws a bar per point for a series with `variant: "bar"` (new **`chartBarSeriesEntry(label, { missingLabel })`**, `isChartBarSeries`). Bars share the x scale, axes, grid, legend and tooltip with the other series. The x scale pads half a slot at each end so every bar has a whole slot; daily and weekly points both work.
- **`barTone(point, key)`** (new prop): `"default"` (the bar grey, `--color-border-control`), `"emphasis"` (ink, `--color-text-primary` — the best day) or `"pending"` (a dashed outline over a light wash — a day or week still coming in; `chartBarPendingDashArray`). `chartCartesianBarTones` and the `ChartCartesianBarTone` type are exported.
- A missing (`null`) bar value draws nothing: blank, never zero, and no hatch. `noData.ranges` still hatches a real outage, over whole slots.
- A **reference** series (`chartReferenceSeriesEntry`) draws over the bars, on a casing in the surface colour so its dashes read where they cross a bar.
- **Keyboard and screen readers (bar charts only):** the plot is a `group` named by `aria-label`, with one tab stop. Left and Right move between days, Home and End go to the ends, the tooltip follows focus (it never takes focus) and Escape closes it with focus kept on the day. **`pointLabel(point)`** (new prop) names each bar ("Aug 24, 6,400 reached, 2 posts"); without it the name is the date and the tooltip rows.
- Bar charts' default x ticks are the points' own dates, 64px apart at least, with the latest day always labelled.
- The legend and tooltip key a bar series with a square (`chartTooltipIndicators` gains `"square"`).
- Fix (every Cartesian chart): the tooltip's portal wrapper is zero-width, so a tooltip on the last point no longer widens the page on a phone.
- Line and area charts are unchanged: still one `role="img"`, no tab stop, same ticks and drawing order.

### Consumer actions

- None. To draw bars, paste **Components/Chart → Pattern — daily bars**.
