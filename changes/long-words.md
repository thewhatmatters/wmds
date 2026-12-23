---
bump: patch
---
**Long words wrap inside their box: Combobox, Notice, Popover; a tall AlertDialog body scrolls from the keyboard.**

- **Combobox**: a row's label and the line in an empty list ("No tag matches …", "Suggest …") wrap, and a word longer than the list (about 30 letters at 390px) breaks instead of being cut at the list's edge.
- **Notice** (an **AlertDialog** `notice` at 320px with 200% text): a word longer than the line breaks inside the box instead of running past it. In a very narrow box the copy goes under the icon and the close, so ordinary words stay whole; the padding is 16px at every text size.
- **AlertDialog**: when its body is taller than the window (320px with 200% text) it scrolls and takes the focus in the tab order, so a keyboard can scroll it, as **Dialog.Body** does. Cancel keeps the first focus.
- **Popover**: a word longer than the title's line (200% text in a small popover) breaks before the close instead of running 14px under it.

### Consumer actions

- None.
