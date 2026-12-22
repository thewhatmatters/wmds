---
bump: patch
---
**Stat.Group: `lead="full"` for a divided row — one lead figure across, two under it, on phones.**

- **Stat.Group** `lead`: `"full"` (opt-in) puts the first cell of a `variant="divided"` row across the whole first row below lg (the lead figure, such as Followers) and the rest two across under it. The hairlines are drawn for that layout: one under the lead, one between the two below, and the rule under the row, the same colour in light and dark. From lg the row is `columns` across, as without it. Default unchanged (two across from the first cell). Works with **Stat.Tab** cells too. `StatGroupLead` is exported.
- New **Components/Stat → Pattern — lead figure on phones** (`KitFigures`) and **Reference — lead figure at 390, light and dark**.

### Consumer actions

- PitchKit's Kit figures (Pitchkit theme, phone): add `lead="full"` to the divided **Stat.Group**, or copy **Pattern — lead figure on phones**.
- None otherwise.
