---
bump: patch
---
**Card: a band header's title and range wrap and never truncate.**

- **Card.Header** in a `variant="band"` card: the `title` and `meta` wrap at every width instead of cutting off with an ellipsis below `lg`. The heading no longer carries a native `title` tooltip (it was only there to show cut-off text).
- Below 40rem of header width `end` stays on the title line while the title keeps at least 8rem beside it; otherwise it moves to its own line under the title, still at the end. From 40rem the title column takes at most 60% of the band (50% from 64rem), so the range wraps beside a long title.
- The info button, `end` and (from 40rem) the range line up with the title's first line when the title wraps.
- The same wrapping applies to `title` and `meta` on a plain (non-band) **Card.Header**.
- Headers whose title fits on one line look exactly as before, except at about 320px wide, where `end` now wraps under the title instead of the title being cut off.

### Consumer actions

- None.
