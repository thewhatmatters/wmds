---
bump: patch
---
**Tab: no More when the tabs fit, 44px tap area on phones, "Pitches, Pro".**

- **Tab:** the fit compares unrounded widths from one box model (each tab was rounded up and the row read in another unit), with half a pixel of slack. Three tabs of 257.4px in a 258px row used to fold the last one into More; now all show. Inside a scaled ancestor the fit is right too. Shared with **SiteNav**'s overflow.
- **Tab:** on a touch screen (`pointer: coarse`) `sm` and `md` tabs, and More, get an invisible layer that makes the tap area 44px tall (`md`: drawn 36px, tap 44px), the way **IconButton** does. Widths and the drawn height don't change. `lg` stays 44px everywhere.
- **Tab `end`:** the comma before spoken `end` content is zero-size inline text after the label (or the count), so the name is exactly "Pitches, Pro" ("Members 8, Pro"), not "Pitches , Pro", in the tab and in More.
- The kit samples show three tabs (Today, Insights, Pitches with the Pro badge): **Components/Tab → Pattern — tab with a plan badge** and **Components/AppShell → Pattern — kit rail** — re-copy them if you pasted the four-tab version.

### Consumer actions

- None required. On a phone, `size="md"` now gives a 44px tap area with 36px tabs; `size="lg"` (44px drawn) makes each tab 8px wider, so three tabs need about 281px instead of 257px.
