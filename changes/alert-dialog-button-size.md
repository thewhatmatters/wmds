---
bump: patch
---
**AlertDialog: 44px Cancel and confirm buttons.**

- **AlertDialog** `buttonSize` (`"md"` default, or `"sm"`): Cancel and confirm are now **Button** `size="md"`, 44px tall — the touch-target minimum (ADR-0003). They were `sm` (36px), under 44px on every screen. `buttonSize="sm"` keeps the 36px buttons for a dense desktop-only tool. `alertDialogButtonSizes` and `AlertDialogButtonSize` are exported.

### Consumer actions

- An app that raised the buttons to 44px itself (a `min-h-11` on the dialog, as PitchKit does) can remove that.
- For the old 36px buttons, pass `buttonSize="sm"`.
