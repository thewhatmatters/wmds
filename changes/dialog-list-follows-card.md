---
bump: patch
---

**Dialog: an open list follows the card above a phone keyboard.**

With a phone keyboard up, a centred **Dialog** card moves with the visible area. When that area moved while the keyboard stayed up (the page scrolling under the keyboard), the card moved but an open **Combobox** or **Select** list stayed where it was and covered the field, until the next keystroke. The list now measures again once the card is at its new place, so it stays under the field, for a jump or for many small steps. While the card slides as the keyboard opens or closes, the list is placed again each frame before that frame is drawn, and once more when the slide ends. With reduced motion the card moves at once and the list moves with it.

### Consumer actions

None.
