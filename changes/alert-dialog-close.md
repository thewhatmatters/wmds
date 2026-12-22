---
bump: patch
---
**AlertDialog: an optional close button.**

- **AlertDialog** `showClose` (default `false`) adds the **Dialog** close — a 44px ghost **IconButton** with Lucide X, named "Close" (`closeLabel`) — at the end of the title's line, without growing it. It does what Cancel does (`onCancel`, then closes) and is off while Cancel is. Cancel keeps the first focus.

### Consumer actions

- None. To use it: `showClose` on **AlertDialog** — **Components/Dialog → Reference — alert dialog with a close button**.
