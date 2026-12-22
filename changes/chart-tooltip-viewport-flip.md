---
bump: patch
---
**Chart.Cartesian: the tooltip stays inside the screen at the bottom of the viewport.**

- **Chart.Cartesian** tooltip: near the plot's top the tooltip opens below the point; when that would run past the bottom of the viewport (a chart low on a phone), it now opens above instead, the way it already flips left at the right edge; on a bar chart it ends 8px above the selected bar's focus frame, so the frame stays whole (with no room for both, it stays 8px inside the top of the screen). Above the point, when that would run past the top of the viewport, it opens below. When neither side fits, it stays on its side and is moved back inside, 8px from the edge. Touch, mouse and keyboard tooltips all follow it; charts whose tooltips fit draw exactly as before.

### Consumer actions

- None.
