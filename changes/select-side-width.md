---
bump: patch
---
**Select: `side` and `fieldWidth`.**

- `side` (`"bottom"` default, `"top"`) sets which side of the trigger the list opens on. `top` opens it above, so a select in a form's last row doesn't cover a dialog's Save; it flips below when it doesn't fit above and there is more room below. The default is unchanged. A `native` select ignores it.
- `fieldWidth` takes a CSS length for the trigger's whole width, the same as **Input** `fieldWidth`, so a select lines up with the fields beside it (136px, not the 143px `width="10ch"` gives). It is a least width, not a cap: when the longest option is wider the select grows to fit it, so the chosen value is never cut. It wins over `width` and is never wider than its container.
- New **Components/Select → Pattern — menu above a footer, lined up with fields**.

### Consumer actions

- None.
