---
bump: patch
---
**Kit themes: `pitchkit`, the default PitchKit kit.**

- **`[data-theme="pitchkit"]`** (new kit theme, light only): the WMDS light page `#f8f8f8` and white surfaces, ink `#171717` and muted `#6a6a6a` (lighter than light's `#404040`), the fill `#ebebeb`, white cards on a 1px `#e5e5e5` hairline with no shadow and a 20px corner (`--radius-surface`), the slate primary `#39485c` with `#fafafa` on it, also as `--color-brand` and `--color-chart-categorical-1` (bars, meters and chart marks), and display steps in Geist Serif at regular weight, as Paper. Set on `<html>` or on a wrapper; like the other kit themes it re-derives its mixed roles (hovers, the brand tint, the field, the skeleton) on that wrapper and owns its palette, so the page-colour knobs set on `:root` don't reach inside it.
- **Foundations → Themes**: **Reference — Pitchkit kit page** and **Reference — Pitchkit beside Paper**, a sample kit at 1440 and 390.

### Consumer actions

- None. To use it, set `data-theme="pitchkit"` on the kit's page wrapper.
