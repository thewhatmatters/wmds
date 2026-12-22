---
bump: patch
---
**Avatar: the ring is drawn inside the named size. Visible change: every bordered avatar is 2px smaller on the outside.**

- **Avatar** `appearance="ring"` (the default) with initials, the person glyph or `fallback="empty"`: the 1px hairline was drawn outside the box, so a 32px avatar showed 34px and a 24px one 26px. It is now inside: the named size is the outer size at every size (20, 24, 32, 36, 48, 128px), the same as a photo; the initials and the glyph stay centred. Nothing around an avatar moves — the ring never took layout space — but the drawn circle is 1px smaller on each side.
- Unchanged: photos (they have no ring), `appearance="filled"` (no ring), the logo, and the presence dot.
- Where it shows in WMDS: **MoreMenu** account trigger without a photo, **Badge** `avatar` without a photo, and the patterns that use initials avatars — **AppShell** (sidebar and rail), **ChatDock** / **PromptBar** mark, **PageHeader** app header, **StickyHeader**, **LinkTile** source mark, **Avatar → Pattern — dropdown row**, **Guides/Profile typography**.

### Consumer actions

None. A layout that counted on the 2px outside the ring (an avatar overlapping a neighbour by exactly its ring) looks 1px further apart on each side.
