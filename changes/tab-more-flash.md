---
bump: patch
---
**Tab and SiteNav: no More for a frame after one big resize.**

- **Tab**: a resize in one step from a phone width to a desktop width (320 to 1440) no longer shows the tabs folded into More for a moment before they all come back. The row was still pinned to the tabs' total from the phone breakpoint when the first pass measured it; the pass now writes the new total first and then measures the space the tabs really have.
- **Tab**, **SiteNav**: on a window resize the new fit is committed before that frame is drawn, so a row that grows past its folded items shows them at once instead of drawing the old fit (More) for a frame first.

### Consumer actions

- None.
