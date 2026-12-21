---
bump: patch
---
**InlineEdit: text that edits in place and keeps its own type.**

- **InlineEdit** (new atom): `value`, `onSave(next)` and `label`. At rest it is the text, in the type of the element around it (it sets no size, face or colour). Hovering changes nothing; keyboard focus shows a well and the focus ring. `hoverHint` (off by default) adds the well and a text cursor on hover, with no change to the box. The well and the field reach 8px past the text on every side, so the text doesn't move when it opens. On a touch screen each block is at least a 44px tap target. A press or Enter opens a borderless field in the same type with the focus ring. Enter, leaving the field or Done on a phone keyboard saves; Escape puts the text back; focus returns to the text after Enter or Escape.
- `multiline` wraps and grows line by line; Enter still saves and Shift+Enter starts a new line.
- `maxLength` is the limit: the counter ("84 of 160") shows from 80% of it; past it the field takes the error edge and tone, says "13 characters too long. Shorten it to save." as live text, and doesn't save until it fits. An optional `target` under `maxLength` adds a warning step past which the text still saves; without it there is no warning step.
- `onSave` may return a promise: the field is busy until it settles. A rejection keeps the field open with what was typed and says "Couldn't save. Try again." under it as live text (or the app's `message`). `onStateChange` (`idle`, `editing`, `saving`, `error`) and `onSaved` drive a "Saving…" / "Saved" line. `placeholder` for an empty value; `labels` for every word.
- New **Components/InlineEdit → Pattern — kit text edited in place**.

### Consumer actions

- None. To edit page text in place, copy **Pattern — kit text edited in place**.
