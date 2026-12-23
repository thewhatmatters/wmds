---
bump: patch
---
**Search: at large text on a phone the button goes under the field.** With the button beside it the field had no room to type at 200% text. Where the field would have under 6.5rem (104px, 208px at 200% text), the button now goes under it: as wide and as high as the field, 8px apart, with its whole label. It follows the component's own width, so it works in a narrow column too. At normal text on a phone, and wherever there is room, nothing changes. The Tab order is the same.

### Consumer actions

- **Check a Search in a narrow column (under about 250px with a long action such as "Use my location"):** its button can now be under the field, so the form is taller there.
