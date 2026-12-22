---
bump: patch
---
**Meter: an 8px `lg` goal bar and a `pulsing` fill.**

- **Meter** `size="lg"` (new): an 8px fully rounded bar with a solid fill and no knob — a goal that stands on its own ("97 of 100 followers"). `xs`, `sm` and `md` are unchanged.
- **Meter** `pulsing` (new, default `false`): a gentle 2s pulse on the fill only. A layer over the fill breathes toward the text colour and back, so the fill only gains contrast on its track (light 7.05:1 at rest, 8.74:1 at the peak; dark 2.45:1 → 4.22:1). The track, the value text and the resting colours are unchanged. Still under `prefers-reduced-motion: reduce`. Shown on the `primary` tone.
- **Pattern — goal bar** (new, Components/Meter): `FollowerGoal`, a label, the written figure and an `lg` pulsing meter.

### Consumer actions

- None.
