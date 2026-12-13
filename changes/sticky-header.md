---
bump: patch
---
**StickyHeader: a header that collapses to a pinned row on scroll.**

- **StickyHeader** (new): `expanded` content that scrolls away and a `collapsed` row (60px, `collapsedHeight`) that stays pinned at the top. `collapseAt` (px; default and most: the expanded height less the row), `state` / `onStateChange` (a controlled `collapsed` at the top of the page shows the row alone — a view where the full header doesn't apply), `scrollContainer` (default: the nearest scrolling ancestor, else the page), `surface` (`surface` / `body`), `as` (`div` / `header` / `section` / `aside`) with `aria-label`.
- The header is one box whose height never changes (sticky with a negative top), so the content below never moves when it collapses, and an IntersectionObserver sentinel picks the state — no jump or flicker at the threshold, right inside a scaled frame. The hidden part is `inert` and `aria-hidden`. Focus on a control in the part going away moves to its twin in the other part (the same `data-sticky-key`, else the same name). The parts crossfade on the fast motion tier; under reduced motion they swap at once.
- New **Components/StickyHeader → Pattern — collapsing profile strip**.

### Consumer actions

- None.
