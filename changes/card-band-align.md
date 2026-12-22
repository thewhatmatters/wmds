---
bump: patch
---
**Card band: every title at the same height, end controls on the inset's edge, info after the last word; header info opens on a tap.**

- **Card** `variant="band"`: the title row is always 28px, with or without info or `end`, and the band's content starts 12px from its top, so a one-line title sits 16px down whatever the band holds — beside an info button, an aside, an `end` control, all of them or none — in a **Card.Group** and alone. A lone one-line band looks as before (52px, title centred). A band whose content is taller than one line moves 2px down inside it; a band without info or `end` whose aside or range stacks under the title gains 4px.
- **Card** `variant="band"` `end`: a control taller than 28px (a 44px **MoreMenu** text trigger, a 36px button) is centred on the title row and no longer makes the band taller (a band with one was 64px; it is 52px).
- **Card** `variant="band"` `end`: a control with no fill at rest at the end of the slot — a ghost **Button** `xs` / `sm` / `md`, a **MoreMenu** text trigger or kebab, a ghost **IconButton** — moves out by its own padding, so its label, chevron or glyph ends on the inset content's edge (the figures under it) at every width and in RTL. It was 13px short from `md` and 9px short below it. Its hover fill and focus ring stay inside the card. Filled and outlined controls (**SegmentedControl**, a secondary button) and a ghost `lg` button keep their place.
- **Card** `variant="band"` with `info`: the info button follows the title's last word 6px after it, also when the title wraps (it was after the widest line's box, 27–39px away on a phone) and never takes a line of its own, even after a word too long for a line. It stays outside the heading, so the heading's name is the title alone, and keeps its focus ring, touch area and tooltip.
- **Card.Header** `info` (a string, any header): the info button opens its tooltip on a tap as well as on hover and focus — a tap on a phone showed nothing — and a tap elsewhere or Escape closes it. On a touch screen the 28px button takes taps in a 44px square.

### Consumer actions

- If an app added its own margin to line a band's `end` control up with the inset content, remove it.
