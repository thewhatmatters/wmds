---
bump: minor
---
**Chart.Cartesian: the previous period as a tick on each bar, rounded bars, and 28px post pins.**

- **Chart.Cartesian** reference series: `mark: "tick"` on `chartReferenceSeriesEntry(label, { mark: "tick" })` draws the previous period on a bar chart as a 2px tick with round ends across each bar (the bar's width plus 1px each side), in the text colour, its bottom edge at the bar's previous value. On an ink (`emphasis`) bar the tick takes the surface colour where it crosses the bar. A `pending` bar and a missing (`null`) previous value draw no tick, and a missing value is not hatched. The legend and tooltip key is the tick (12 × 2px). A chart without bars keeps the dashed line. New exports: `chartSeriesReferenceMarks`, `ChartSeriesReferenceMark`, `isChartReferenceTickSeries`, `chartReferenceIndicator`; `chartTooltipIndicators` gains `"tick"`; `chartUiTokens.referenceTick`.
- **Chart.Cartesian** `barRadius` (px) rounds each bar's top corners (`3`); the baseline end stays square. Default: square, as before. The primary colour at 50% was already possible with `barFill: "series"` and `color: "color-mix(in srgb, var(--color-primary) 50%, transparent)"`.
- **Chart.Cartesian** picture pins are 28px (was 24px): a 2px surface ring, 7px corners and a soft shadow (new token `--shadow-chart-pin`, 0 2px 6px at 18%; a hairline in the `report` theme). The plot keeps 38px free above the top value for picture pins (was 34px); dot pins keep 10px. Pictures still draw on days 28px and wider. A pin sits over a previous-period tick when the tick is above its bar.
- Storybook: **Components/Chart → Reference — previous period as ticks** (30 daily and 13 weekly bars) and **… on a phone**.

### Consumer actions

- To show the previous period as ticks on a bar chart, add `mark: "tick"` to its `chartReferenceSeriesEntry` options.
- Charts with picture pins: the plot's top value sits 4px lower to make room for the 28px pins. Nothing to change unless a layout depended on the exact plot height.
