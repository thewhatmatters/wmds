---
bump: patch
---
**CodeInput: usable before and without JavaScript.**

- **CodeInput:** the cells can only draw digits once React runs, so before this a form without JavaScript (or a page not hydrated yet) took typing into an invisible input. Now the server HTML carries the real input as a **plain field** in the cells' box — the page's surface, the control border, 26px digits, a caret and a focus ring; the error edge and ground with `status="error"`; muted digits when `readOnly`. With scripting off it is always the plain field and posts like any text input (`name` inside a `form`). Before hydration, an untouched empty field shows the empty cells, as after hydration, so nothing changes on hydrate; focus or a value turns it into the plain field. On hydration the cells take over in the same box with no layout shift, keeping digits typed or autofilled before then (stripped, with one `onChange` / `onComplete`) and focus. See **Components/CodeInput → Without JavaScript** and **Reference — before hydration**.
- **Theme:** a new partial, `codeInput.css` (the `code-input-row` utility), imported by `theme.css` and built into `styles.css`.

### Consumer actions

- None. Apps that worked around the no-JS gap from outside the component (hiding the cells and restyling the input under `@media (scripting: none)`) can remove that wrapper.
