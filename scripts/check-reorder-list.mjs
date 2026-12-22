// Real-pointer check for ReorderList in Chromium and WebKit: buttons, drag, Escape, edges, touch, sizes and axe.
// Usage: start Storybook, then `node scripts/check-reorder-list.mjs http://localhost:6006`.
import { readFileSync } from "node:fs";
import { chromium, webkit } from "playwright";

const base = process.argv[2] ?? "http://localhost:6006";
const axeSource = readFileSync(new URL("../node_modules/axe-core/axe.min.js", import.meta.url), "utf8");
const story = (id, theme = "light") => `${base}/iframe.html?id=${id}&viewMode=story&globals=theme:${theme}`;
const harness = "internal-interactions-reorderlist--";
const catalog = "components-reorderlist--";
const failures = [];

const rows = (page) =>
  page.evaluate(() => [...document.querySelectorAll("ul[aria-label] > li")].map((li) => li.dataset.reorderRow ?? "fixed").join(" "));
const calls = (page) => page.evaluate(() => (document.querySelector("[data-testid=calls]")?.textContent ?? "").split("\n").filter(Boolean));
const focused = (page) => page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.tagName);
const rowBox = (page, id) => page.locator(`[data-reorder-row="${id}"]`).boundingBox();
const settled = (page) =>
  page.waitForFunction(() => document.querySelector("[data-lifted]") == null, undefined, { timeout: 3000 }).then(() => page.waitForTimeout(120));

async function grab(page, id) {
  const box = await page.locator(`[data-reorder-row="${id}"] [data-reorder-handle]`).boundingBox();
  const at = { x: box.x + 6, y: box.y + box.height / 2 };
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  return at;
}
async function moveTo(page, at, y, steps = 12) {
  for (let i = 1; i <= steps; i += 1) {
    await page.mouse.move(at.x, at.y + ((y - at.y) * i) / steps);
    await page.waitForTimeout(16);
  }
}

const scenarios = {
  async "buttons and focus"(open, check) {
    const page = await open(harness + "harness-story");
    const up = page.getByRole("button", { name: "Move Featured posts up" });
    const size = await up.boundingBox();
    check("a button is 32px with a mouse", Math.round(size.width) === 32 && Math.round(size.height) === 32);
    await up.click();
    check("one press is one place, across the fixed row", (await rows(page)) === "map featured fixed activity brands", await rows(page));
    check("focus stays on the pressed button", (await focused(page)) === "Move Featured posts up", await focused(page));
    check("no keyboard ring after a mouse press", !(await up.evaluate((el) => el.matches(":focus-visible"))));
    await page.keyboard.press("Enter");
    check("focus stays at the end", (await focused(page)) === "Move Featured posts up");
    check("unavailable at the end", (await up.getAttribute("aria-disabled")) === "true");
    await page.waitForTimeout(300);
    const dim = await up.evaluate((el) => [getComputedStyle(el).opacity, getComputedStyle(el.firstElementChild).opacity].join(" "));
    check("the arrow at 40% at the end, the focus ring at full strength", dim === "1 0.4", dim);
    await page.keyboard.press("Enter");
    check("a press at the end reports nothing", (await calls(page)).length === 2);
    const down = page.getByRole("button", { name: "Move Featured posts down" });
    await down.click();
    check("focus stays on down too", (await focused(page)) === "Move Featured posts down");
    for (let i = 0; i < 2; i += 1) await page.keyboard.press("Enter");
    check("quick presses each apply", (await rows(page)) === "map activity fixed brands featured", await rows(page));
    check("focus stays at the last place", (await focused(page)) === "Move Featured posts down");
    check("announced once, politely", (await page.getByRole("status").textContent()).trim() === "Featured posts moved, 4 of 4");
  },

  async "handle"(open, check) {
    const page = await open(harness + "harness-story");
    const handle = page.locator("[data-reorder-handle]").first();
    check("the handle shows for a mouse", await handle.isVisible());
    check("hidden from screen readers, no tab stop", (await handle.getAttribute("aria-hidden")) === "true" && (await handle.evaluate((el) => el.tabIndex)) === -1);
  },

  async "drag"(open, check) {
    const page = await open(harness + "harness-story");
    const slot = await rowBox(page, "map");
    let at = await grab(page, "featured");
    await moveTo(page, at, slot.y + 34);
    await page.waitForTimeout(300);
    check("the others make room", (await rows(page)) === "featured map fixed activity brands", await rows(page));
    check("nothing reported while dragging", (await calls(page)).length === 0);
    const lifted = await page.evaluate(() => {
      const card = getComputedStyle(document.querySelector("[data-lifted] > span"));
      const space = document.querySelector("ul[aria-label]").previousElementSibling.getBoundingClientRect();
      return { opacity: card.opacity, radius: card.borderRadius, shadow: card.boxShadow !== "none", y: space.y, height: space.height };
    });
    check("lifted: surface, shadow, 12px corners", lifted.opacity === "1" && lifted.radius === "12px" && lifted.shadow, JSON.stringify(lifted));
    check("the grey space marks the landing place", Math.abs(lifted.y - slot.y) <= 1 && Math.abs(lifted.height - slot.height) <= 1, JSON.stringify({ lifted, slot }));
    await page.mouse.up();
    await settled(page);
    check("reported once, on the drop", JSON.stringify(await calls(page)) === JSON.stringify(["featured,map,activity,brands|featured 2>0 of 4"]), JSON.stringify(await calls(page)));
    check("it lands in its slot", Math.abs((await rowBox(page, "featured")).y - slot.y) < 1);

    // One fast move past every row, then no movement at all before the drop.
    at = await grab(page, "featured");
    await page.mouse.move(at.x, at.y + 8);
    await page.waitForTimeout(40);
    await page.mouse.move(at.x, at.y + 600);
    await page.waitForTimeout(80);
    check("a flick passes all rows, and the row stays inside the list", (await rows(page)) === "map activity fixed brands featured", await rows(page));
    await page.mouse.up();
    await settled(page);

    // Back to where it started: no report.
    const before = (await calls(page)).length;
    at = await grab(page, "map");
    await moveTo(page, at, at.y + 100);
    await moveTo(page, { x: at.x, y: at.y + 100 }, at.y);
    await page.mouse.up();
    await settled(page);
    check("a drop where it started reports nothing", (await calls(page)).length === before);
    await grab(page, "map");
    await page.mouse.up();
    check("a press on the handle alone does nothing", (await calls(page)).length === before && (await page.locator("[data-lifted]").count()) === 0);
  },

  async "a lost pointer"(open, check) {
    const page = await open(harness + "harness-story");
    let at = await grab(page, "brands");
    await moveTo(page, at, at.y - 200);
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    await settled(page);
    check("window loses focus: back in place", (await rows(page)) === "map activity fixed featured brands" && (await calls(page)).length === 0);
    await page.mouse.up();
    at = await grab(page, "brands");
    await moveTo(page, at, at.y - 200);
    await page.evaluate(() => window.dispatchEvent(new PointerEvent("pointermove", { pointerType: "mouse", buttons: 0, isPrimary: true })));
    await settled(page);
    check("a release the page never saw: back in place", (await rows(page)) === "map activity fixed featured brands" && (await calls(page)).length === 0);
    await page.mouse.up();
    at = await grab(page, "brands");
    await moveTo(page, at, at.y - 200);
    await page.evaluate(() => window.dispatchEvent(new PointerEvent("pointercancel", { pointerType: "mouse", isPrimary: true })));
    await settled(page);
    check("a cancelled pointer: back in place", (await rows(page)) === "map activity fixed featured brands" && (await calls(page)).length === 0);
    await page.mouse.up();
    const slot = await rowBox(page, "map");
    at = await grab(page, "brands");
    await moveTo(page, at, slot.y + 30);
    await page.mouse.up();
    await settled(page);
    check("the next drag works", (await calls(page)).length === 1);
  },

  async "the app changes things mid-drag"(open, check) {
    const page = await open(harness + "harness-story");
    const at = await grab(page, "brands");
    await moveTo(page, at, at.y - 100);
    await page.evaluate(() => window.__reorderApp.setOrder(["activity", "map", "featured", "brands"]));
    await page.waitForTimeout(300);
    await moveTo(page, { x: at.x, y: at.y - 100 }, at.y - 110, 3);
    const box = await rowBox(page, "brands");
    check("the row stays under the pointer", Math.abs(box.y + box.height / 2 - (at.y - 110)) < 3, `${box.y + box.height / 2} vs ${at.y - 110}`);
    await page.mouse.up();
    await settled(page);
    check("the drop applies to the app's new order", (await calls(page))[0]?.startsWith("activity,brands,map,featured") || (await calls(page))[0]?.startsWith("activity,map,brands,featured"), JSON.stringify(await calls(page)));
    const refused = await open(harness + "refused-story");
    await refused.getByRole("button", { name: "Move Location map down" }).click();
    await refused.waitForTimeout(600);
    check("a failed save puts the old order back", (await rows(refused)) === "map activity fixed featured brands");
    check("and focus stays", (await focused(refused)) === "Move Location map down");
  },

  async "in a popover"(open, check) {
    const page = await open(harness + "in-popover");
    await page.waitForTimeout(1500); // its play function ends with the popover closed
    const dialog = page.getByRole("dialog");
    if ((await dialog.count()) === 0) await page.getByRole("button", { name: "Widgets" }).click();
    await page.waitForTimeout(400);
    const at = await grab(page, "brands");
    await moveTo(page, at, at.y - 150);
    check("dragging", (await page.locator("[data-lifted]").count()) === 1);
    await page.keyboard.press("Escape");
    await settled(page);
    check("Escape puts the row back, the popover stays", (await rows(page)) === "map activity fixed featured brands" && (await dialog.count()) === 1);
    await page.mouse.up();
    check("nothing reported", (await calls(page)).length === 0);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);
    check("the next Escape closes it", (await dialog.count()) === 0);
  },

  async "in a scrolling sheet"(open, check) {
    const page = await open(harness + "in-sheet");
    await page.getByRole("button", { name: "Rows" }).click();
    await page.waitForTimeout(700);
    const scroller = () =>
      page.evaluate(() => {
        let el = document.querySelector("ul[aria-label]");
        while (el && !/auto|scroll/.test(getComputedStyle(el).overflowY)) el = el.parentElement;
        const box = el.getBoundingClientRect();
        return { top: el.scrollTop, max: el.scrollHeight - el.clientHeight, bottom: box.bottom, y: box.top, wide: el.scrollWidth - el.clientWidth };
      });
    const first = await scroller();
    let at = await grab(page, "Row 1");
    await moveTo(page, at, Math.min(first.bottom, 900) - 12);
    await page.waitForTimeout(2200); // the pointer rests at the edge
    const end = await scroller();
    check("the sheet scrolls to its end while the pointer rests at the edge", end.top >= first.max - 2, JSON.stringify({ first, end }));
    check("the row goes with it", (await rows(page)).endsWith("Row 14 Row 1"), await rows(page));
    check("the panel doesn't grow", end.max <= first.max + 1 && end.wide <= 0, JSON.stringify({ first, end }));
    await page.keyboard.press("Escape");
    await settled(page);
    check("Escape: row back, sheet open", (await rows(page)).startsWith("Row 1 ") && (await page.getByRole("dialog").count()) === 1);
    await page.mouse.up();
    // Keyboard: the row stays in view as it is stepped out of the visible part.
    await page.evaluate(() => { document.querySelector("[data-reorder-row='Row 1']").scrollIntoView(); });
    await page.getByRole("button", { name: "Move Row 1 down", exact: true }).focus();
    for (let i = 0; i < 11; i += 1) await page.keyboard.press("Enter");
    await page.waitForTimeout(1000);
    const [box, view] = [await rowBox(page, "Row 1"), await scroller()];
    check("a stepped row is brought into view", box.y >= view.y - 1 && box.y + box.height <= view.bottom + 1, JSON.stringify({ box, view }));
    at = null;
  },

  async "touch"(open, check, { context }) {
    for (const width of [390, 1024]) {
      const page = await open(harness + "harness-story", { ...context, hasTouch: true, viewport: { width, height: 844 } }, true);
      if (!(await page.evaluate(() => matchMedia("(pointer: coarse)").matches))) {
        console.log(`skip touch ${width}: this browser reports no coarse pointer`);
        continue;
      }
      check(`${width}: no handle on touch`, !(await page.locator("[data-reorder-handle]").first().isVisible()));
      const button = page.getByRole("button", { name: "Move Location map down" });
      const box = await button.boundingBox();
      check(`${width}: 44px on touch`, Math.round(box.width) === 44 && Math.round(box.height) === 44, JSON.stringify(box));
      await button.tap();
      check(`${width}: a tap moves one place`, (await rows(page)).startsWith("activity map fixed"));
    }
  },

  async "reduced motion"(open, check, { context }) {
    const page = await open(harness + "harness-story", { ...context, reducedMotion: "reduce" });
    const [first, second] = [await rowBox(page, "map"), await rowBox(page, "activity")];
    const now = await page.evaluate(async () => {
      document.querySelector("[aria-label='Move Posting activity up']").click();
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      return ["activity", "map"].map((id) => document.querySelector(`[data-reorder-row=${id}]`).getBoundingClientRect().y);
    });
    check("rows jump", Math.abs(now[0] - first.y) < 1 && Math.abs(now[1] - second.y) < 1, JSON.stringify({ now, first, second }));
    const slides = await open(harness + "harness-story");
    const middle = await slides.evaluate(async () => {
      const row = document.querySelector("[data-reorder-row=activity]");
      const from = row.getBoundingClientRect().y;
      document.querySelector("[aria-label='Move Posting activity up']").click();
      const seen = [];
      const started = performance.now();
      while (performance.now() - started < 400) {
        await new Promise((done) => requestAnimationFrame(done));
        seen.push({ t: performance.now() - started, y: row.getBoundingClientRect().y });
      }
      const to = seen.at(-1).y;
      return { slid: seen.some(({ y }) => y < from - 2 && y > to + 2), over: Math.min(...seen.map(({ y }) => y)) < to - 0.6, rest: seen.find(({ y }) => Math.abs(y - to) < 0.6).t };
    });
    check("otherwise they slide, no bounce, under 300ms", middle.slid && !middle.over && middle.rest < 300, JSON.stringify(middle));
  },

  async "sizes and axe"(open, check, { context }) {
    const stories = ["basic-pattern", "fixed-row-reference", "long-names-reference", "one-row-reference"];
    for (const theme of ["light", "dark"]) {
      for (const id of stories) {
        const page = await open(catalog + id, context, false, theme);
        for (const [width, text] of [[1440, 100], [320, 100], [320, 200]]) {
          await page.setViewportSize({ width, height: 800 });
          await page.evaluate((size) => { document.documentElement.style.fontSize = `${size}%`; }, text);
          await page.waitForTimeout(150);
          const fit = await page.evaluate(() => ({
            over: document.documentElement.scrollWidth - innerWidth,
            out: [...document.querySelectorAll("ul[aria-label] button, ul[aria-label] p, ul[aria-label] input")].filter((el) => {
              const box = el.getBoundingClientRect();
              return box.left < 0 || box.right > innerWidth + 0.5;
            }).length,
          }));
          check(`${id} ${theme} ${width} text ${text}%: fits`, fit.over <= 0 && fit.out === 0, JSON.stringify(fit));
        }
        await page.setViewportSize({ width: 1440, height: 800 });
        await page.evaluate(() => { document.documentElement.style.fontSize = ""; });
        await page.waitForTimeout(150);
        const oneLine = await page.evaluate(() =>
          [...document.querySelectorAll("ul[aria-label]")][0].querySelectorAll("li[data-reorder-row]").values().every((row) => {
            const control = row.querySelector("input");
            if (control == null) return true;
            const middle = (el) => { const box = el.getBoundingClientRect(); return box.y + box.height / 2; };
            return Math.abs(middle(control) - middle(row.querySelector("button"))) < 2;
          }),
        );
        check(`${id} ${theme}: the switch is on the buttons' line`, oneLine);
        await page.addScriptTag({ content: axeSource });
        const found = await page.evaluate(async () =>
          (await window.axe.run("#storybook-root", { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"], rules: { region: { enabled: false } } })).violations.map(
            (v) => `${v.id}: ${v.nodes[0].target}`,
          ),
        );
        check(`${id} ${theme}: axe`, found.length === 0, found.join("; "));
      }
    }
  },
};

const only = process.argv[3];
for (const [engine, type] of [["chromium", chromium], ["webkit", webkit]]) {
  const browser = await type.launch();
  const context = { viewport: { width: 1000, height: 900 }, reducedMotion: "no-preference" };
  await Promise.all(
    Object.entries(scenarios)
      .filter(([name]) => only == null || name.includes(only))
      .map(async ([name, run]) => {
        const contexts = [];
        const open = async (id, options = context, mobile = false, theme = "light") => {
          const own = await browser.newContext({ ...options, isMobile: mobile });
          contexts.push(own);
          const page = await own.newPage();
          page.on("pageerror", (error) => check("no page errors", false, error.message));
          await page.goto(story(id, theme), { waitUntil: "load" });
          await page.waitForSelector("#storybook-root button", { timeout: 30000 });
          await page.waitForTimeout(300);
          return page;
        };
        const check = (label, ok, detail) => {
          console.log(`${ok ? "ok  " : "FAIL"} ${engine}: ${name}: ${label}${!ok && detail ? ` — ${detail}` : ""}`);
          if (!ok) failures.push(label);
        };
        try {
          await run(open, check, { context });
        } catch (error) {
          check("ran to the end", false, error.message);
        }
        await Promise.all(contexts.map((own) => own.close()));
      }),
  );
  await browser.close();
}

if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed`);
  process.exit(1);
}
