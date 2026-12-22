---
bump: patch
---
**Card and Stat: top and bottom room apart from the sides, a label in the text colour, a figure size.**

- **Card** (layout): the knob `--card-inset-block` (default 16px, as before) sets the room above **Card.Header**, under **Card.Footer** and the edge **Card.Media** cuts through, apart from the side inset `--card-inset`.
- **Stat.Group** `variant="divided"`: the knob `--stat-divided-inset-top` sets a cell's top alone (default `--stat-divided-inset-block`, as before); a tab's info button follows it.
- **Stat** / **Stat.Tab**: `labelTone` `muted` (default, as before) / `primary` draws the label in the text colour at the same size and weight. The knob `--stat-value-size` replaces the `xl` figure's size (default 28px on phones → 36px from 1280px, as before).
- New export: `statLabelTones`, type `StatLabelTone`.

### Consumer actions

- None. To use them: `[--card-inset-block:1.25rem] xl:[--card-inset-block:1.5rem]` on the **Card**, `xl:[--stat-divided-inset-top:1.25rem]` on the **Stat.Group**, `labelTone="primary"` and `[--stat-value-size:2.25rem]` on a **Stat** — **Components/Stat → Reference — block insets, primary labels, a figure size**.
