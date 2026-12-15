---
bump: patch
---
**Skeleton hydrates for a reader who prefers reduced motion.**

- **Skeleton**: the shimmer band is in the markup on the server and the client, hidden with CSS (`motion-reduce:hidden`) and not animated under reduced motion. Before, the band was left out on the client only, so a server-rendered Skeleton failed hydration for that reader (React error 418 and a client re-render in production, "Hydration failed" in development). Reduced-motion readers still see no shimmer.
- **Button** `status="loading"`: the spinning glyph keeps the same style on the server and the client and holds still under reduced motion, so it no longer logs an attribute mismatch on hydration.
- **StickyHeader**: the crossfade classes no longer depend on the reader's setting in render (the classes already stop the transition under `prefers-reduced-motion`; `MotionConfig reducedMotion="always"` still drops them), so the class list hydrates under `MotionConfig reducedMotion="user"`.

### Consumer actions

- None.
