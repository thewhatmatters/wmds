---
bump: patch
---
**At 320px with 200% text: Stat, PriceList, RankedBars, chart labels and a Button `wrap` reflow instead of cutting or overlapping (issue 163).**

- **Stat.Group** `variant="divided"`: when a cell would be under about 7rem (the row under 14rem), the row goes to one column with a rule between rows, so labels, figures and info buttons stay in their cell.
- **Stat** at larger text: a `divided` cell in that one-column form, and a tile narrower than 14rem, keep their padding in px (16px; a 20px `md` tile goes to 16px from 120% text), as **Notice** does, so a label word breaks only when it is wider than the cell itself. At normal text nothing changes.
- **Stat** with an info `action` (standalone, and `divided` cells): the button follows the label's last word, or moves to the next line, when the label is too narrow beside it — the label no longer runs under it. The room it needs is measured in rem, so it holds at 200% text. A word wider than the whole line (a wide face at 200% text) breaks inside it rather than run out of the cell.
- **PriceList**: under 14rem the price goes on its own line under the name and note, and names break only between words.
- **PriceList** and a `divided` **Stat.Group** now take their width from their parent: in a parent sized by its content (`inline-flex`, `w-max`, a flex row item with no width) they have none of their own and collapse.
- **Chart.RankedBars**: a long label wraps instead of ending in an ellipsis.
- **Chart.Cartesian** and **Chart.CalendarHeatmap**: an axis or month label that would touch one already shown is hidden in place (nothing moves); a Cartesian chart keeps its latest tick. The labels are measured again when only their size changes (the text size, a face that loads late).
- **Button** `wrap` (new, opt-in): in a narrow pill the side padding gives way and the label wraps between words, centred, in balanced lines; the size's height stays the least height.

### Consumer actions

- If a **PriceList** or a `divided` **Stat.Group** sits in a parent sized by its content (`inline-flex`, `w-max`, a flex row item with no width), give it or that parent a width.
- Otherwise none. Optional: set **Button** `wrap` on a pill that can get narrow (a bar on a phone, a card's call to action) — **Reference — a label that wraps in a narrow button**.
