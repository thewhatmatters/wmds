---
bump: patch
---
**Dialog: `size="xl"`, a 1040px panel for a wide picker.**

- **Dialog.Content** `size="xl"` (new): a 65rem (1040px) panel between `lg` (42rem) and `full`, for a wide picker or editor. Below `md` it fills the window the way `fullOnMobile` does (square corners, header and footer pinned and clear of the notch and the home indicator, only the body scrolls). `dialogSizes` now lists `xl`. The other sizes are unchanged.
- **Pattern — wide picker** (new, `PostPickerDialog`): a post picker (**SelectableCard** grid, up to six) in an `xl` dialog with Cancel and Done.

### Consumer actions

- None. For a picker drawn wider than `lg`, copy **Components/Dialog → Pattern — wide picker**.
