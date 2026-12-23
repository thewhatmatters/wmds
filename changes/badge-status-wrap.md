---
bump: patch
---

**Badge**: `wrap` works on a `status` pill, with a `dot` or an `icon`. The usual height (28px, `md` 36px) becomes the least height, so a long label at larger text takes more lines inside the pill, and the dot stays beside the first one. A label that fits looks the same as without `wrap`. Before, `wrap` was ignored on a status pill and warned in the console.

### Consumer actions

**None.** To use it, add `wrap` to a status pill whose label may be wider than its place.
