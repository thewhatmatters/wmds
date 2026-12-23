---
bump: patch
---

**AlertDialog**: `confirmLoadingLabel` sets the confirm button's words while `confirmStatus` is `loading` ("Deleting…"). Without it the button says "Sending…", as before.

### Consumer actions

**None.** To use it, pass `confirmLoadingLabel` where the confirm does something other than send.
