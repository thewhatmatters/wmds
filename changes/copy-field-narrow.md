---
bump: patch
---

**CopyField**: at large text on a phone the whole value shows. When a value that is cut would get less than 8rem beside the button in a field under 13rem wide, the button goes under it at the full width, and the value takes as many lines as it needs. Before, the value had almost no room (none at 320 wide and 200% text) and the button ran past the field. It is still one read-only field: focus selects all of it, Cmd/Ctrl+C and the "Press Cmd/Ctrl+C to copy." hint work as before, and `ref` is still the `<input>`. A value that is whole beside its button stays there, and at normal text size nothing changes.

### Consumer actions

None.
