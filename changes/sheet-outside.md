---
bump: patch
---
**Sheet.Outside: links outside the panel, inside the sheet.**

- **Sheet.Outside** (new): a child of **Sheet** beside **Sheet.Content** for links that belong to the page — Privacy, Support, Delete your data — under a sheet that can't be closed. The same idea as **Dialog.Outside**. It renders in the sheet's portal after the panel, so it is inside the dialog (`aria-modal`) and its focus trap (Tab: the panel, then these, then back), but outside the panel's box: a pill on the scrim 12px above a bottom sheet, or under a side sheet's panel above the window's bottom (or its safe area). The pill's ground is the page's text colour (`--color-text-primary`) and its ink the page colour, so links inside (**TextLink**) and their focus ring read on the scrim in light and dark; each link or button in it is a 44px-tall hit area at the caption size. `as="nav"` with `aria-label` for a set of links. A press on the pill does not dismiss the sheet; the scrim around it still does. Copy **Components/Sheet → Pattern — links outside the sheet**.
- **Sheet:** the element with `role="dialog"` (and the `id` from **Sheet.Content**) is now a column that holds the sliding panel; the panel inside it slides. A side sheet's width moves to that column. Nothing changes on screen, but a test or style that reached the panel as the `role="dialog"` element should now look at its first child.

### Consumer actions

- None, unless an app's own tests or styles target the Sheet panel through `[role="dialog"]`: point them at its first child.
