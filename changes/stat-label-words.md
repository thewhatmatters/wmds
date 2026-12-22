---
bump: patch
---
**Stat: a label breaks only between words.**

- A label in a `divided` **Stat.Group** cell no longer breaks inside a word. Before, "Engagement" split into "Engagemen" / "t" in a two-across row of tabs with info buttons at a 305px layout.
- The label is never narrower than its longest word. When that word doesn't fit beside the info button, the whole label moves under the button and uses the cell's full width. It never splits a word, clips, runs under the button or runs past its cell.

### Consumer actions

- None.
