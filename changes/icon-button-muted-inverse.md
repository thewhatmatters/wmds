---
bump: patch
---
**IconButton muted tone on inverse surfaces; Studio's inverse card ink.**

- **Kit themes, `studio`**: an inverse card or band (`Card tone="inverse"`, `Band tone="inverse"`) now sets studio's own light ink `#f3f0ea` on the navy surface (`--color-on-brand-surface`). It took the amber's dark ink before, so all text there, the muted pencil included, was about 1.2:1; it is now 7.5:1 for muted text.
- **IconButton** `tone="muted"`: checked on every surface it can sit on, in light, dark, soft, paper, studio, report and pitchkit: inverse card, field card, inverse band and a `data-theme="dark"` scope. The glyph is the surface's muted ink and holds at least 3:1 on each (7.5:1 or more). New **Components/Button/IconButton → Reference — muted tone on inverse surfaces**.

### Consumer actions

- None. A pencil on Paper's inverse Rates card or Studio's field Rates card can use `tone="muted"`: 8.32:1 and 9.98:1.
