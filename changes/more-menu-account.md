---
bump: patch
---
**MoreMenu: an account menu — avatar trigger, a name and handle header, link rows.**

- **MoreMenu** `avatar` (`{ name, src? }`): the trigger is the person's **Avatar** (photo or initials) in a 40px circle, a 44px tap area on touch screens, named by `aria-label` ("Account menu"). Without it the kebab stays. `MoreMenuAvatar` is exported.
- **MoreMenu** `header` (`{ title, description? }`): the name and handle above the rows under a hairline — not a row and never focused, read as the menu's description; each line truncates, and the menu grows to 288px at most for it. `MoreMenuHeader` is exported.
- **MoreMenu** items take `href` (the row is a link), `newTab` (new tab, `rel="noopener noreferrer"`, spoken "(opens in a new tab)") and `render` (the app's router link). Choosing a link closes the menu and leaves focus to the navigation; `onAction` still runs. Copy **Components/MoreMenu → Pattern — account menu**.

### Consumer actions

- None.
