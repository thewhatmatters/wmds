---
bump: patch
---
**Notice and Chip: actions that fit a narrow notice, and chips for picked tags.**

- **Notice**: in a notice under 24rem wide (a phone, or any notice at 200% text) the action row takes the whole width, under the icon too, so buttons stay inside the notice; wider, the actions line up with the copy as before. A button never grows past the row. On a touch screen the close button takes taps in a 44 × 44px area (the 28px circle is unchanged).
- **Chip** `appearance="filled"` (removable chips): the grey fill with no hairline, for tags picked under a field. Default `surface` is unchanged.
- **Chip** `removeLabel`: the remove button's name when `children` is not one string ("Remove Beekeeping, waiting"); before, such a chip's × was "Remove item". A removable chip whose children are not a string and has no `removeLabel` now warns in development.
- **Chip**: a removable chip's label that wraps lines up at the start, beside its ×. One-line chips look the same.
- **Chip**: on a touch screen the remove × takes taps in a 44 × 44px area; it reaches 4px past the chip's end, so keep at least 8px between chips.
- New: **Components/Chip → Pattern — picked tags**, **Components/Notice → Reference — actions in a narrow notice**.

### Consumer actions

- A removable **Chip** with a non-string label (an icon and two words): pass `removeLabel`.
- Picked tags under a field: `appearance="filled"`, or paste **Pattern — picked tags**.
