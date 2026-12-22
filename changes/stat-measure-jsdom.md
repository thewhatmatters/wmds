---
bump: patch
---
**Stat: a `divided` row mounts in a test DOM without layout.**

- **Stat** (`Stat.Group` `variant="divided"` with an info `action`): the label measuring added in 0.9.5 now checks for each API it uses (`NodeFilter`, `Range.getClientRects`, `matchMedia`, `ResizeObserver`, `requestAnimationFrame`, `CSS.escape`). When one is missing, as in jsdom without polyfills, the label keeps its default layout (the info button in the cell's top-end corner) and nothing throws. Browsers are unchanged.

### Consumer actions

- None. Unit tests that polyfilled `CSS.escape` or `Range.getClientRects` only to mount **Stat.Tab** can drop those polyfills.
