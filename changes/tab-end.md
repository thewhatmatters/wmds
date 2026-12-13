---
bump: patch
---
**Tab: `end` content after the label.**

- **Tab** takes `end` — a small mark after the label (and `count`), such as a **Badge** `size="sm"` "Pro" on a tab that needs an upgrade. It shows in the tab, moves with the tab into **More**, and counts toward the overflow fit. When `end` has text, the tab's accessible name spells it after a comma ("Pitches, Pro"; "Members 8, Pro" with a count), in the tab and in the More menu.
- New **Components/Tab → Pattern — tab with a plan badge**.

### Consumer actions

- None. To mark a tab, pass `end={<Badge size="sm" emphasis="outline" mono>Pro</Badge>}` instead of putting a Badge in the label. An icon-only `end` takes its own `aria-label`, or `aria-hidden` when it only decorates.
