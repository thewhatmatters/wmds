---
bump: patch
---
**Button: a status button says nothing when it mounts.**

- **Button** (`status`): the button is no longer a live region (`aria-live="polite"` on the button read its idle label — "Sign in" — whenever it mounted or swapped in). A visually hidden `role="status"` beside the button now carries the announcement: empty while `idle`, the `loading`, `success` and `error` labels as they arrive. The button's name, focus and look are unchanged. **CopyField** announces "Copied" the same way.

### Consumer actions

- If the app removes `aria-live` from status buttons after render as a stand-in, delete that code.
- A test that looked for `aria-live="polite"` on a status button now finds the announcement in the `role="status"` element after it.
