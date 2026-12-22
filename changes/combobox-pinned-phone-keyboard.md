---
bump: patch
---
**Combobox: a pinned row. Dialog: a centred card moves above a phone keyboard.**

- **Combobox** `options[].pinned`: the row stays first whatever is typed (a fallback such as "First letter"). It is not one of the results: the read-out count, `maxResults` and the "N more" line leave it out. While someone types, the first match under it is the active row ("se" + Enter picks Sephora); with no match the pinned row is active and the live region says `emptyText` (the list shows the pinned row, not the empty line); with nothing typed the picked row is active, as before. Lists without a pinned row are unchanged. New **Pattern — pinned option** (`LogoField`).
- **Combobox** in a dialog (`role="dialog"` / `"alertdialog"`): the list stays below the field whenever about two rows (96px) fit there, and scrolls inside, so it never covers the field's label above a phone keyboard. Outside a dialog the placement is unchanged.
- **Dialog** (centred card, `phone="card"`): while a phone keyboard is up — the visible area at least 150px shorter than the window and a text field focused — the card moves to 16px under the top of what is visible and fits in it (its body scrolls), and slides back when the keyboard closes (at once under reduced motion). Pinch zoom, a short window and a browser bar sliding away don't move it. Open menus in the card follow it.
- `dropdownMenuPlacement` takes an optional fifth argument, `stayBelowAt` (px).

### Consumer actions

- None. Apps that keep a fallback row at the top with their own filter can drop it and pass `pinned: true` on that option instead (re-copy **Pattern — pinned option** if you used a hand-made version).
