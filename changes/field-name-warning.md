---
bump: patch
---
**Input, TextArea, Search, Select: no false warning about a missing name.**

- The console said "Provide `label`, `aria-label`, or `aria-labelledby`" for a field that a label of the app's own names: a `label` with `htmlFor`, a `label` around the field, or **Field**'s. Now it looks at the page first and warns only when nothing names the field, once instead of on every render (in an effect, so not in the server's log). The fields themselves are unchanged. A label that is empty, or holds only a picture with `alt=""` or an empty `aria-label`, is no name. **Combobox** still asks for `label` or `aria-label`: its list takes its name from them.

### Consumer actions

- None.
