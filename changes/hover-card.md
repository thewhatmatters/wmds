---
bump: patch
---
**HoverCard: a preview beside a link or a table cell.**

- **HoverCard** (new, organism): **HoverCard**, **HoverCard.Trigger** and **HoverCard.Content**, on Base UI's PreviewCard (already a dependency). The content sits on **Popover**'s surface, radius and shadow, with `side` / `align` / `sideOffset` as on **Popover** and `size` `sm` (18rem, default) / `md` / `lg`.
- Opens after 300ms on mouse hover and on keyboard focus, 150ms while another card is open or just closed; at once on a mouse click or Enter / Space (`openOnClick`, default on). Stays open while the pointer is over the card, so its link can be pressed. Escape closes it (focus goes back to the trigger when it was in the card), as do leaving, a press outside, and focus leaving both.
- Non-modal: Tab from the trigger enters the open card, Shift+Tab from its first stop goes back, Tab past its last stop moves on and closes it. The trigger has `aria-expanded` and `aria-controls`; the card is a `dialog` named by `aria-label`.
- Never opens from a tap: on a touch screen the trigger's own `onClick` runs, so an app opens a **Sheet** with the same content there. Reduced motion: no fade or scale.

### Consumer actions

- None. For a table's Top post preview, paste **Components/HoverCard → Pattern — top post preview**.
