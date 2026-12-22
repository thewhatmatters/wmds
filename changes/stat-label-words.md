---
bump: patch
---
**Stat: a label breaks only between words.**

- A label in a `divided` **Stat.Group** cell no longer breaks inside a word. Before, "Engagement" split into "Engagemen" / "t" in a two-across row of tabs with info buttons at a 305px layout.
- The label is never narrower than its longest word. Below `sm` (640px) the gap between the label and the info button closes from 8px to 4px, which fixes the 305px case on its own.
- When the longest word still doesn't fit beside the button, the button follows the label's last word on the same line. It moves to the next line, under that word, only when the word and the button can't share a line inside the cell. The label always comes first, figures stay aligned across the row, and the button keeps its 44px touch target.

### Consumer actions

- None.
