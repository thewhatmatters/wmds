---
bump: minor
---

**Button: a button that gets a `status` only while it waits keeps its exact size.** It stays as large as it rests through loading, success and error, and nothing beside it moves, at every width and text size. The words ("Saving…") show where they fit beside the spinner. A short button ("Save") shows the spinner alone. Its name and the announcement still say the words. This replaces the rule from 0.9.14, where the button widened when its row had room. A label your app changes while it waits ("Disconnect" to "Disconnecting…") no longer widens it either.

It applies everywhere: **Dialog.Footer**, **AlertDialog**, and buttons outside dialogs. A button that has a status at rest (`status="idle"` with `statusLabels`) is still as wide as its longest status.

### Consumer actions

- **Check short buttons outside dialogs** that get a `status` only while they wait. If people need to see the words, give the button a status at rest: `status={saving ? "loading" : "idle"}` with `statusLabels`. It then keeps room for them from the start.
- **Tests that wait for a visible "Saving…"** in a short button: look for the button's name or the announcement.
- **Screenshots** of waiting buttons need new pictures.
