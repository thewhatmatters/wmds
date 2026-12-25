---
bump: patch
---
**MoreMenu, Notice: a long handle breaks after a dot or an underscore.**

- A handle or an address that doesn't fit on one line in a **MoreMenu** row (`label`, `description`) or a **Notice** `title` broke in the middle of a word ("@mayasceramicsandglazes_portlan / d"). It now breaks after a dot or an underscore when it has one. A word that fits on a line stays whole, as before; the accessible name and the copied text are the same. It works for text given as a string.
- In the page such a word (12 characters or more, with a dot or an underscore inside) is a `span` of its own.

### Consumer actions

- A test that finds a **Notice** title with such a word by its own text (Testing Library `getByText`): use the role, or the element's `textContent`.
