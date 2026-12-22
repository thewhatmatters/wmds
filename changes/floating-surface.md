---
bump: patch
---
**Popover and HoverCard: a visible edge. Card: a floating variant.**

- **Popover** and **HoverCard** panels: a 1px `border` edge and the new floating shadow, `shadow-floating` (0 8px 24px black at 10% in light themes, 32% in dark ones), in place of the near-white edge and `shadow-soft-sm`, so the panel no longer melts into white cards behind it.
- **Card** `variant="floating"`: the same surface for a bar fixed over the page or a panel — `bg-surface`, a 1px `border` edge and `shadow-floating`.
- New token: `--shadow-floating` (`shadow-floating`).

### Consumer actions

- None. A bar built on `Card variant="surface"` with its own border or shadow classes can use `variant="floating"` instead.
