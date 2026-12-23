---
bump: patch
---

**CodeInput**: every cell always shows. Where the cells at full size don't fit (a phone at large text, a narrow column) they shrink together until each digit has 8px on both sides; when that is still too wide they take two rows. `groups={[3, 3]}` puts one group under the other without the divider, and a field with one group folds into two rows in its box. Before, the last cells of each group were cut off: at 200% text on a phone only the first and the fourth showed. It is still one input: typing, pasting, autofill and what a screen reader hears are the same. The plain field before the page's scripts run fits its digits to the same box. At normal text size the only difference is in a column narrower than the cells (under 320px for six `md` cells, under 392px for `lg`), where the last cell of each group was cut and is now whole.

### Consumer actions

None.
