---
bump: patch
---
**Chart.Cartesian: an inverse (ink) callout, mono axis ticks, bars without axes, and no tick at a previous 0.**

- **Chart.Cartesian** `calloutTone`: `"default"` (unchanged) or `"inverse"` — with `calloutContent`, the callout is an ink panel with 12px corners and a soft shadow (new token `--shadow-chart-callout`, 0 8px 20px at 18%; none in the `report` theme). Inside it `text-fg` reads as the surface colour and `text-muted` as the surface at 80%, so the content (a thumbnail, a bold caption, one line) needs no colours of its own. Contrast on the ink: caption 17.9:1 in light, 14.5:1 in dark; the 80% line 11.7:1 and 7.7:1. Without `calloutContent` the callout keeps the tooltip panel. New exports: `chartCartesianCalloutTones`, `ChartCartesianCalloutTone`.
- **Chart.Cartesian** `tickFont`: `"sans"` (unchanged) or `"mono"` — both axes' tick labels in the mono face at 11px, tabular, same muted colour. New exports: `chartCartesianTickFonts`, `ChartCartesianTickFont`.
- **Chart.Cartesian** `axes`: `"default"` (unchanged) or `"none"` — no grid and no axis labels, a 1px baseline in the border colour under the bars, and no side margins, so bars run edge to edge (a phone card). Tooltips, keyboard and pins are unchanged. New exports: `chartCartesianAxesModes`, `ChartCartesianAxes`.
- **Chart.Cartesian** reference `mark: "tick"`: a previous value of `0` now draws no tick, like a missing value (zero ticks along the baseline read as a broken dashed axis). The tooltip still shows the 0.
- Storybook: **Components/Chart → Reference — inverse callout and mono ticks**, **… on a phone**, and **Reference — bars without axes**.

### Consumer actions

- None. The new options default to the current look. Bar charts with `mark: "tick"` lose the tick on days whose previous value is 0; nothing to change.
