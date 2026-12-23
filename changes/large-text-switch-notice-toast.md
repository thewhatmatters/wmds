---
bump: patch
---
**Larger text: Switch, Notice, Button, the Toast pill and the calendar heatmap ring.**

- **Switch**: the track's height, the knob and its travel follow the text size like the track's width, so an on switch reads as on at 130% and 200% text (the knob ends 1px from the track's end, also right to left). At 100% nothing moves. The touch tap area is 44 × 44px in Safari as well: WebKit did not stretch the hidden checkbox, so it took 36px (`md`) and 28px (`sm`).
- **Notice** with a close: under 9rem (a 288px space at 200% text) the words go under the icon and the close, so a word such as "Beekeeping" stays whole. Without a close nothing changes.
- **Button**: `xs` and `sm` are least heights like `md` and `lg`, so a label that wraps (a narrow notice at 200% text) makes the button taller instead of spilling out of it. One-line buttons keep their height.
- **Button** (pill): a label wider than its button ("Gardening" in a 166px notice at 200% text) takes the side padding down to 8px first, then wraps between words, then breaks inside a word only if that word is still too wide — never outside the pill. While the label fits, the padding is the size's, as before (a parent's `!px-*` too), and the button's least width is unchanged.
- **Toast** pill: when the buttons go under the words (very large text, a narrow window) they end as far in from the edge as the words start, not 5px from it.
- **Chart.CalendarHeatmap**: the chosen week's ring is placed again when the grid changes size (the text size, a face that loads late), so it stays on its column at 130% and 200% text.

### Consumer actions

None.
