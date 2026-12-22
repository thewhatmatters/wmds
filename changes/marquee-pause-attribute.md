---
bump: patch
---

**marquee-track: pause it with `data-marquee-paused`.**

`marquee-track` (`motion.css`) paused only on hover and on focus inside its `group`. It now also pauses while that `group` element carries `data-marquee-paused`, and carries on from the same place when the attribute is removed. No component, no JavaScript and no visible control come with it; hover, focus and reduced motion are unchanged. **Foundations → Motion → Marquee track** shows it.

### Consumer actions

None. To pause a marquee from the app (a dialog open over it, the app's own Pause), set `data-marquee-paused` on the element with the `group` class around the track and remove it to resume.
