---
bump: patch
---
**Dialog footer stays equal on phones; tooltips draw above dialogs and sheets.**

- **Dialog.Footer**: below 640px Cancel and the primary keep equal widths while the primary is disabled with a `disabledReason` (they came out 191 / 159px instead of 175 each: the primary's tooltip wrapper has no padding, and a flex share never shrinks a padded button below its padding). The phone row is now equal grid columns, so every state matches.
- **Tooltip**, **Popover**, **HoverCard**: opened inside an open **Dialog**, **AlertDialog**, **Sheet** (including a **Popover** `phone="sheet"`), **Panel** or **IntakeModal**, they portal into that overlay instead of `document.body`, so they draw above it (they were at z-50 under the overlay's z-100 and never showed on phones) and stay inside its focus trap. `container` still overrides it.

### Consumer actions

- None. Remove any `container` or z-index workaround you added to show a Tooltip inside a sheet or dialog.
