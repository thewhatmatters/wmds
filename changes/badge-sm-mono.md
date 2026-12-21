---
bump: patch
---
**Badge: `mono` follows `size`.**

- `size="sm"` `mono` is now 10px mono caps (`--font-size-xs`, one step under the 12px `sm` label) with the same 0.12em tracking, `--font-size-xs`. It was 12px at every size, so a 20px pill such as a tab's "Pro" badge read large. `size="md"` `mono` is unchanged: 12px, the same as **Button** `mono`.
- Text contrast is unchanged and still meets AA (4.5:1) on solid, muted and outline badges in light and dark. The new **Components/Badge → Reference — mono by size** shows sm and md, mono and plain, in light and dark, and its test checks the sizes, tracking, pill heights and contrast.

### Consumer actions

- `Badge` defaults to `size="sm"`, so every `mono` badge without a `size` now draws its text at 10px in the same 20px pill: tab "Pro" badges, outline post tags and resource tags. To keep 12px mono text, pass `size="md"`, which makes a 24px pill.
- None otherwise.
