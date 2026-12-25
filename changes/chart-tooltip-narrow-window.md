---
bump: patch
---
**Chart tooltip: it stays at its point when the window gets narrower, and it never widens the page.**

- An open tooltip of **Chart.Cartesian**, **Chart.Heatmap**, **Chart.UnitGrid** and **Chart.DistributionStrip** kept the place it opened at when the plot changed size, so after the window got narrower it was beside the page and the page scrolled sideways. It now follows its bar, dot or cell.
- On a phone, the tooltip of a **Chart.Heatmap**, **Chart.UnitGrid** or **Chart.DistributionStrip** mark at the right end no longer makes the page wider than the screen.
- Where a tooltip opens, its size and its look are unchanged.

### Consumer actions

- None.
