---
bump: patch
---
**Chart: the tooltip shows over a Dialog, Sheet, Panel or Popover.**

- **Chart.Cartesian**, **Chart.UnitGrid**, **Chart.DistributionStrip**, **Chart.Heatmap**: in a chart inside an open **Dialog**, **Sheet**, **Panel** or **Popover** the tooltip opened behind it. Now it goes where **Tooltip** goes: into that overlay, on the same layer (`z-50`), so it is above it, takes its theme and is not cut where the overlay's content scrolls. It stays at its point while the content scrolls or the overlay is still opening. On the page it has that layer too, so it is above a sticky header.

### Consumer actions

- None. If you raised `.visx-tooltip` with your own `z-index` to get it over a dialog, remove that rule.
