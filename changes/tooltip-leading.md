---
bump: patch
---
**Tooltip: a tighter line height for the label.**

- **Tooltip**: the label now uses the caption size (12px) on a 16px line (`type-caption`, `--text-caption-leading` 1.3333), down from a 20px line (1.6667). A label that wraps to two or three lines, such as an info tooltip that explains a metric, reads as one note instead of spaced lines. A one-line tooltip is 24px tall, down from 28px; the 8px side and 4px top and bottom padding and the arrow are unchanged. Every **Tooltip** gets it, including **Card** band info tooltips, **Button** `disabledReason`, and **IconButton** labels.
- **Components/Tooltip → Reference — three-line label** shows a label that wraps to three lines.

### Consumer actions

- None.
