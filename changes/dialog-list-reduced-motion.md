---
bump: patch
---

**Dialog: with Reduce Motion on, an open list stays under its field above a phone keyboard.**

With the system's Reduce Motion setting on, the page's CSS gives every element a 0.01ms transition of every property. The **Dialog** overlay (whose padding places the card above a phone keyboard), the card's height cap and the **Dropdown** panel had no transition of their own, so each of them eased to its new place instead of jumping. An open **Combobox** or **Select** list then measured the card at its old place and covered the field. Each of the three now has no transition at all, so the card and the list are at their new places in the first frame after the move. If Reduce Motion is switched on while the page is open, the card no longer runs its slide either. Nothing changes with normal motion: these elements never eased before.

### Consumer actions

None.
