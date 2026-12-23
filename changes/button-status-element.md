---
bump: patch
---

**Button**, **Dialog.Footer** and **AlertDialog**: a button that takes a `status` while it saves stays the same element from rest to saving, failed and saved.

- Keyboard focus stays on it. Before, saving with Enter dropped the focus to the page, and it did not come back after a failure.
- Its resting label holds its place, whatever it is made of. A `label` or `children` made of elements ("Create link" in two spans) no longer lets the button shrink, or a stacked footer go side by side, while it saves. A **Button** with `status="idle"` and such a label shows it, not "Send".
- An app may change the label too while it saves ("Disconnect" to "Disconnecting…"). The label it rests with still holds the place, so the longer text widens the button only where the row has room.
- In Safari a form scrolled to its end no longer jumps by one button row when saving starts.
- `disabled` together with a `status` is `aria-disabled`, as it is without one: the button ignores presses and keeps the focus.

At rest every button keeps its size, and a button still grows for a status label longer than its own.

### Consumer actions

None. A test that looks for the native `disabled` attribute on a button with a `status` should look for `aria-disabled="true"`.
