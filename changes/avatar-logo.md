---
bump: patch
---
**Avatar: a one-colour logo in the text colour.**

- **Avatar** `logo` (with `appearance="filled"`): a one-colour logo file (an SVG, or a PNG with transparency) drawn as a CSS mask in the text colour, so it follows light, dark and kit themes — 22px in the 32px size (`smd`), 16px in the 24px size (`sm`), centred. Only the file's shape is used; its own colours never show. While the file loads the filled circle is empty; a file that fails (a mask has no error event, so Avatar loads it once more to check) shows the initials, or the `fallback`. Forced colours draw it in the system text colour. A file from another origin needs CORS (`Access-Control-Allow-Origin`), as every CSS mask does. A photo (`src`) wins over `logo`; `ring` ignores it. Named by `name`, or hidden with `decorative`.
- New: **Components/Avatar → Pattern — one-colour logo** (`BrandLogoList`).

### Consumer actions

None. A brand list with one-colour logos: pass `logo` with `appearance="filled"`, or paste **Pattern — one-colour logo**.
