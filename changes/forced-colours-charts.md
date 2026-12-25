---
bump: patch
---
**Charts read in Windows high contrast.**

SVG keeps its own colours in forced colours (`forced-colors: active`), so a chart kept the theme's: dark labels and lines on a black page. Every **Chart** part now takes the system's colours there; nothing changes in normal colours.

- **Chart.Cartesian**: labels, the first line, the emphasised bar, pins and the previous period are the text colour, bars at rest a step quieter, the grid quieter still. Days without data show stripes, not a solid block.
- **Several series**: the first two differ by shade, and from the third each line has a dash of its own, the same in **Chart.Legend** and the tooltip. This follows the series' place in `config`, whatever `color` it has.
- `calloutTone="inverse"` is the normal callout there, a page-coloured panel with an edge, and `fill="velocity"` on **Chart.SegmentedBar** has no fade, so its end is clear.
- **Chart.CalendarHeatmap**: five even steps from the page to the text colour, each square with a 1px edge, in the legend too. The focused day and the picked week have their own outlines.
- **Chart.Heatmap**, **Chart.UnitGrid**, **Chart.SegmentedRing**, **Chart.SegmentedBar**, **Chart.DistributionStrip** and the legends show their marks and keys. In a unit grid the third part and later are hollow squares, so keep to three parts there or name the shares in text.

### Consumer actions

- None.
