---
bump: patch
---
**IconButton: `tone="muted"` for an always-visible edit pencil.**

- **IconButton** `tone` (`default` / `muted`, new, ghost role only). `muted` draws the glyph in the secondary text colour (`--color-text-secondary`, the grey of a card's sub text) at rest. Hover and press use the usual ghost fills and turn the glyph to the ink. Focus, the pressed toggle state and disabled are unchanged. Existing IconButtons are unchanged.
- The muted glyph holds at least 3:1 against the page, a card and an inverse card in light, dark, soft, paper and report, and against the page and a card in studio.
- New **Components/Button/IconButton → Pattern — muted edit pencil** and **Reference — muted tone on surfaces**.
- New type `IconButtonTone`.

### Consumer actions

- None. For an edit pencil that is always on screen, set `tone="muted"` on a ghost `IconButton`.
