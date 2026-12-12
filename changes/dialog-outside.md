---
bump: patch
---
**Dialog.Outside: links outside the panel, inside the dialog.**

- **Dialog.Outside** (new): a child of **Dialog** beside **Dialog.Content** for links that belong to the page — Privacy, Support, Delete your data — under a dialog that can't be closed. It renders in the dialog's portal after the panel, so it is inside the dialog (`aria-modal`) and its focus trap (Tab: the panel, then these, then back), but outside the panel's box: a pill pinned 20px over the bottom of the window (or its safe area), centred on the scrim. The pill's ground is the page's text colour and its ink the page colour, so links inside (**TextLink**) and their focus ring read on the scrim in light and dark (white on the 50% scrim alone is under 4.5:1). `as="nav"` with `aria-label` for a set of links. While it shows, the overlay keeps the panel clear of it. Copy **Components/Dialog → Pattern — links outside the panel**.
- **Dialog:** the element with `role="dialog"` now fades and an inner box carries the scale and rise, so a fixed layer inside the dialog places itself against the window. Nothing changes on screen.

### Consumer actions

- None.
