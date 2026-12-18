---
bump: patch
---
**Chart.Cartesian: a missing label per point, touch, a `curve` option, and a tooltip that reads like the axis.**

- **Chart.Cartesian** `missingLabel` (on a series config entry) also takes a function of the point and the series key: return the text for that day ("Not reported yet" after the last reported day, "No data" on a real gap), or `null` / `undefined` for no row. The string form works as before. A day where nothing is plotted now opens the tooltip with those rows (it used to show nothing); a day with no row at all still shows nothing. New: `chartResolveMissingLabel`, types `ChartSeriesMissingLabel`, `ChartSeriesMissingLabelPoint`.
- **Touch:** a tap on the plot opens the tooltip at the nearest point and keeps it after the finger lifts; a sideways drag moves it; a vertical swipe still scrolls the page (the chart's `svg` gets `touch-action: pan-y pinch-zoom` while it has a tooltip, so pinch zoom keeps working); a tap outside, a scroll, or the browser taking the gesture closes it. Mouse hover is unchanged. Inside a horizontal scroller (a **Carousel**), a sideways swipe that starts on a chart now moves its tooltip instead of the row.
- New `curve` prop: `"monotone"` (default, unchanged look) or `"linear"` (straight segments — small whole-number counts). Chart-level: lines, areas and reference lines. New: `chartCartesianCurves`, type `ChartCartesianCurve`.
- **Default look change — every Cartesian tooltip:** values are set in the sans face with tabular figures (was mono), so "1,589" no longer shows a wide mono comma beside the sans axis labels. The reference series' dashed key is now one crisp SVG dash in both the legend and the tooltip; on a phone the tooltip's copy used to blur into a heavier smear than the legend's. Same size, colour and placement otherwise.
- New Show code: **Components/Chart → Pattern — daily counts with missing days**. New reference: **Reference — curve**.

### Consumer actions

- None. To label missing days by reason, pass a function as `missingLabel` (**Pattern — daily counts with missing days**); for small counts add `curve="linear"`. Check any chart inside a horizontal scroller on a phone.
