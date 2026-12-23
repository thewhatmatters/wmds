---
bump: patch
---

**Pattern — header band table card**, Safari: post titles are whole on a 320px phone. Safari's line breaking gave two of the five a fourth line, and the three-line limit cut them with "…". In a panel under 19rem wide (a phone under about 350px) the title now fills its lines; wider, nothing changes.

### Consumer actions

If you pasted **Components/Card/Card → Pattern — header band table card**, copy it again, or add `className="@container"` to its **Card.Inset** and `@max-[19rem]:text-wrap` to the title's `line-clamp-3` span.
