---
bump: patch
---
**Menus inside a Popover, and an AlertDialog error.**

- **MoreMenu**: the menu now opens in a portal (the open overlay it sits in, else the page), so inside a **Popover** it opens at its trigger instead of somewhere else in the panel. It also flips above the trigger when it doesn't fit below and there is more room above, and its height stops at the screen's edge. Tab from an open menu moves on from the trigger, as before.
- **Popover**: while a menu or list inside it is open (**MoreMenu**, **Select**, **Combobox**), Escape and a press outside close that menu and leave the popover open. With no menu open they close the popover as before.
- **AlertDialog** `notice`: a **Notice** at the top of the body, above the description, for a confirm that failed. The description still describes the dialog.
- **AlertDialog**: when Cancel and the confirm don't fit side by side (200% text on a phone, a long label) they wrap onto lines of their own instead of running out of the panel.
- New: **Components/Popover → Reference — menus inside**, **Components/Dialog → Reference — alert dialog with an error**.

### Consumer actions

- A test that finds an open **MoreMenu**'s menu inside its own container: look in `document.body` (the menu is in a portal now).
- A failed confirm in an **AlertDialog**: pass `notice={<Notice tone="error" live>…</Notice>}` instead of putting the error in `children`.
