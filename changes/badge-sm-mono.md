---
bump: patch
---
**Badge: `size="xs"` — a 16px pill for a tag inside a control (a tab's "Pro").**

- New `size="xs"`: a 16px pill with 6px sides and 10px text (`--font-size-xs`). With `mono` it is 10px mono caps with the 0.12em tracking. It is for text labels only; a status pill and an `avatar` badge draw at `sm`. Text contrast meets AA (4.5:1) on solid, muted and outline badges in light and dark.
- `sm` (20px, the default) and `md` (24px) are unchanged, `mono` included (12px).
- **Components/Tab**: the "Pro" `end` badge in every Tab story is now `size="xs"` `mono`. Re-copy **Pattern — tab with a plan badge** and **Pattern — page tabs as a pill** if you pasted them.
- New **Components/Badge → Reference — mono by size**: xs, sm and md, mono and plain, solid, muted and outline, light and dark.

### Consumer actions

- A tab's "Pro" (or any mark in a Tab `end`): set `size="xs"` on its **Badge**, e.g. `<Badge size="xs" emphasis="outline" mono>Pro</Badge>`.
- None otherwise.
