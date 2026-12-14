---
bump: patch
---
**AppShell: `insetBelowLg` — the page edge to edge on phones.**

- **AppShell** takes `insetBelowLg` (default `true`). With `false`, below `lg` (1024px) the page loses its 8px margin, its radius and its shadow, so the page and a `railStrip` meet both edges of the screen. From `lg` the inset card is the same as before. It works with or without a rail or a sidebar; the phone **Sheet** menu and the aside **Panel** behave as before.
- New **Components/AppShell → State — edge to edge below lg**.

### Consumer actions

- None. For an edge-to-edge phone shell, pass `insetBelowLg={false}`.
