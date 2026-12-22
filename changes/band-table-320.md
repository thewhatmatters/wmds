---
bump: patch
---
**Card: the header band table card fits Post, Posted and Reach down to 320.**

- **Pattern — header band table card** (Show code changed): below `md` the post title wraps to three lines at most (was two, with an ellipsis), so every title shows in full. The Posted and Reach cells' sides scale with the viewport from 12px at 384px to 8px at 320, and the `scroll-fade-x` fade from 40px to 20px; no new breakpoint. At 320 on a 16px page margin, Post, Posted and Reach end before the fade.

### Consumer actions

- Re-copy **Components/Card/Card → Pattern — header band table card** if you pasted it.
