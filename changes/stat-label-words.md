---
bump: patch
---
**Stat: a label breaks only between words.**

- A label in a `divided` **Stat.Group** cell no longer breaks inside a word. Before, "Engagement" split into "Engagemen" / "t" in a two-across row of tabs with info buttons at a 305px layout.
- The label is never narrower than its longest word, so a word wider than its box uses the gap before the info button. It never splits, clips or runs past its cell.

### Consumer actions

- None.
