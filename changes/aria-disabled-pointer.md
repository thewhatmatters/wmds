---
bump: patch
---
**Button: a disabled Button shows its Tooltip reason to mouse and touch. Switch: the off track has a 3:1 edge.**

- **Button** and **IconButton** `disabled` (`aria-disabled`) no longer set `pointer-events: none`.
  - Hover now reaches a **Tooltip** trigger around them.
  - Presses are still ignored in the click handler: no submit, no navigation, no `onClick`.
  - Hover and press styles are off while disabled, and the 70% dim and the not-allowed cursor stay.
- **Tooltip** `openOnTap` (new): a tap on the trigger opens it, and a tap anywhere else closes it. Use it for the reason a disabled control can't be used, since touch screens have no hover. Hover, focus and Escape work as before.
- **Dialog.Footer** `primary.disabledReason` uses it, so the reason opens on hover, a tap and focus.
- **Switch**: the off track's edge is `--color-border-control`, at least 3:1 against the page in light and dark (WCAG 1.4.11). It used to be the `--color-border` hairline, about 1.1:1.

### Consumer actions

- A Button wrapped in a `span` only so its **Tooltip** gets hover can drop the wrapper: `<Tooltip.Trigger render={<Button disabled>…</Button>} />`.
- Add `openOnTap` to that **Tooltip** so touch users see the reason.
