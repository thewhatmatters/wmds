---
bump: patch
---

**Card.Header** in a band card, Safari: the info button stays with the title when its last word is so long that it breaks. At some widths the word filled the line and the button dropped to the next one alone. In a title that ends in a word of seven letters or more, the last letter is now in an element of its own; the heading's name and text are the same.

### Consumer actions

None in the app. A Testing Library `getByText("Your recommendations")` no longer finds such a title: use `getByRole("heading", { name: "Your recommendations" })`.
