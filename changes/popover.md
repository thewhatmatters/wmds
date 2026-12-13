---
bump: patch
---
**Popover: an anchored panel of any content.**

- **Popover** (new), on Base UI Popover (already a dependency through **Tooltip**): **Popover** (`open` / `defaultOpen` / `onOpenChange`), **Popover.Trigger** (`render={<Button />}` — gets `aria-haspopup="dialog"` and `aria-expanded`), **Popover.Content** (`title` names the dialog, or `aria-label`; `description`; `side` `bottom` and `align` `start` by default, flipping and shifting to stay 16px inside the viewport; `size` `sm` / `md` / `lg` — 18 / 22 / 28rem, never wider than the viewport less 32px; a close **IconButton**, `showClose`, on by default).
- Non-modal: focus moves in on open and back to the trigger on close; Escape, a press outside, and Close dismiss it.
- `phone="sheet"` presents the same trigger and content as a bottom **Sheet** below `sm` (640px) — scrim, focus trap, the same title.
- New **Components/Popover → Pattern — share popover**.

### Consumer actions

- None.
