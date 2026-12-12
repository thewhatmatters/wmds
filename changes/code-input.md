---
bump: patch
---
**CodeInput: a one-time code field.**

- **CodeInput** (new molecule): the code from a sign-in email or text message. One real `<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*">` sits over 4–8 drawn cells (`length`, default 6), so phone keyboards show digits, iOS and Android offer the code from the message, and paste, password managers and screen readers see one text field. `groups` (`[3, 3]`) splits the cells with a decorative divider. Non-digits are stripped ("123 456", "123-456"); `maxLength` (up to 8) keeps a longer paste whole while the cells show the first `length`. `onChange(value)` on every edit, `onComplete(value)` on the edit that leaves a new complete code. Focus selects the code so retyping replaces it; Backspace and the arrow keys work as in any field. `status="error"` + `message` draws the error edge and ground, sets `aria-invalid` and links the message (`role="alert"`) with `aria-describedby`. `readOnly` is the verifying state (digits muted, focus kept); `disabled` dims it. `size` `md` (48×56 cells), `lg` (58×64) or `auto` (default: `md` on phones, `lg` from `md` (768px)). Labelled by **Field**. Paste **Components/CodeInput → Pattern — sign-in code**.
- Theme: a `code-caret` utility (blinking caret, steady under reduced motion) in `motion.css`.

### Consumer actions

- None.
