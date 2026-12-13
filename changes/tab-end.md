---
bump: patch
---
**Tab: `end` content after the label.**

- **Tab** takes `end` — a small mark after the label (and `count`), such as a **Badge** `size="sm"` "Pro" on a tab that needs an upgrade. It shows in the tab, moves with the tab into **More**, and counts toward the overflow fit. The tab's content is its accessible name (no `aria-label`), so the visible words — a mono, uppercased "PRO" included — stay in the name (WCAG 2.5.3, label in name); a visually hidden comma before spoken `end` content reads "Pitches, Pro" ("Members 8, Pro" with a count), in the tab and in the More menu. An `end` marked `aria-hidden` adds no comma.
- New **Components/Tab → Pattern — tab with a plan badge**.

### Consumer actions

- None. To mark a tab, pass `end={<Badge size="sm" emphasis="outline" mono>Pro</Badge>}` instead of putting a Badge in the label. An icon-only `end` takes its own `aria-label`, or `aria-hidden` when it only decorates.
