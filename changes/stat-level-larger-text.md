---
bump: patch
---
**Stat: the figures of tiles side by side stay in place when the text gets larger on an open page.** With info buttons in the tiles, enlarging the text after the page had loaded could leave too much room under the labels: at 200% the figures sat 56px too low, and at some widths they were no longer level. The room is now measured again once the buttons have moved. A page that opens with large text never had this.

### Consumer actions

- **None.**
