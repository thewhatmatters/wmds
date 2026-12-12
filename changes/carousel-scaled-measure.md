---
bump: patch
---
**Carousel: Previous and Next work in a Dialog that scales in.**

- **Carousel** measured its items in screen pixels, so a row first measured while a parent was scaled (a **Dialog** panel scales in from 0.96) kept snap points a few percent short. On the second item, Previous stepped to that short point and scroll snapping pulled the row back, so it never reached the first item and the counter stayed on "2 of 3". The row now measures in layout pixels: snap points, the controls' `aria-disabled`, the counter, `onIndexChange`, `loop`, a mouse drag and the follow cursor stay right inside any scaled parent.

### Consumer actions

- None.
