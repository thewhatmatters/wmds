---
bump: patch
---
**Toast: above an element, a pill shape, and a time that stops.**

- **Toaster** `above`: show the toast above an element (a bar, or an open **Popover**, **Sheet** or **Dialog** through an element inside it) — centred, 12px over it, 16px or more from each side, next in the Tab order. Change the element and the toast fades out and in at the new place. `null`, no room above it, or a modal over it: the message is read out at once and the toast waits with its full time.
- **Toaster** `shape="pill"`: as wide as its words, 48px high, fully round, with 36px buttons. `card` stays the default and looks the same.
- A toast's own `shape` wins over the **Toaster**'s: `toast.add({ shape: "card", title, description })` shows a card in the place the pills use.
- `toast.add({ wait: false })`: when there is no place above the element (a dialog that stays open after the press), this toast shows at once at the Toaster's `position`, over the dimmed page. When the dialog closes, it fades out and comes back above the element for the time it has left. The others wait.
- Every toast stops its time while the pointer is on it or focus is inside, and starts the full time again after.
- `toast.focus(id)` moves focus to the toast's action. Focus goes back when the toast closes: to `returnFocus()`, or where it was. The same after a mouse press in Safari.
- New toast options: `announcement` (what screen readers hear in place of the words), `returnFocus`, `onClose`, and `tone: "loading"` (a spinner).
- A toast that loses its place while focus is in it gives focus back the same way, or takes it again when it shows. A long word in a card wraps instead of running over the buttons, and with very large text the buttons go under the words.
- Escape in a toast closes that toast only. A press on a toast no longer closes an open **Popover**.
- New pattern: **Components/Toast → Pattern — editing bar**. New type: `ToastShape`.

### Consumer actions

- None. Code that lists every `ToastTone` (a `Record<ToastTone, …>`) adds `loading`.
