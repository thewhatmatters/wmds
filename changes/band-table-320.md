---
bump: patch
---
**Card: the header band table card fits Post, Posted and Reach down to 320; a band header with no end control keeps no slot.**

- **Pattern — header band table card** (Show code changed): below `md` the post title wraps to three lines at most (was two, with an ellipsis), so every title shows in full. The Posted and Reach cells' sides scale with the viewport from 12px at 384px to 8px at 320, and the `scroll-fade-x` fade from 40px to 20px; no new breakpoint. At 320 on a 16px page margin, Post, Posted and Reach end before the fade.
- **Card.Header** in a band card: an `end` of `false`, `true` or `""` (for example `end={canEdit && <Button … />}`) is treated as no `end`, and an `end` whose content renders nothing is hidden, so the header keeps no slot or gap for it at any width.

### Consumer actions

- Re-copy **Components/Card/Card → Pattern — header band table card** if you pasted it.
