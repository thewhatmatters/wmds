---
bump: patch
---
**Combobox: Enter during a search keeps the text, and a clear tap area that stays off the text.**

- **Combobox**: Enter while `loading` picks nothing and now keeps the typed text — before, it put the last pick back or emptied the field ("york" became ""). It also no longer picks a row chosen with ↓ / ↑ while the search runs; press Enter once the results arrive.
- **Combobox**: the `clearable` control's touch tap area (`pointer: coarse`) is 44 × 44px at every `size` (it was 40px at `sm` and 48px at `lg`) and stops where the text ends, so a tap on the end of the text no longer clears the field. The circle and the field's layout are unchanged; at `size="sm"` the area passes the 32px field by 6px above and below and 8px at its end.
- The row Enter picks is the filled (active) row — after typing, when results arrive, and when they change; now covered by an interaction test.

### Consumer actions

- None.
