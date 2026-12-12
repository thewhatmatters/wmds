---
bump: patch
---
**ResendButton: the resend line under a one-time code.**

- **ResendButton** (new molecule): counts down — "Resend code in 0:58" (Lucide Clock, muted, tabular figures) — then becomes a ghost **Button** "Resend code" (44px). `seconds` (default 60) is the wait at mount, after each resend, and when `restartKey` changes. `onResend` may return a promise: the button shows "Sending…" (`status="loading"`, focus kept) until it settles; on success the wait starts again, on failure the button stays for a retry. `pending` controls the sending state instead. `lockedUntil` (a `Date`, or `true` when the end is unknown) replaces the row with "Resend available at 4:05 PM" / "Resend available in about an hour" until that time (`formatTime` writes the time). The countdown is not a live region; "You can resend the code now." is announced once when the wait ends. When the wait restarts under a focused button, focus moves to the wait line. All words are in `labels`. Also exports `formatCountdown` and `resendButtonDefaultLabels`. Paste **Components/ResendButton → Pattern — resend code**.
- **Button** (`status`): two status buttons on one page no longer share one layout id for their glyph. They did, so one of them (a Resend code beside a Sign in, a list of copy buttons) could lose its icon.

### Consumer actions

- None.
