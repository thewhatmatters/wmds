// An open Dialog, AlertDialog and Sheet at rest keeps one layout: the window height goes in steps of 1px through the
// height where the layout switches, at text sizes that give broken px, with and without a scrollbar that takes room, in
// Chromium and WebKit. At every height the window stands still and the layout may not change, and on the way back up each
// height gets the layout it had on the way down.
// Usage: start Storybook, then `node scripts/check-overlay-rest.mjs http://localhost:6006`. About a minute a browser.
// ENGINE=chromium|webkit for one of them; WIDTHS, TEXTS, TITLES (comma lists) and AROUND (px) for a larger sweep.
import { chromium, webkit } from "playwright";

const base = process.argv[2] ?? "http://localhost:6006";
const list = (name, fallback) => (process.env[name] ?? fallback).split(",");
const engines = { chromium, webkit };
const kinds = ["dialog", "dialog-full", "alert", "sheet", "sheet-end"];
const widths = list("WIDTHS", "320,1440").map(Number);
const texts = list("TEXTS", "109,110,112.5,125,150,171,200").map(Number);
const titles = list("TITLES", "Edit profile");
const around = Number(process.env.AROUND ?? 2);
// Sizes that once went back and forth for ever: kind, text %, width, height, scrollbar.
const known = [
  ["sheet-end", 171, 552, 489, false],
  ["dialog", 110, 1440, 296, false],
  ["dialog", 110, 1440, 297, false],
  ["sheet-end", 112.5, 1440, 303, false],
  ["alert", 109, 358, 324, false],
  ...Array.from({ length: 23 }, (_, index) => ["dialog", 200, 320, 697 - index, true]),
];
const failures = [];

async function open(browser, kind, title) {
  const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
  await page.goto(`${base}/iframe.html?id=internal-interactions-overlay-tall-header--specimen&viewMode=story&args=kind:${kind};footer:!true;title:${title.replaceAll(" ", "+")}`);
  await page.locator("[data-sheet-scroll], [data-dialog-scroll]").waitFor();
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    const scroller = document.querySelector("[data-sheet-scroll], [data-dialog-scroll]");
    const style = document.head.appendChild(document.createElement("style"));
    const painted = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
    const mode = () => scroller.dataset.sheetScroll ?? scroller.dataset.dialogScroll;
    const layout = () => `${mode()}${scroller.parentElement.hasAttribute("data-close-strip") ? " with strip" : ""}`;
    window.rest = {
      set(text, bar) {
        document.documentElement.style.fontSize = `${text}%`;
        style.textContent = bar ? "*::-webkit-scrollbar { width: 15px; } *::-webkit-scrollbar-thumb { background: #888; }" : "";
      },
      /** Once the window has this height and what followed from it is painted. */
      async at(height) {
        while (innerHeight !== height) await painted();
        for (let index = 0; index < 3; index += 1) await painted();
        return mode();
      },
      async changes(frames) {
        const seen = new Set([layout()]);
        let last = layout();
        let count = 0;
        for (let index = 0; index < frames; index += 1) {
          await painted();
          if (layout() !== last) count += 1;
          last = layout();
          seen.add(last);
        }
        const body = scroller.querySelector("[data-sheet-body], [data-dialog-body], [data-alert-dialog-body]") ?? scroller;
        return { mode: mode(), count, seen: [...seen].join(" / "), bar: Math.max(scroller.offsetWidth - scroller.clientWidth, body.offsetWidth - body.clientWidth) };
      },
    };
  });
  return page;
}

const mode = async (page, width, height) => {
  await page.setViewportSize({ width, height });
  return page.evaluate((px) => window.rest.at(px), height);
};

async function sweep(engine) {
  const started = Date.now();
  // Headless Chromium hides every scrollbar unless told not to.
  const browser = await engines[engine].launch(engine === "chromium" ? { ignoreDefaultArgs: ["--hide-scrollbars"] } : {});
  const total = { sizes: 0, switches: 0, bar: 0 };
  const hold = async (page, label, width, height) => {
    await mode(page, width, height);
    const rest = await page.evaluate(() => window.rest.changes(8));
    total.sizes += 1;
    total.bar = Math.max(total.bar, rest.bar);
    if (rest.count > 0) failures.push(`${engine} ${label} ${width}x${height}: ${rest.count} changes in 8 frames (${rest.seen})`);
    return rest.mode;
  };
  const jobs = kinds.flatMap((kind) => titles.flatMap((title) => widths.map((width) => ({ kind, title, width }))));
  jobs.unshift({ known: known.filter(([, , , , bar]) => bar) }, { known: known.filter(([, , , , bar]) => !bar) });
  const worker = async () => {
    for (let job = jobs.shift(); job != null; job = jobs.shift()) {
      if (job.known) {
        for (const kind of new Set(job.known.map(([name]) => name))) {
          const page = await open(browser, kind, "Edit profile");
          for (const [, text, width, height, bar] of job.known.filter(([name]) => name === kind)) {
            await page.evaluate(([size, on]) => window.rest.set(size, on), [text, bar]);
            await hold(page, `${kind} ${text}%${bar ? " scrollbar" : ""}`, width, height);
          }
          await page.close();
        }
        continue;
      }
      const page = await open(browser, job.kind, job.title);
      for (const text of texts) {
        for (const bar of [false, true]) {
          await page.evaluate(([size, on]) => window.rest.set(size, on), [text, bar]);
          let [low, high] = [140, 1400];
          while (high - low > 1) {
            const middle = (low + high) >> 1;
            if ((await mode(page, job.width, middle)) === "panel") low = middle;
            else high = middle;
          }
          if (low > 140) total.switches += 1;
          const label = `${job.kind} ${text}%${bar ? " scrollbar" : ""} "${job.title}"`;
          const down = new Map();
          for (let height = high + around; height >= low - around; height -= 1) {
            down.set(height, await hold(page, label, job.width, height));
          }
          for (const [height, expected] of [...down].reverse()) {
            const up = await mode(page, job.width, height);
            if (up !== expected) failures.push(`${engine} ${label} ${job.width}x${height}: ${expected} on the way down, ${up} on the way up`);
          }
        }
      }
      await page.close();
    }
  };
  await Promise.all(Array.from({ length: 5 }, worker));
  await browser.close();
  console.log(`${engine}: ${total.sizes} sizes held still around ${total.switches} switches, scrollbar ${total.bar}px, ${Math.round((Date.now() - started) / 1000)}s`);
}

for (const engine of list("ENGINE", "chromium,webkit")) await sweep(engine);
if (failures.length > 0) {
  console.error(`${failures.length} failures:\n${failures.join("\n")}`);
  process.exit(1);
}
console.log("Overlay layout at rest: ok");
