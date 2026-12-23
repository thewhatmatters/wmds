---
bump: patch
---
**Button: a link that gets a `status` stays that link.** With `render={<a href />}` the `render` was dropped as soon as the button had a `status`, so a link was swapped for a button when its spinner started, and Safari lost the keyboard focus. It is now the same element at rest, while it waits, on success, on error and at rest again, and the focus stays on it. A link and a button with a `status` look the same.

- The first press follows the link. While it waits a click, a tap and Enter do nothing. It is still a link to screen readers, with `aria-busy` and `aria-disabled` while it waits, and Tab still reaches it.
- `render` with a `status` no longer warns on a pill. `external` with a `status` still does, and `layout="row"` and `layout="nav"` still take no `status`.
- See **Components/Button/Button → Reference — a link with a status**.

### Consumer actions

- **Remove workarounds** that kept a link from being swapped while it waits: a second element, or moving the focus back.
- **Tests** that look for a `button` while such a link waits: look for a `link`.
- **Put `onClick` on the Button**, not on the element in `render`: one on the element also runs while the link waits.
