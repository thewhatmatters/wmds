---
bump: patch
---
**Select: Escape after a mouse press in Safari closes the list, not the dialog.**

- **Select** (and every list that keeps focus on its trigger): Safari doesn't focus a button on a mouse press, so a list opened with the mouse never got Escape or the arrows — Escape closed a **Dialog** or **Sheet** around it and lost the form. The trigger now takes focus as the list opens, so Escape closes the list only and focus stays on the trigger. **MoreMenu**, **Breadcrumb**, **Tab** More and **SiteNav** More already move focus onto their rows; **Combobox** is a text field; **Popover** moves focus into its panel. All are checked in WebKit by the new `npm run check:menus-webkit`.

### Consumer actions

- None.
