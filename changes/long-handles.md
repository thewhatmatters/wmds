---
bump: patch
---
**MoreMenu, Notice: a long handle breaks after a dot or an underscore.**

- A handle or an address that doesn't fit on its line in a **MoreMenu** row (`label`, `description`) or a **Notice** `title` broke in the middle of a word ("@mayasceramicsandglazes_portlan / d"). A word of 12 characters or more now breaks after a dot or an underscore when it has one, and the words after it go on in the same line. Such a word may also break there where it moved whole to the next line before ("We can't read @the. / sunday_club today"). A part that is longer than the line still breaks inside.
- The accessible name and the copied text are the same. It works for text given as a string.

### Consumer actions

- None.
