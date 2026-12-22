---
bump: patch
---
**Button plain end arrow, Badge 12px text, Avatar 32px, filled initials, an empty state and emoji-safe initials, Stat info button tap area.**

- **Button** `endIconAppearance="plain"` draws `endIcon` as the glyph alone after the label, in the label's colour at the leading `icon` size. The default `square` (the accent square) is unchanged. `data-end-icon` now carries the appearance (`square` or `plain`) instead of an empty value. New **Pattern — plain end arrow**.
- **Badge** `textSize="sm"` sets 12px sans at any size (the 24px `md` pill with the 12px text `mono` uses), for every emphasis. The default follows `size` as before. **Pattern — icon only over a photo with tooltip** now uses it for the rank in place of `mono`.
- **Avatar** `size="smd"` is 32px, between `sm` (24px) and `md` (36px). `appearance="filled"` draws initials and the fallback glyph on the fill token with no ring, 12px semibold muted up to `md` (8.5:1 on the light page, 6.1:1 on the dark page, 5.3:1 on a dark card). The default `ring` is unchanged. `fallback="empty"` shows the circle alone, same size and ground, when there are no initials (a brand with no name yet, or a name of emoji only): no person glyph, decorative with a blank `name`, else named by it. The default `icon` (the person glyph) is unchanged. `decorative` hides the mark from screen readers (a photo gets `alt=""`; initials, the glyph and the empty circle get `aria-hidden`; a `presence` label stays) for a row that already writes the name beside it, so the name is read once — no `aria-hidden` wrapper needed. New **Pattern — filled initials**.
- **Avatar** initials are taken by grapheme from letters and digits only: "🍕 Pizza Co" gives PC, "👩‍🍳 Kitchen" KI, "Éclair Bakery" ÉB. Before, an emoji could give half a character, so the server and the browser drew different initials and React threw a hydration error (418). A name of emoji only ("🍕🍔") now gives no initials and shows the fallback.
- **Stat**: a standalone Stat's `action` button gets the 44px touch layer a `divided` cell's has (36px drawn, 44px tap on a coarse pointer), clear of the label and the value. Nothing moves.

Patch: every change is opt-in or invisible, and the defaults render the same.

### Consumer actions

- If you pasted **Components/Badge → Pattern — icon only over a photo with tooltip**, re-copy it: the rank is `textSize="sm"` (12px sans), not `mono`.
- An `aria-hidden` wrapper around an **Avatar** whose name is written beside it can become `decorative` on the Avatar.
- Code that matched `[data-end-icon=""]` on a Button matches `[data-end-icon]` or `[data-end-icon="square"]` instead.
