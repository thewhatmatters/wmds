---
bump: patch
---
**Switch: `aria-disabled` shows a switch as unavailable while it stays focusable.**

- **Switch**: a caller's `aria-disabled` (`true` or `"true"`) now reaches the input. Before, the Switch's own `aria-disabled` (set only while `loading`) replaced it, so it never reached the DOM. The switch stays in the tab order, so keyboard and screen reader users can reach it and hear why it is off. A click, Space or Enter doesn't change it, as with `readOnly`, and `onChange` is not called. It looks the same as `disabled` (dimmed track and label, not-allowed cursor). There is no spinner and no `aria-busy`. While it has keyboard focus its track is not dimmed, so the focus ring keeps its contrast; the label stays dimmed. Say why in `description` or your own `aria-describedby`; the Switch adds its description and message ids to yours. `disabled` and `loading` work as before. A switch without `aria-disabled`, or with `aria-disabled={false}`, is unchanged.
- New **Components/Switch → Pattern — unavailable** shows an enabled switch, a `disabled` one and an `aria-disabled` one with its reason.

### Consumer actions

- None. To show a switch as unavailable but still reachable, pass `aria-disabled` and a `description` instead of `disabled`. Copy **Pattern — unavailable**.
