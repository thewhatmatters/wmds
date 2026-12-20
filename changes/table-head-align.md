---
bump: patch
---
**Table: `TableHead` `align` now aligns the header.**

- **TableHead**: `align="end"` and `align="center"` had no effect. The header cell always carried `text-start`, and in the built CSS that rule came after `text-end` and `text-center`, so the label stayed at the start while its column's cells moved. Now the header carries only the alignment `align` sets (default `start`), so an `end` header lines up with its figures and a `center` header is centred over its cells. **TableCell** was already correct and is unchanged. A header with no `align`, or with `align="start"`, looks the same as before.

### Consumer actions

- Remove any override you added to right-align or centre a header (for example `className="!text-end"` on a **TableHead** `align="end"`). `align` does it now.
