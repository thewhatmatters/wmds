---
bump: patch
---
**Sheet: the title is on the close button's line.** It sat 9px above the middle of the close. The first line of the title, and a `headerStart` icon beside it, are now centred on the close, also when the title wraps, as in **Popover** and **FilterPanel.Sheet**. The close stays where it was. With a title alone the header keeps its height; with a `description`, or a title that wraps, it is 8px taller. The phone menu of **AppShell** is a **Sheet**, so its title moves too.

### Consumer actions

- **None.** If a test or a layout counts on the height of a **Sheet** header with a description, it is 61px now, not 53px.
