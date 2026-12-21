---
bump: patch
---
**Chart.Cartesian: an inverse (ink) callout and mono axis ticks.**

- **Chart.Cartesian** `calloutTone`: `"default"` (unchanged) or `"inverse"` — with `calloutContent`, the callout is an ink panel with 12px corners and a soft shadow (new token `--shadow-chart-callout`, 0 8px 20px at 18%; none in the `report` theme). Inside it `text-fg` reads as the surface colour and `text-muted` as the surface at 80%, so the content (a thumbnail, a bold caption, one line) needs no colours of its own. Contrast on the ink: caption 17.9:1 in light, 14.5:1 in dark; the 80% line 11.7:1 and 7.7:1. Without `calloutContent` the callout keeps the tooltip panel. New exports: `chartCartesianCalloutTones`, `ChartCartesianCalloutTone`.
- **Chart.Cartesian** `tickFont`: `"sans"` (unchanged) or `"mono"` — both axes' tick labels in the mono face at 11px, tabular, same muted colour. New exports: `chartCartesianTickFonts`, `ChartCartesianTickFont`.
- Storybook: **Components/Chart → Reference — inverse callout and mono ticks** and **… on a phone**.

### Consumer actions

- None. Both options default to the current look.
