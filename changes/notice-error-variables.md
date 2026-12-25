---
bump: patch
---
**Notice: three variables for the error tone.**

- **Notice** `tone="error"`: the fill reads `--notice-error-ground`, the copy (`children`) `--notice-error-body` and the underline at rest of a **TextLink** in it `--notice-error-underline` (`currentColor` for the link's own colour; on hover the underline is the link's colour as before). Without them all three keep the colours they had, in every theme and on every **Band** tone. **TextLink** outside an error notice is unchanged. The title, the icon, the border and the other tones don't read them.

### Consumer actions

- None. To change every error notice in an app, set the variables in the same rule as its theme (CONSUMING.md → Error notices).
