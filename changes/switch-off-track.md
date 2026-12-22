---
bump: patch
---
**Switch: the off track is filled grey.**

- **Switch** off: the track is filled with `border-control` (about 3.4:1 on white, 4.5:1 for the knob in dark) instead of the page colour, so an off switch reads as a control at a glance. The knob stays the surface colour.
- Not ready (`aria-disabled`): the same grey track at 50%, still focusable with its reason.
- On, sizes, the focus ring, and the error and warning outlines are unchanged.
- The switch's box is now exactly its track's width (32 × 28px `sm`, 40 × 36px `md`), so a settings row's switch ends on the row's edge instead of 2px past it. The touch tap area stays 44px tall and at least 44px wide.
- Right to left, the knob rests on the right when off and slides left when on, inside the track (it used to slide out of it).
- No WMDS component composes **Switch**; every Switch in an app changes look.

### Consumer actions

- None. Every off **Switch** draws the grey track; check any screenshot tests that include one.
