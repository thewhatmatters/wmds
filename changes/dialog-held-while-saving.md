---
bump: minor
---

**Dialog: nothing can be cancelled while it saves.** While the primary of **Dialog.Footer** has `status: "loading"`, Cancel and the close are off (dimmed, same size and place, `aria-disabled`), and Escape and a press outside do nothing. Before, "Discard" closed the dialog but the save went on, so the change was saved anyway. There is no "Discard changes?" during a save, and one that is already open goes away. When the status ends everything works again at once and the focus stays on the primary. In nested dialogs only the one that saves is held. `disabled` without a status changes nothing.

**AlertDialog**: Escape and a press outside do nothing while `confirmStatus` is `loading` either. Its Cancel and close were off already.

### Consumer actions

- **Give every save in a dialog a time limit** (for example `AbortSignal.timeout(20_000)` on the request) and clear the status when it ends. A save that never ends keeps people in the dialog.
- **Remove your own guards** that turned `unsaved`, `dismissOnEscape` or `dismissOnBackdrop` off during a save. They still work, but aren't needed.
- **A dialog that let people cancel a running save** with Cancel: put that action somewhere else, for example a "Stop" button in the footer's `start`.
