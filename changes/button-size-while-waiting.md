---
bump: minor
---

**Button: a button that gets a `status` only while it waits keeps its exact size.** It stays as large as it rests through loading, success and error, and nothing beside it moves, at every width and text size. The words ("Saving…") show where they fit beside the spinner. A short button ("Save") shows the spinner alone. Its name and the announcement still say the words. This replaces the rule from 0.9.14, where the button widened when its row had room. A label your app changes while it waits ("Disconnect" to "Disconnecting…") no longer widens it either.

It applies everywhere: **Dialog.Footer**, **AlertDialog**, and buttons outside dialogs. A button that has a status at rest (`status="idle"` with `statusLabels`) is still as wide as its longest status.

**The edge stays while it waits.** `outline` and `inverse-outline` keep their border in the same colour, and `secondary` and `inverse` keep their faint shadow edge. Before, the edge went away while the button waited. On success and error `secondary` and `inverse` keep their edge too. The border of `outline` and `inverse-outline` keeps its width there, so the size stays, but it is not drawn around the green or red pill. `ghost` has no edge and gets none. An `outline` or `inverse-outline` button that always has a status drew no border at all, not even at rest: it now has the same border as one without a status, so it is 2px wider than before.

**The waiting word is the button's own action** in every example: "Connecting…" on Connect, "Subscribing…" on Subscribe. "Saving…" is only for a save.

### Consumer actions

- **Check short buttons outside dialogs** that get a `status` only while they wait. If people need to see the words, give the button a status at rest: `status={saving ? "loading" : "idle"}` with `statusLabels`. It then keeps room for them from the start.
- **Check your waiting words.** Pass `statusLabels.loading` (**Dialog.Footer** `loadingLabel`, **AlertDialog** `confirmLoadingLabel`) that names the button's own action. Without one, a dialog says "Saving…" and an alert dialog "Sending…".
- **Re-copy** **ConnectionList → Pattern — connect an account** if you use it: its waiting word is now "Connecting…".
- **Tests that wait for a visible "Saving…"** in a short button: look for the button's name or the announcement.
- **Screenshots** of waiting buttons need new pictures.
