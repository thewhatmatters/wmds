---
bump: patch
---
**Card: an outlined card can draw a real 1px hairline.**

- **Card** `edge` (new, `variant="outlined"` only): `shadow` (default, unchanged) draws the edge with the theme's soft card shadow; `hairline` draws a real 1px `border-border` edge, the one **Popover** has, with the theme's soft lift under it. It prints, holds on a white card, and reads the same in every theme. In `report` and `pitchkit`, whose soft shadow is already a 1px edge, the lift is `none`, so the edge is never doubled. `cardEdges` and the `CardEdge` type are exported.
- New token `--shadow-soft-card-lift` (set to `none` in `report` and `pitchkit`; elsewhere it falls back to `--shadow-soft-card`).
- No look changes unless an app passes `edge="hairline"`.
- See **Components/Card/Card → Reference — outlined edge: shadow or hairline**.

### Consumer actions

- None. To use the hairline, add `edge="hairline"` to a `Card variant="outlined"`.
