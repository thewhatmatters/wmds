---
bump: minor
---

New: the terminal look, `data-look="terminal"` on `<html>` (Cadre v1, Product Designer's v6.2 Mono). It sits beside `data-theme` (light / dark), so it has both schemes. It sets Geist Mono for body and headings, a 13px base, square corners everywhere (round marks too), flat surfaces with a hairline instead of shadows, a greyscale palette with colour only for states, and a pixel loader for the "working" status mark. Without the attribute nothing changes. PromptBar's corner now reads `--radius-prompt` (default 1.625rem, unchanged).

### Consumer actions

- None for the default look.
- To use the terminal look, set `data-look="terminal"` on `<html>` (with `data-theme="dark"` for dark), and remove any app-level copy of these values.
