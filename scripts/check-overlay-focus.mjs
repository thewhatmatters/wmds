// What takes keyboard focus in a Dialog or a Sheet is whole, with its ring, between the header and the footer: Tab from
// the first control to the last and Shift+Tab back, on small phones at 100% and 200% text, in Chromium and WebKit.
// Usage: start Storybook, then `node scripts/check-overlay-focus.mjs http://localhost:6006`. VERBOSE=1 lists every stop.
// CSS="…" adds an app's own rules (a scroll margin on :focus-visible).
import { chromium, webkit } from "playwright";

const base = process.argv[2] ?? "http://localhost:6006";
const engines = { chromium, webkit };
const cases = ["dialog", "sheet"].flatMap((kind) =>
  [[320, 640, 200], [320, 568, 200], [390, 844, 200], [320, 568, 100], [390, 640, 100], [320, 400, 200], [320, 256, 100]].map((size) => [kind, ...size]),
);
const failures = [];
let stops = 0;

/** The control as it is drawn (a field's own box can be smaller than its pill) against the box that scrolls. */
const look = () => {
  const active = document.activeElement;
  const scroller = document.querySelector("[data-dialog-scroll], [data-sheet-scroll]");
  if (scroller == null || active == null || !scroller.contains(active)) return null;
  // The close in its strip stays where it is while the rest scrolls.
  if (scroller.parentElement.hasAttribute("data-close-strip") && getComputedStyle(active).position === "absolute") return null;
  const name = active.labels?.[0]?.textContent || active.getAttribute("aria-label") || active.textContent || active.tagName;
  let drawn = active;
  if (active.matches("input:not([type=checkbox]), textarea")) {
    for (let node = active; node !== scroller && node.getBoundingClientRect().height < active.getBoundingClientRect().height + 80; node = node.parentElement) {
      // No box of its own: `display: contents`.
      if (node.getClientRects().length === 0) continue;
      if (parseFloat(getComputedStyle(node).borderTopLeftRadius) > 8 && getComputedStyle(node).boxShadow !== "none") drawn = node;
    }
  }
  // The body: a control in the fixed header or footer never scrolls.
  let view = active.parentElement;
  while (view !== scroller && !/auto|scroll/.test(getComputedStyle(view).overflowY)) view = view.parentElement;
  const mode = scroller.dataset.dialogScroll ?? scroller.dataset.sheetScroll;
  if (view === scroller && mode !== "panel") return null;
  const box = drawn.getBoundingClientRect();
  const room = view.getBoundingClientRect();
  // At either end nothing more can scroll in, so the ring has the room the content leaves it.
  const top = view.scrollTop < 1;
  const end = view.scrollTop + view.clientHeight > view.scrollHeight - 1;
  return { name: name.trim().slice(0, 40), mode, over: Math.round(room.top - box.top), under: Math.round(box.bottom - room.bottom), tall: box.height > room.height, top, end };
};

async function check(browser, engine, [kind, width, height, text]) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
  await page.goto(`${base}/iframe.html?id=internal-interactions-overlay-focus--specimen&viewMode=story&args=kind:${kind}`);
  await page.locator("[data-sheet-scroll], [data-dialog-scroll]").waitFor();
  await page.evaluate((size) => (document.documentElement.style.fontSize = `${size}%`), text);
  if (process.env.CSS) await page.addStyleTag({ content: process.env.CSS });
  await page.waitForTimeout(500);
  // WebKit's Tab skips buttons unless Alt is down (a macOS setting); with it every control is a stop.
  const tab = engine === "webkit" ? "Alt+Tab" : "Tab";
  for (const [way, key] of [["forward", tab], ["back", engine === "webkit" ? "Alt+Shift+Tab" : "Shift+Tab"]]) {
    for (let index = 0; index < 24; index += 1) {
      await page.keyboard.press(key);
      await page.waitForTimeout(60);
      const at = await page.evaluate(look);
      if (at == null) continue;
      stops += 1;
      const line = `${engine} ${kind} ${width}x${height} ${text}% ${way}: ${JSON.stringify(at)}`;
      if (process.env.VERBOSE) console.log(line);
      // 2px: the ring.
      if (!at.tall && (at.over > (at.top ? 0 : -2) || at.under > (at.end ? 0 : -2))) failures.push(line);
    }
  }
  await page.close();
}

await Promise.all(
  Object.entries(engines).map(async ([engine, type]) => {
    const browser = await type.launch();
    const queue = [...cases];
    await Promise.all([0, 1, 2].map(async () => {
      for (let next = queue.shift(); next != null; next = queue.shift()) await check(browser, engine, next);
    }));
    await browser.close();
  }),
);
if (failures.length > 0) {
  console.error(failures.join("\n"));
  console.error(`${failures.length} of ${stops} stops are not whole.`);
  process.exit(1);
}
console.log(`All ${stops} stops are whole between the header and the footer.`);
