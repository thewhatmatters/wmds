---
bump: patch
---
**Reduce Motion: chart labels and a tab's info button are drawn in place from the first frame.** With Reduce Motion on, an app's CSS gives every element a 0.01ms transition, so a size read or drawn right after a change is the old one for a few frames. Where things come to rest is the same as before, and nothing changes with motion on.

- **Chart.Cartesian**: at larger text the plot gives up room for its left numbers. The date labels moved at once and the plot a few frames later, so the labels stood about 10px beside their bars in between. The plot, its bars and its labels now move together.
- **Stat.Tab** in a `divided` row: when the info button goes after the label's last word, it no longer shows 15 to 25px beside its place first.

### Consumer actions

- None.
