---
bump: patch
---
**Select: a round icon button that opens the list.**

- **Select** `appearance="icon"` (new) with `icon`: a 44px round button with the fill, hover and press of a secondary button, the glyph at its centre and no chevron (a theme button on a phone). It is still a listbox trigger, named by `aria-label`; keyboard focus draws the inset ring. Always the custom list, never `native`.
- New **Pattern — round theme button in a bottom bar** (`KitThemeButtonBar`).
- Nothing changes for selects that don't pass `appearance="icon"`.

### Consumer actions

- None. An app that clips a normal Select to its icon can switch to `appearance="icon"` and an `icon`.
