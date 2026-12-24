---
bump: patch
---
**CopyField and TextLink can be disabled with a reason, CopyField can show a short link, and six fixes.**

- **CopyField** `displayValue`: the field shows it (`pitchkit.app/k/noor`); the button, and Cmd/Ctrl+C on the whole field, copy `value`. Screen readers hear "Copies https://pitchkit.app/k/noor"; `copyDescription` replaces those words (another language, or a masked key that should not be read out). Use it only when the short and the full address open the same page; show an address in full when shortening it would hide something, such as a tracking part.
- **CopyField** `disabled` and `disabledReason`: the button is `aria-disabled`, stays in the tab order and copies nothing; the value is dimmed. The reason is a **Tooltip** on the button: hover, keyboard focus and a tap. (#230)
- **TextLink** `disabled` and `disabledReason`: a link that can't be followed yet, dimmed, with no destination, still in the tab order, with the same reason tooltip. (#230)
- **Sheet**, **Dialog**, **AlertDialog**, **Panel** and **Popover** written inside a **Card** look the same as beside it. A **Sheet**, **Panel** or **Popover** in a `band` card took the card's band header, and its title sat too low.
- **Chart.Cartesian** bars: the last date label is centred on its bar. It ended at the bar's centre. A label that would run out of the chart moves in by only what sticks out.
- **Dialog**, **AlertDialog** and **Sheet** scroll as one also when the title, text and buttons take more than half of the panel (a phone at 200% text): the body had a small window between them. While a phone keyboard is open the layout no longer switches as its suggestion strip comes and goes. One that opens this way starts at the top on its title, as before; the title now shows the focus ring when a key opened it, and an **AlertDialog** no longer keeps focus on a Cancel that ends up under the edge when a font or the text size comes in just after it opens.
- **ConnectionList**: when a word of the name or the note doesn't fit beside the action (200% text, a narrow column), the action goes under the name, as on a phone. It lay over the end of the name. Where it doesn't fit beside the icon either (320px at 200%), the name goes under the icon and the default button stays inside the row. The row measures its own room.
- **Button** with a `status`, **Chart.DistributionStrip**, **Chart.Heatmap** and the chart axis colour follow a `data-theme` set on a wrapper: they kept the page's colours there. (#272)

### Consumer actions

- An app that placed its own bar labels to allow for the last one ending at its bar (`xTickValues`) can drop that.
- **ConnectionList** with your own `action`: give its **Button** `wrap`, so it stays inside the row at 320px and 200% text. **Pattern — connect an account** has it now; copy it again.
- Optional: use the new **CopyField** and **TextLink** props in place of a hand-made disabled copy button or link.
