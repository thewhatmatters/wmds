---
bump: patch
---
**Input: prefix and suffix. Switch: a 44px tap area on touch screens.**

- **Input** `prefix` / `suffix` (new) draw short text inside the pill around the value: a sign or a unit ("$", "/day", "%").
  - The text is in the field's size and always muted: at rest, with a value, and while focused.
  - It is never part of `value`; `onChange` gets the typed text only.
  - A press on the prefix or suffix focuses the field. Keyboard focus rings the whole pill, in the status colour.
  - `prefixLabel` / `suffixLabel` set what screen readers hear after the value ("dollars", "per day"). The field's name stays its label.
  - `width` counts the affix.
  - Not with `icon` or `inline`. Over 6 characters warns in development.
  - A field without either is unchanged.
- **Switch**: on a touch screen (`pointer: coarse`) every size takes taps in a 44 × 44px area centred on the track. The track and the row keep their size, so an `sm` row stays 28px tall. Nothing changes with a mouse.

### Consumer actions

- None. To show a unit, copy **Components/Input → Pattern — rate with a unit**.
