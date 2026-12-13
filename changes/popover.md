---
bump: patch
---
**Popover: an anchored panel of any content.**

- **Popover** (new), on Base UI Popover (already a dependency through **Tooltip**): **Popover** (`open` / `defaultOpen` / `onOpenChange`), **Popover.Trigger** (`render={<Button />}` — gets `aria-haspopup="dialog"` and `aria-expanded`), **Popover.Content** (`title` names the dialog, or `aria-label`; `description`; `side` `bottom` and `align` `start` by default, flipping and shifting to stay 16px inside the viewport; `size` `sm` / `md` / `lg` — 18 / 22 / 28rem, never wider than the viewport less 32px; a close **IconButton**, `showClose`, on by default).
- Non-modal: focus moves in on open and back to the trigger on close; Escape, a press outside, and Close dismiss it.
- `phone="sheet"` presents the same trigger and content as a bottom **Sheet** below `sm` (640px) — scrim, focus trap, the same title.
- New **Components/Popover → Pattern — share popover**.

- Known axe finding in WebKit: the two pairs of focus guards Base UI puts around the popup are `role="button"` with no name on Apple's WebKit (intentional upstream, for VoiceOver), so axe reports `aria-command-name` there; Chromium passes. Keyboard paths (Tab and Shift+Tab out, Escape, focus return) work in Chromium and WebKit. SiteNav's mega menu (Base UI NavigationMenu) has the same finding.

### Consumer actions

- A WebKit axe gate: turn off only `aria-command-name` for `[data-base-ui-focus-guard][role="button"]` (no other rule, no other element). Don't hide or remove the guards — Tab out of the popover and focus return depend on them.
