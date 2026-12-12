---
bump: patch
---
**Toaster: the notification stack sits in a region landmark.**

- **Toaster:** the portal now renders `<section aria-label="Notifications">` around its `<ol>`, so axe's `region` rule no longer fails on every page that mounts a Toaster. `aria-label` names the section (the list itself is unnamed), and `data-position` and `className` move to the section. Nothing moves on screen.
- **Toaster:** the `status` / `alert` live role moved from the `li` onto the toast's content inside it (a list item can't take a live role: axe `aria-allowed-role`, `list`), and toasts stacked behind the newest one are `inert` as well as `aria-hidden`, so their buttons leave the tab order (axe `aria-hidden-focus`). Announcements are unchanged.

### Consumer actions

- None. A test that finds the stack with `getByRole("list", { name: "Notifications" })` now finds it with `getByRole("region", { name: "Notifications" })` and the list inside it.
