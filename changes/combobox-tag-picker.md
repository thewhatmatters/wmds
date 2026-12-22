---
bump: patch
---
**Combobox: what a tag picker needs.**

- **Combobox** in a **Dialog**: a list below its field now ends above the dialog's footer instead of covering Cancel and Save. Lists elsewhere are unchanged.
- **Combobox** `listHeight="lg"`: the list runs to about 310px (default `md`, 240px, unchanged) and, when more rows match than fit, ends halfway through a row so it plainly scrolls.
- **Combobox** `listAppearance="floating"`: the list 8px under the field on the **Popover** edge (the `border` hairline and `shadow-floating`). Default unchanged.
- **Combobox** option `action`: a row after the results ("Suggest “Beekeeping”"), never filtered out and not counted. With no other match, `emptyText` and `emptyDescription` sit above it, the empty text in the full text colour, and the action row is highlighted.
- **Combobox** option `unavailable`: a row that is shown and reached by ↓ / ↑ but not picked by Enter or a tap (an "Added" tag) — `aria-disabled`, the muted text colour instead of 50% opacity, never the row a search highlights.
- **Combobox** `closeOnSelect={false}`: the list stays open after a pick, with the focus in the field.
- **Combobox**: a row's `end` text is part of its name ("Food, Added"); option `endLabel` gives the words when `end` is not text.
- **Combobox**: every new search (new text, not loading) highlights its first pickable row, with server results (`filter={false}`) too — before, only when the rows changed.
- **Combobox** and **Input** `labelEnd`: short muted text at the end of the label's line ("3 of 5"), tabular, also read as the field's description.
- New: **Components/Combobox → Pattern — tag picker**.

- **Combobox**: with a mouse, a row with a `start` item (a 24px **Avatar**) is 36px, as a text row is — 38px row to row, so six rows fit in the 240px list (it was 40px). A touch screen keeps 44px rows.
- **Combobox** in a **Dialog**: the list stays above the dialog's footer only while two rows still fit under the field; with a phone keyboard up it keeps to the visible area and stays below the field, as before.

- **Combobox**: clearing the text and pressing Enter now does what leaving the field does (with a pinned row it used to bring the old pick back). Opening the list and pressing Enter without typing still keeps the pick.

### Consumer actions

- None. A tag picker can paste **Pattern — tag picker** (`TagPicker`) in place of its own workarounds (a disabled "No tag matches" row, clicking the field to reopen the list).
