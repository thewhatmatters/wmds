---
bump: patch
---
**AppShell: a wide content rail, and no title bar when there's no title.**

- **AppShell** takes `rail`: a content rail beside the page from `lg` — an `aside` named `labels.rail` (default "Overview"), `railWidth` wide (default `27.5rem`, never more than half the shell), full height and sticky, scrolling on its own when taller. `railSurface` `body` (default) / `muted`; `railSide` `start` (default — the skip link jumps past it) / `end`.
- Below `lg`, `railBelowLg` picks what it becomes: `strip` (default) shows `railStrip` above the page, in the page's own scroller so a **StickyHeader** in it sticks; `sheet` opens the rail in a **Sheet** (`railOpen` / `defaultRailOpen` / `onRailOpenChange`, or `useAppShell().railOpen` / `setRailOpen`); `hidden` shows neither.
- `height`: `fill` (default — the parent's height, as before) or `viewport` (`100dvh`, a shell that is the whole page). Set the shell's height with it, not with a height class in `className` (the root's own class would win, the document would scroll, and a strip would never stick).
- `title` is now optional. Without it the shell renders no title bar; the page holds its own `h1`.
- New **Components/AppShell → Pattern — kit rail** (rail, collapsing strip, a **Tab** with a Pro **Badge**, and a share **Popover**). The full contract is in **docs/component-contracts.md → AppShell — content rail**.

### Consumer actions

- None. Shells without `rail` render as before. A shell that is the whole page can pass `height="viewport"` instead of a parent with a fixed height; if you pasted **Pattern — kit rail** from an earlier build of this branch, replace `className="h-dvh"` (or `!h-dvh`) with `height="viewport"`.
