---
bump: patch
---
**Dialog, AlertDialog and Sheet: a field that takes focus is whole above the buttons.** With Tab or Shift+Tab a **TextArea**, or an **Input** with a "$" or a unit, could stop with part of its pill behind the footer or the header: the browser scrolls to the text inside the pill, not to the pill. The panel now scrolls the last bit. The focus ring of every control in the body has its room too (a tall notice the app focuses starts 4px under the header, not at its edge). A field taller than the room between header and footer stays where the browser puts it. Nothing changes until something takes focus, and a mouse press never moves the page. A `scroll-margin` of your own on `:focus-visible` works with it.

### Consumer actions

- **None.**
