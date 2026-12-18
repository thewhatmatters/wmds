---
bump: patch
---
**Chart: a reference series — a dashed comparison line such as the previous period.**

- **Chart.Cartesian**: a series config entry takes `variant: "reference"` — a dashed line in the subtler text colour (`--color-text-placeholder`, a step under `text-muted`; the entry's `color` is ignored), no area fill, drawn under every other series. `chartReferenceSeriesEntry(label, { dateKey, missingLabel })` builds one. Charts that don't set it draw as before.
- **Chart.Legend** and the Cartesian tooltip show a reference series with the dashed line it draws, not a dot, so it reads without colour.
- New on any series entry: `dateKey` (a `Date` field on each point — the tooltip shows that series' own date beside its value, such as the previous period's day at the same x) and `missingLabel` (tooltip text in place of a `null` value, such as "Not reported yet"; without it the row drops, as before).
- The Cartesian tooltip is capped at the plot width and kept inside the chart; when a row's date doesn't fit beside its label it drops to its own line. Tooltips that already fit are unchanged.
- A `null` point breaks that series' line, as before; one series may stop early while the reference runs the full width.
- New exports: `chartReferenceSeriesEntry`, `chartReferenceDashArray`, `chartSeriesDisplayColor`, `chartSeriesVariants`, `isChartReferenceSeries`, `ChartSeriesVariant`, and the Cartesian helpers `chartCartesianDrawOrder`, `chartCartesianTooltipOrder`, `chartCartesianTooltipItems`, `chartCartesianSeriesDate`. `ChartTooltipItem` gains optional `indicator`, `detail` and `missing`.
- New Show code: **Components/Chart → Pattern — compare to previous period**.

### Consumer actions

- None. To compare with the previous period, copy **Pattern — compare to previous period**: add the previous values and their dates to each point and a `chartReferenceSeriesEntry` to the config.
