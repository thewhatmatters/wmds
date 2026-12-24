// Every control that takes keyboard focus shows it in forced colours (Windows high contrast), where shadows are removed:
// Tab through every component story in Chromium with forced colours emulated, and compare a picture of each stop with
// the same place once the focus has left. Menus, lists and dialogs are opened with Enter and walked too.
// Usage: build Storybook, serve it, then `node scripts/check-forced-colors-focus.mjs http://localhost:6006`.
// ONLY="Button|Input" keeps matching story titles; OUT=file.json writes every stop; PAGES=14 pages at once; SHOTS=folder keeps a
// picture of each stop that shows nothing.
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { PNG } from "pngjs";

const base = process.argv[2] ?? "http://localhost:6006";
const only = new RegExp(process.env.ONLY ?? "^(Components|Guides)/");
const { entries } = await (await fetch(`${base}/index.json`)).json();
const queue = Object.values(entries).filter(({ type, title }) => type === "story" && only.test(title));
const total = queue.length;
// How much of the control's edge must change: a 2px ring is near 2, a ring over a border that was already there near 0.9.
// A filled button's 1px edge gives way to the ring, and only the ring's inner pixel is counted: from 0.62 on a 24px circle.
const least = 0.62;
/** Stops that can't pass, each looked at: the story and the control's name, then why. */
const setAside = [
  [/appshell--aside-open|panel--end-detail-rail/, "dimmed: behind an open panel"],
  [/(checkbox|switch)--loading|button--disabled|carousel--slides-with-controls/, "dimmed: loading or disabled"],
  [/(chatdock|promptbar)--.* “Send”|chatdock.* “Next”|tooltip--disabled-control “Export”/, "dimmed: disabled, its grey edge gives way to the ring"],
  [/dropdown--item-anatomy|inlineedit--failed-save|tab--end-content-overflow/, "always shown: nothing to compare with"],
  [/stickyheader--|table--grid-sticky-header/, "a scroller, partly covered by its own sticky header"],
  [/carousel--mixed-content/, "faded at the row's edge"],
  [/resource-detail--.*video/, "the browser's own video controls"],
  [/codeinput--states-reference/, "read-only: no focus shown in any colours"],
  [/dialog-columns--(drawn|slides-phone)/, "a dialog's title: a place to start from, no ring in any colours"],
  [/dialog-columns--waits-for-its-container/, "opened by a mouse, and Tab stays on its one control: no ring in any colours"],
  [/footerreveal--ruled-grid/, "shown: the ruled footer's lines run through a large link's outline"],
  [/footerreveal--/, "OPEN: the footer is still under the page when Tab reaches it, in any colours"],
];
const stops = [];
const errors = [];

/** The focused control: what it is, its box and, for a hidden input or a field in a pill, the box around it. */
const describe = () => {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  if (active == null || active === document.body || active.tagName === "IFRAME") return null;
  const option = active.getAttribute("aria-activedescendant");
  const target = (option && document.getElementById(option)) || active;
  // A checkbox or a radio that is hidden: what is drawn for it is in its label.
  // A code field draws its focus on the cell the next digit goes in.
  let drawn = target.parentElement.querySelector("[data-code-cell][data-active]") ?? target;
  if (target.matches("[type=checkbox], [type=radio]")) while (drawn.getBoundingClientRect().width < 4) drawn = drawn.parentElement;
  const box = drawn.getBoundingClientRect();
  const name = active.getAttribute("aria-label") || active.labels?.[0]?.textContent || target.textContent || active.tagName;
  window.__stops ??= new WeakMap();
  const seen = window.__stops.has(target);
  window.__stops.set(target, true);
  return {
    seen,
    name: name.trim().replace(/\s+/g, " ").slice(0, 40),
    kind: [target.tagName.toLowerCase(), target.getAttribute("role") ?? target.getAttribute("type")].filter(Boolean).join(":"),
    classes: String(target.getAttribute("class") ?? ""),
    opens: active.getAttribute("aria-haspopup") != null && active.getAttribute("aria-expanded") !== "true",
    box: { x: box.x, y: box.y, width: box.width, height: box.height },
  };
};

const luminance = (data, at) => {
  const [r, g, b] = [0, 1, 2].map((i) => {
    const c = data[at + i] / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Pixels that change by 3:1 or more between focused and not. */
function changed(first, second) {
  const a = PNG.sync.read(first);
  const b = PNG.sync.read(second);
  let count = 0;
  for (let at = 0; at < Math.min(a.data.length, b.data.length); at += 4) {
    const [x, y] = [luminance(a.data, at), luminance(b.data, at)];
    if ((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) >= 3) count += 1;
  }
  return count;
}

async function look(page, story, via, again = false) {
  const at = await page.evaluate(describe);
  if (at == null || (at.seen && !again)) return at;
  const { width, height } = page.viewportSize();
  const x = Math.max(0, Math.floor(at.box.x - 12));
  const y = Math.max(0, Math.floor(at.box.y - 12));
  const clip = { x, y, width: Math.min(width, Math.ceil(at.box.x + at.box.width + 12)) - x, height: Math.min(height, Math.ceil(at.box.y + at.box.height + 12)) - y };
  const stop = { story: story.id, title: story.title, via, ...at };
  if (clip.width <= 0 || clip.height <= 0) {
    stops.push({ ...stop, ratio: null });
    return at;
  }
  const focused = await page.screenshot({ clip });
  // The same place with the focus gone. A list or a menu is not told, so it stays open.
  await page.evaluate(() => {
    const active = document.activeElement;
    // A menu's or a list's active row keeps its look without the focus: it takes the look of a row that isn't active.
    const option = document.getElementById(active.getAttribute("aria-activedescendant")) ?? active.closest("[role^=menuitem]");
    window.__option = option && [option, option.className, option.getAttribute("data-active")];
    if (option) {
      const rest = [...option.closest("[role=listbox], [role=menu]").querySelectorAll("[role=option], [role^=menuitem]")].find((other) => other !== option);
      if (rest) option.className = rest.className;
      option.removeAttribute("data-active");
    }
    const listed = option != null || active.getAttribute("aria-expanded") === "true";
    window.__quiet = (event) => listed && event.stopImmediatePropagation();
    for (const type of ["blur", "focusout", "focus", "focusin"]) window.addEventListener(type, window.__quiet, true);
    window.__active = active;
    if (option == null || option === active) active.blur();
  });
  const rest = await page.screenshot({ clip });
  await page.evaluate(() => {
    window.__active.focus({ preventScroll: true });
    if (window.__option) {
      const [option, className, active] = window.__option;
      option.className = className;
      if (active != null) option.setAttribute("data-active", active);
    }
    for (const type of ["blur", "focusout", "focus", "focusin"]) window.removeEventListener(type, window.__quiet, true);
  });
  const perimeter = 2 * (Math.min(at.box.width, clip.width) + Math.min(at.box.height, clip.height));
  const ratio = Number((changed(focused, rest) / perimeter).toFixed(2));
  // Still opening: look once more before it counts.
  if (ratio < least && !again) {
    await page.waitForTimeout(500);
    return (await look(page, story, via, true)) && at;
  }
  if (process.env.SHOTS && ratio < least) writeFileSync(`${process.env.SHOTS}/${story.id}-${stops.length}.png`, focused);
  stops.push({ ...stop, ratio });
  return at;
}

async function walk(page, story) {
  await page.goto(`${base}/iframe.html?id=${story.id}&viewMode=story`, { waitUntil: "load" });
  await page.waitForFunction(() => document.body.classList.contains("sb-show-main") && document.querySelector("#storybook-root")?.childElementCount > 0, null, { timeout: 8000 });
  await page.waitForTimeout(100);
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;caret-color:transparent!important}" });
  let repeats = 0;
  for (let index = 0; index < 40 && repeats < 3; index += 1) {
    await page.keyboard.press("Tab");
    const at = await look(page, story, "tab");
    if (at == null || at.seen) {
      repeats += 1;
      continue;
    }
    repeats = 0;
    if (!at.opens) continue;
    await page.keyboard.press("Enter");
    await page.waitForTimeout(150);
    await look(page, story, "open");
    for (const key of ["ArrowDown", "ArrowDown", "Tab", "Tab", "Tab", "Tab", "Tab", "Tab"]) {
      await page.keyboard.press(key);
      await look(page, story, "open");
      // Tab closes a menu: what comes after it belongs to the page.
      if (key === "Tab" && !(await page.evaluate(() => document.activeElement?.closest("[role=dialog], [role=alertdialog]") != null))) break;
    }
    await page.keyboard.press("Escape");
    await page.waitForTimeout(100);
  }
}

const browser = await chromium.launch();
await Promise.all(
  Array.from({ length: Number(process.env.PAGES ?? 14) }, async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, forcedColors: "active", reducedMotion: "reduce" });
    for (let story = queue.shift(); story != null; story = queue.shift()) {
      const page = await context.newPage();
      page.setDefaultTimeout(10_000);
      try {
        await walk(page, story);
      } catch (error) {
        errors.push(`${story.id}: ${String(error.message).split("\n")[0]}`);
      }
      await page.close();
    }
  }),
);
await browser.close();

if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify({ stops, errors }, null, 1));
const kinds = new Map();
const aside = new Map();
let failed = 0;
for (const { title, kind, name, ratio, story, via } of stops) {
  const key = `${title} · ${kind}`;
  const entry = kinds.get(key) ?? { shown: 0, hidden: [], off: 0 };
  kinds.set(key, entry);
  const why = ratio != null && ratio < least && setAside.find(([stops]) => stops.test(`${story} “${name}”`))?.[1];
  if (why) aside.set(`${key}: ${why}`, (aside.get(`${key}: ${why}`) ?? 0) + 1);
  else if (ratio == null) entry.off += 1;
  else if (ratio >= least) entry.shown += 1;
  else {
    entry.hidden.push(`${story} “${name}” ${via} ${ratio}`);
    failed += 1;
  }
}
for (const [key, { shown, hidden, off }] of [...kinds].sort(([a], [b]) => a.localeCompare(b))) {
  console.log(`${hidden.length > 0 ? "NO " : shown > 0 ? "yes" : "-  "} ${key}: ${shown} shown, ${hidden.length} not${off > 0 ? `, ${off} off screen` : ""}`);
  for (const line of hidden.slice(0, 3)) console.log(`      ${line}`);
}
console.log("Set aside:");
for (const [line, count] of aside) console.log(`    ${line} (${count})`);
console.log(`${total} stories, ${stops.length} stops, ${failed} without a visible focus, ${errors.length} stories not walked`);
if (errors.length > 0) console.log(errors.join("\n"));
process.exitCode = failed > 0 || errors.length > 0 ? 1 : 0;
