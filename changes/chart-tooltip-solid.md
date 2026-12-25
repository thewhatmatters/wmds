---
bump: patch
---
**Chart: the tooltip is solid.**

- **Chart.Tooltip.Content**, in every chart that shows it, and the bar callout: the panel is solid (`--color-background-popover`: white in light, dark in dark mode). Before, the lines, bars and axis numbers under it showed through a blurred, see-through panel. The border, the shadow, the corners, the padding and the text are unchanged.
- **Chart.Cartesian**, **Chart.UnitGrid**, **Chart.DistributionStrip**, **Chart.Heatmap** in a part of the page with its own `data-theme` (a kit in `studio`, a dark section): the tooltip has that theme's colours, dots, corners and shadow, on the page and in an overlay, and follows when the theme changes. Before, it had the page's: a light panel with a blue dot on a dark kit with an amber line. With no `data-theme` around the chart, or only one on `<html>`, nothing changes.

### Consumer actions

- None.
