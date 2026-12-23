# ADR-0025 — Toast notifications

**Status:** Accepted  
**Date:** 2026-09-08 (amended 2026-12-22)

## Context

WMDS needs temporary, non-blocking feedback that can stack, offer an immediate action such as Undo, and surface in different corners or centered positions. Product implementations should not invent independent toast managers or notification chrome.

Production references consistently keep the action inside a compact notification surface: [Pinterest](https://mobbin.com/screens/70234394-ca14-4def-8aa4-e9784fdccae1), [Coda](https://mobbin.com/screens/580abcac-fdb0-4c72-b6ea-b529d42bfa1e), [Todoist](https://mobbin.com/screens/75c4093b-73e7-4344-b2e7-54e90d94e58c), and [Netflix](https://mobbin.com/screens/5211d5f6-c653-4210-aead-047adec26c9a). The shadcn Base UI Toast API establishes the familiar root-Toaster plus imperative-manager model.

## Decision

Ship **Toast** as an organism with:

- one root **`Toaster`** portal and imperative **`toast`** manager;
- `toast.add()`, `toast.update()`, and `toast.dismiss()`;
- semantic tones: `neutral`, `success`, `info`, `warning`, and `error`;
- optional description, action, dismiss control, duration, and stable caller-supplied ID;
- six positions: top/bottom × left/center/right;
- a configurable visible-stack limit, default five; the newest toast is interactive in front while older surfaces form a scaled, offset deck behind it;
- auto-dismiss after 5000ms by default; `duration: null` for persistent notifications;
- **Button** for actions, **IconButton** for dismiss, and **Badge iconOnly** for status marks;
- Motion `AnimatePresence` + layout transitions, with reduced-motion users receiving opacity-only changes;
- polite `status` announcements by default and assertive `alert` announcements for errors.

Top positions render the newest notification nearest the top edge. Bottom positions render the newest notification nearest the bottom edge.

## Non-goals for v1

- Blocking confirmation — use **AlertDialog**.
- Notification inbox/history.
- Promise helpers.
- Swipe-to-dismiss. (Hover-paused timers were here too until the amendment below.)
- Multiple independent Toasters in one application shell.

## Consequences

Apps mount one **`Toaster`** near the root and trigger notifications from event handlers without threading local display state through page components. Placement is an application-level choice; callers do not position individual items.

## Amendment (2026-12-22): above an element, and the pill

PitchKit's editing bar (thewhatmatters/pitchkit#170) needs its messages as a small pill over the bar, over the panel the bar opens, and over that panel's phone sheet. **Toast** is extended; there is no second toast.

- **Time.** Every toast stops its time while the pointer is on it or focus is inside, and starts it again in full (WCAG 2.2.1).
- **Place.** `Toaster` `above` takes an element. The toast is put in the page right after it, or last inside a modal, so the Tab order, the sheet's focus loop, its inert page and `aria-modal` need no special cases. An element inside an open Popover, Sheet or Dialog stands for the panel. A new element means a fade out and in, not a slide. With no place (`null`, no room, a modal in front) the toast waits with its full time.
- **Announcements** above an element come from a live region apart from the toast, in the open modal when there is one, so a waiting toast is read out at once and a move is not read twice. At an edge of the window the toast itself stays the live region.
- **Shape per toast.** A toast's `shape` wins over the Toaster's, so a message with a second line is a card in the pills' place. Each toast has its own width there; the place follows the one that shows.
- **Not waiting.** `wait: false` on a toast: with no place above the element, it shows at the Toaster's `position` in a deck over the dialog (`z-[110]`). When the place is free again it fades out there and in above the element, for the time it has left, so it never lies over the bar; a time stopped by the pointer or focus starts again in full. The deck is mounted only while it has toasts, so an open dialog has not made it inert. A second Toaster was the alternative; it would split one queue in two.
- **Focus.** `toast.focus(id)`, and `returnFocus` for where it goes after.
- **Replacing messages** stays the app's rule. WMDS gives one `id` per place and `onClose`; **Pattern — editing bar** shows a rule.

Not chosen: a `position: fixed` region in `document.body` with focus guards. It would need its own exceptions to the modal's inert page and focus trap.

## Amendment (2026-12-22): the action under the words, and a list

PitchKit shows a failed save on pages other than the one it happened on (thewhatmatters/pitchkit#175). The message stays until someone acts on it, while others come and go.

- **Action.** `actionPlacement: "below"` per toast: a filled **Button** under the words, the dismiss button on the title's line. The dismiss button comes first in the Tab order, as it is seen first; `toast.focus(id)` still goes to the action.
- **List.** `layout="list"` on the Toaster, as the deck hides the words of an older message. A message that is there never moves for a new one, so the newest is furthest from the edge: on top at the bottom of the window, under the others at the top.
- **Room.** Three at most, and as many as fit, measured oldest first. The next one waits. It was read out already, so its time runs on and a timed one closes unseen once that has passed: old news must not appear later. One without a time keeps waiting, and one that gets its room in time shows for its full time. Pushing out the oldest, as the deck does, was the alternative; it would hide the message that has to stay, and move the others. A message taller than the window scrolls inside itself.
- **Announcements** in a list come from the live region apart from the toasts, so each is read once, a waiting one at once.

## References

- [shadcn Base UI Toast](https://ui.shadcn.com/docs/components/base/toast)
- [Motion stacked notifications](https://examples.motion.dev/react/toast-stack)
- [Motion notifications list](https://examples.motion.dev/react/notifications-list)
