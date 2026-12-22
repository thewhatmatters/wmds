---
bump: patch
---
**Chart.RankedBars: no hydration mismatch with reduced motion.**

- **Chart.RankedBars** `animate="initial"`: the server HTML starts each bar at zero, but a reader who prefers reduced motion got bars at full width on the first client render, so React reported a hydration mismatch (error 418 in production) and re-rendered. The first frame now depends on `animate` alone — bars start at zero on the server and on hydration — and reduced motion fills them at once (no duration). **Chart.SegmentedBar**, **Chart.SegmentedRing** and **Chart.Cartesian** were checked and hydrate cleanly; they are now covered by the same test.

### Consumer actions

- None.
