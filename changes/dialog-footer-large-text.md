---
bump: patch
---

**Dialog.Footer**: on a phone at large text the words decide the layout. Cancel and the primary stay side by side, in equal halves, while both labels fit; when one does not, each takes the full width, one under the other, and a label that is still too long wraps inside its button. At 200% "Cancel" and "Save" stay side by side in a full-screen dialog at 320 wide and in a card at 390, and stack in a card at 320, where they were circles before. The resting labels alone decide it: while a save runs, fails or is done, both buttons keep their place and size, and when "Saving…" does not fit beside its spinner the spinner is alone, centred (the button is still named "Saving…", and it is announced). **AlertDialog** `confirmStatus` follows the same rule. At 100% nothing changes.

### Consumer actions

None.
