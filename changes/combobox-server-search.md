---
bump: patch
---
**Combobox: server search, list lines, a clear control and rows with a description.**

- **Combobox** searches on the app's server: `filter={false}` shows `options` as given while the app fetches in `onInputChange`; `loading` puts a spinner in the field and, once a search takes 300ms with nothing to show, "Searching…" (`loadingText`) in the list; results already shown stay until new ones arrive.
- New list lines: `errorText` (a failed search; the field keeps the text), `emptyDescription` (a second line under `emptyText`), `emptyQueryText` with `minQueryLength` (before enough is typed; without it the list stays closed). `totalResults` with `moreText` and `resultsText` word "Showing 5 of 41" and its announcement when the server sends a first page.
- `options[].description`: a muted second line ("Texas, United States"), or at the row's end with `descriptionPlacement="end"` ("Springfield · Illinois", kept on the picked row). The option is named "Springfield, Illinois".
- `clearable` (+ `clearLabel`): a clear **IconButton** at the end of the field while it has text — empties the field and the value, keeps focus in the field, 44px tap area on touch screens, out of the tab order (Escape twice clears from the keyboard).
- `valueLabel`: the field's text for a saved `value` that isn't in `options`; a pick from the list is remembered when the results change.
- `disabledReason`: while `disabled`, the placeholder and the field's description ("Choose a country first").
- Typed text that equals one option's label picks it on leaving; text that names several (two "Austin"s) no longer picks the first — the last pick comes back.
- The list never runs below the visible viewport: on a phone it ends above the on-screen keyboard and scrolls inside. Every dropdown menu now follows the visual viewport as the keyboard opens and closes.
- **Input** `endAction`: a trailing control inside the shell, after the status icon (the Combobox clear). Not with `endBadge`.

### Consumer actions

- None. To search on a server, copy **Components/Combobox → Pattern — city search**.
