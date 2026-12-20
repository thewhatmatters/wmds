---
bump: patch
---
**Stat.Group: `aligned` lays out a row without tabs the way a row with tabs is.**

- **Stat.Group** `aligned` (new, default `false`): in a row of plain **Stat** tiles (no **Stat.Tab**), label rows share the tallest one's height per visual row so the values line up, labels stop at two lines with an ellipsis (the whole label stays in the tile's text), and an `action` overhangs into the tile's padding instead of taking room from the label, so a label gets the same width as in a row with tabs. A group with tabs is always laid out this way; `aligned` changes nothing there.
- Without `aligned`, a row without tabs is laid out as before.
- New **Pattern — aligned row without tabs**.

### Consumer actions

- PitchKit: on the insights metric row, pass `aligned` to **Stat.Group** when it renders without **Stat.Tab** (an account with no tabs to show), so the row matches the tab layout. Nothing else changes; other apps need no action.
