---
bump: patch
---
**Keyboard focus shows in Windows high contrast.**

- **Every control's focus ring** was a shadow, and forced colours (`forced-colors: active`) remove shadows, so buttons, links, checkboxes, tabs and most other controls showed no keyboard focus there. The element that draws the ring now has a 2px outline in the system's Highlight colour in its place. It comes with the ring's colour (`ring-focus-ring`, `ring-error-focus-ring`, `ring-warning-focus-ring`, `ring-success-focus-ring`), so an app's own markup that uses those classes gets it too.
- **Button** and **IconButton** draw that outline inside their edge, so a tight parent can't clip it. The active row of **Select**, **Combobox**, **MoreMenu** and other menus, the active cell of **CodeInput**, the links in **FooterReveal** and the reduced-motion row of **ScrollHorizontal** have it as well.
- **Band** inside a `grid-page` drops its colour in forced colours, as every other surface does.
- Nothing changes in normal colours.

### Consumer actions

- None.
