---
bump: patch
---
**Dialog footer stays equal on phones; tooltips draw above dialogs and sheets; Dialog `initialFocus`; SelectableCard `markSize`; AlertDialog without a body; Dialog.Footer `notice`; Input `muted`, `statusIcon` and `fieldWidth`.**

- **Dialog.Footer**: below 640px Cancel and the primary keep equal widths while the primary is disabled with a `disabledReason` (they came out 191 / 159px instead of 175 each: the primary's tooltip wrapper has no padding, and a flex share never shrinks a padded button below its padding). The phone row is now equal grid columns, so every state matches.
- **Tooltip**, **Popover**, **HoverCard**: opened inside an open **Dialog**, **AlertDialog**, **Sheet** (including a **Popover** `phone="sheet"`), **Panel** or **IntakeModal**, they portal into that overlay instead of `document.body`, so they draw above it (they were at z-50 under the overlay's z-100 and never showed on phones) and stay inside its focus trap. `container` still overrides it.
- **Tooltip** `arrow`: the arrow now sits on the edge facing the trigger, behind the popup, pointing at the trigger. It used to sit at the popup's top-left and paint over the label (a letter went missing).
- **Dialog.Content** `initialFocus` (new): `first-field` (default, unchanged), `dialog` (the title, or the panel when there is no title, takes focus at `tabIndex={-1}` with no ring — a long form opens at the top with no phone keyboard, and Tab starts from there), or a CSS selector. New type `DialogInitialFocus`.
- **SelectableCard.Group** `markSize` (new): `md` (default, unchanged) or `lg` — the unpicked circle, the tick and the number at 28px, with a 16px tick and a 14px numeral, on cards and flush tiles. New `selectableCardMarkSizes` and type `SelectableCardMarkSize`.
- **AlertDialog**: with no `description` and no children there is no body wrapper, so the buttons sit 24px under the title instead of 48px (the **Dialog** `unsaved` "Discard changes?" guard).
- **Dialog.Footer** `notice` (new): a full-width row under the footer's hairline and 12px above the buttons — a **Notice** that a save failed, next to the action it is about.
- **Input** `muted` (new): a switched-off field that still takes typing — the muted fill (`bg-muted-surface`) and the muted value ink (`text-muted`, at least 4.5:1 on that fill in light and dark), on the plain and the affix field. It stays focusable and editable and is not `disabled`.
- **Input** `statusIcon={false}` (new): hides the trailing status icon while the edge keeps the status colour — for a field whose own message under it already shows one. Point the field at that message with `aria-describedby`. `loading` still spins.
- **Input** `fieldWidth` (new): the whole pill's width as a CSS length, with the prefix, suffix, icon and padding inside it, so fields with different affixes line up (`clamp(6.25rem, 17.15vw + 2.82rem, 8.5rem)` is 100px at 320, 112px at 390, 136px on desktop). It wins over `width`; `width` is unchanged (characters, the affix added on top). At 100px a md field with "$" and "/mo" leaves about 31px for the value, two or three digits.

### Consumer actions

- None. Remove any `container` or z-index workaround you added to show a Tooltip inside a sheet or dialog. For a long form that should open without a phone keyboard, set `initialFocus="dialog"` on **Dialog.Content**. Move a failed-save **Notice** from the end of the body into `Dialog.Footer notice`. For a row of rate fields with different affixes, replace hand-set widths with `fieldWidth`.
