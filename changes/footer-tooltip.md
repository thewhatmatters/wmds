---
bump: patch
---
**Dialog footer stays equal on phones; tooltips draw above dialogs and sheets; Dialog `initialFocus`; SelectableCard `markSize`; AlertDialog without a body.**

- **Dialog.Footer**: below 640px Cancel and the primary keep equal widths while the primary is disabled with a `disabledReason` (they came out 191 / 159px instead of 175 each: the primary's tooltip wrapper has no padding, and a flex share never shrinks a padded button below its padding). The phone row is now equal grid columns, so every state matches.
- **Tooltip**, **Popover**, **HoverCard**: opened inside an open **Dialog**, **AlertDialog**, **Sheet** (including a **Popover** `phone="sheet"`), **Panel** or **IntakeModal**, they portal into that overlay instead of `document.body`, so they draw above it (they were at z-50 under the overlay's z-100 and never showed on phones) and stay inside its focus trap. `container` still overrides it.
- **Dialog.Content** `initialFocus` (new): `first-field` (default, unchanged), `dialog` (the title, or the panel when there is no title, takes focus at `tabIndex={-1}` with no ring — a long form opens at the top with no phone keyboard, and Tab starts from there), or a CSS selector. New type `DialogInitialFocus`.
- **SelectableCard.Group** `markSize` (new): `md` (default, unchanged) or `lg` — the unpicked circle, the tick and the number at 28px, with a 16px tick and a 14px numeral, on cards and flush tiles. New `selectableCardMarkSizes` and type `SelectableCardMarkSize`.
- **AlertDialog**: with no `description` and no children there is no body wrapper, so the buttons sit 24px under the title instead of 48px (the **Dialog** `unsaved` "Discard changes?" guard).

### Consumer actions

- None. Remove any `container` or z-index workaround you added to show a Tooltip inside a sheet or dialog. For a long form that should open without a phone keyboard, set `initialFocus="dialog"` on **Dialog.Content**.
