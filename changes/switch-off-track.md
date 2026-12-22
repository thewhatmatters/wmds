---
bump: patch
---
**Switch: the off track is filled grey.**

- **Switch** off: the track is filled with `border-control` (about 3.4:1 on white, 4.5:1 for the knob in dark) instead of the page colour, so an off switch reads as a control at a glance. The knob stays the surface colour.
- Not ready (`aria-disabled`): the same grey track at 50%, still focusable with its reason.
- On, sizes, the focus ring, and the error and warning outlines are unchanged.
- No WMDS component composes **Switch**; every Switch in an app changes look.

### Consumer actions

- None. Every off **Switch** draws the grey track; check any screenshot tests that include one.
