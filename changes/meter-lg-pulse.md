---
bump: patch
---
**Meter: an 8px `lg` goal bar and a `pulsing` fill.**

- **Meter** `size="lg"` (new): an 8px fully rounded bar with a solid fill and no knob — a goal that stands on its own ("97 of 100 followers"). `xs`, `sm` and `md` are unchanged.
- **Meter** `pulsing` (new, default `false`): a gentle 2s pulse on the fill only. A layer over the fill breathes toward the text colour and back, so the fill only gains contrast on its track (light 7.05:1 at rest, 8.74:1 at the peak; dark 3.99:1 → 5.78:1). The track and the value text are unchanged. Still under `prefers-reduced-motion: reduce`. Shown on the `primary` tone.
- **Meter** dark fill (every size, `primary` tone): lifted from `--color-primary` (#5a6d85, 2.45:1 on the track over the page, 2.11:1 over a card) 25% toward white in oklch (#8190a2): 3.99:1 over the page, 3.44:1 over a card. The track is unchanged, so the empty part still reads as empty. New token `--color-meter-fill` (the primary in light and the kit themes, the lift in `[data-theme="dark"]`; follows a `--color-primary` override); `--meter-fill` still wins. Light is unchanged.
- **Pattern — goal bar** (new, Components/Meter): `FollowerGoal`, a label, the written figure and an `lg` pulsing meter.

### Consumer actions

- None.
