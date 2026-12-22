---
bump: patch
---
**Chart.CalendarHeatmap: the steps rise on dark grounds themed on a wrapper.**

- **Chart.CalendarHeatmap**: with `data-theme="dark"` or `"studio"` on a section rather than on `<html>` (a kit theme), the steps ran backwards — one post a day was the brightest square and "4 or more" the dimmest — because the shades mixed toward the page's light ink and light muted surface. They now read the theme's own tokens, so each step stands out more from the card than the one before on every ground, the legend matches the squares, and "No posts" stays apart from the lowest step. Light themes, and dark set on `<html>`, are unchanged.

### Consumer actions

- None.
