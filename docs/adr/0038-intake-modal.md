# ADR-0038: Intake modal

**Status:** Accepted
**Date:** 2026-09-29

## Context

Start a project needs one full-screen flow: what you need, budget, about you, then a call or an email. The pieces are a shell, a step bar, a card grid, wrapping pills, a short form, a calendar slot, and two confirmations. Existing overlays stay as they are. **Dialog** is a brief card. This flow is the page.

## Decision

Ship the intake as exported components. The composed flow is **Sites/WhatMatters/Intake → Pattern — start a project**. Show code is the paste.

| Piece | Tier | Catalog |
|-------|------|---------|
| **IntakeModal** | Organism | Components/IntakeModal |
| **StepProgress** | Molecule | Components/StepProgress |
| **SelectableCard** | Molecule | Components/Card/SelectableCard |
| **PillGroup** | Molecule | Components/PillGroup |
| **IntakeForm** | Molecule | Components/IntakeForm |
| **CalEmbed** | Molecule | Components/CalEmbed |
| **IntakeConfirmation** | Organism | Components/IntakeConfirmation |

- **IntakeModal** portals to `document.body`. It uses the shared focus trap and scroll lock. Escape closes. `aria-modal="true"`. The header is the typographic **WM** mark and the **WhatMatters** wordmark. There is no separate logo asset. Close is **IconButton**. The footer is **Button** `secondary` and `primary`, pinned while the step body scrolls. `hideContinue` omits Continue. `hideFooter` centers the body.
- **StepProgress** is a muted **Badge** pill plus N segments. Filled segments use `--color-brand` (#011272).
- **SelectableCard** is a checkbox card. The grid is 2 columns, 3 from `lg`. The checked mark is **Badge** `iconOnly`. The `toggle` slot is a hugged **SegmentedControl**.
- **PillGroup** is a wrapping radio group. Idle pills use existing **Badge** neutral solid and muted surfaces. Selected pills use the primary fill (2026-12-22; brand navy before). That fill is not a Badge variant. **Not sure yet** uses `emphasis="muted"`.
- **IntakeForm** composes **Field**, **Input**, and **TextArea**. The character counter is the details description. **TextArea** gains no new prop.
- **CalEmbed** is a token-themed placeholder. Skip is **TextLink** (`CalEmbed.Skip`). In a **Card** gate the skip lives in **Card.Footer** and the in-body skip is omitted.
- **IntakeConfirmation** calls `useConfettiOnMount` on mount. Colors are `intakeConfettiColors`, including `--color-brand`. Reduced motion does not burst.

No new variant was added to **Button**, **Badge**, **Field**, **Input**, **TextArea**, or **SegmentedControl**.

## Consequences

Consuming apps copy **Pattern — start a project**. They mount **ConfettiProvider** above the flow. Continue stays disabled until the step is valid. Step 4 does not render Continue. It completes from the calendar confirm or the skip link. The confirmation is centered, and **Booked** uses **Badge** `neutral`.

## References

- ADR-0002, ADR-0004, ADR-0016, ADR-0026, ADR-0031

### Amendment — 2026-10-05: IntakeForm without the optional fields

The WhatMatters site wants step 3 of Start a project shorter: visitors who have a company or a link put them in Project details anyway. **IntakeForm** takes `company` and `link` (both default `true`); `false` leaves the field out and the form closes up. A left-out field keeps its value in `IntakeAboutValues` (empty), so `isIntakeAboutValid` and an app's submit code don't change — booleans rather than a `fields` list, so name, email, and details can't be left out by mistake. **Pattern — start a project gate** uses the short form by default: in the chat window every row counts. **Components/IntakeForm → Pattern — short form** shows it on its own.

