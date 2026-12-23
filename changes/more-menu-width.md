---
bump: patch
---

**MoreMenu** no longer breaks a short word. On a phone "Sorted by reach" opened a menu 91px wide that drew "Reach" as "Reac" and "h".

- The menu is as wide as its longest label with the icon before it and the tick after it, up to 8px from the window's edges. The menu's border, the tick's full 16px and a leading picture wider than an icon (an **Avatar**) were not counted.
- A word breaks only when the window itself is too narrow for it.
- A long action label is no longer held to 288px: it stays on one line while the window has room. The `header` is still held to 288px and truncates.
- The lists of **Select**, **Breadcrumb**, **Tab** and **SiteNav** More are measured the same way, so a list sized from its rows is a few pixels wider. A **Select**'s field keeps its width.

### Consumer actions

None.
