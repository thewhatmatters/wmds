---
bump: patch
---
**InlineEdit: text that edits in place and keeps its own type.**

- **InlineEdit** (new atom): `value`, `onSave(next)` and `label`. At rest it is the text, in the type of the element around it (it sets no size, face or colour). Hover and keyboard focus show a well and a text cursor; on a touch screen each block is a 44px tap target. A press or Enter opens a borderless field in the same type with the focus ring. Enter, leaving the field or Done on a phone keyboard saves; Escape puts the text back; focus returns to the text after Enter or Escape.
- `multiline` wraps and grows line by line; Enter still saves and Shift+Enter starts a new line.
- `maxLength` is a hard limit: past it the field turns to the error tone, says how much is over, and doesn't save until it fits. `target` is a soft one: past it the counter turns to the warning tone and the text still saves. The counter ("84 of 160") shows from 80% of `target`, else `maxLength`. Crossing either is announced once.
- `onSave` may return a promise: the field is busy until it settles, and a rejection keeps it open with what was typed. `status="error"` and `message` show the app's reason. `onStateChange` (`idle`, `editing`, `saving`, `error`) and `onSaved` drive a "Saving…" / "Saved" line. `placeholder` for an empty value; `labels` for every word.
- New **Components/InlineEdit → Pattern — kit text edited in place**.

### Consumer actions

- None. To edit page text in place, copy **Pattern — kit text edited in place**.
