// Carousel `controls="overlay"` in Chromium and WebKit with real input: mouse, keyboard and (Chromium) touch, under and
// over 640px, plus axe. Usage: start Storybook, then `node scripts/check-carousel-overlay.mjs http://localhost:6006 [chromium|webkit] [mouse|touch|axe]`.
// Playwright can't send a WebKit swipe, so there the scroll position is set by hand; check a swipe on an iPhone.
import { readFileSync } from "node:fs";
import { chromium, webkit } from "playwright";

const base = process.argv[2] ?? "http://localhost:6006";
const axeSource = readFileSync(new URL("../node_modules/axe-core/axe.min.js", import.meta.url), "utf8");
const failures = [];
const check = (label, ok, detail) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${label}${detail == null ? "" : ` — ${JSON.stringify(detail)}`}`);
  if (!ok) failures.push(label);
};
const open = async (page, id, globals = "") => {
  await page.goto(`${base}/iframe.html?id=components-carousel--${id}&viewMode=story${globals}`, { waitUntil: "load" });
  await page.waitForSelector("[data-carousel-overlay] [data-carousel-viewport][data-overflowing]");
  await page.waitForTimeout(400);
};
/** Slide position as a number of slides (1.5 is halfway from the second to the third). */
const at = (page) => page.evaluate(() => {
  const row = document.querySelector("[data-carousel-viewport]");
  return Math.round((Math.abs(row.scrollLeft) / row.getBoundingClientRect().width) * 100) / 100;
});
const text = (page, part) => page.locator(`[data-carousel-${part}]`).textContent();
const focused = (page) => page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.tagName);
/** Whether a point `dx`, `dy` from an arrow's centre lands on it. */
const reach = (page, part, dx, dy) => page.evaluate(([name, x, y]) => {
  const button = document.querySelector(`[data-carousel-${name}]`);
  const box = button.getBoundingClientRect();
  return button.contains(document.elementFromPoint(box.left + box.width / 2 + x, box.top + box.height / 2 + y));
}, [part, dx, dy]);
const arrowOpacity = (page) => page.evaluate(() =>
  ["previous", "next"].map((name) => getComputedStyle(document.querySelector(`[data-carousel-${name}]`).parentElement).opacity));
const noSideways = (page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

const only = process.argv[3];
const part = process.argv[4];
for (const [engine, type] of [["chromium", chromium], ["webkit", webkit]].filter(([name]) => !only || name === only)) {
  const browser = await type.launch();
  // Mouse and keyboard.
  for (const width of part && part !== "mouse" ? [] : [1440, 390]) {
    const name = `${engine} mouse ${width}`;
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    await open(page, "slides-on-a-picture");
    check(`${name}: arrows visible`, (await arrowOpacity(page)).every((value) => value === "1"));
    const corners = [];
    for (const part of ["previous", "next"]) for (const [x, y] of [[-17, 0], [17, 0], [0, -17], [0, 17]]) corners.push(await reach(page, part, x, y));
    check(`${name}: the whole 36px circle takes a press`, corners.every(Boolean), corners);
    const next = page.locator("[data-carousel-next]");
    const rest = await next.evaluate((el) => getComputedStyle(el).backgroundImage);
    await next.hover();
    await page.waitForTimeout(250);
    check(`${name}: hover darkens the circle only`, rest === "none" && (await next.evaluate((el) => getComputedStyle(el).backgroundImage)) !== "none");
    await next.click();
    await page.waitForTimeout(1000);
    check(`${name}: Next moves one slide and keeps focus`, (await at(page)) === 1 && (await focused(page)) === "Next slide", [await at(page), await focused(page)]);
    check(`${name}: said once at rest`, (await text(page, "announcement")) === "Slide 2 of 5");
    await page.keyboard.press("ArrowLeft");
    await page.waitForTimeout(600);
    check(`${name}: ArrowLeft from Next`, (await at(page)) === 0 && (await focused(page)) === "Next slide");
    const box = await page.locator("[data-carousel-viewport]").boundingBox();
    const y = box.y + box.height * 0.2;
    // Slow drag to 40%: back. To 60%: on. The count follows at halfway, and the drag may start on the count.
    const drag = async (from, to, steps, startY = y, pause = 0) => {
      await page.mouse.move(box.x + box.width * from, startY);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * to, startY, { steps });
      if (pause) await page.waitForTimeout(pause);
      const count = await text(page, "count");
      await page.mouse.up();
      await page.waitForTimeout(600);
      return [count, await at(page)];
    };
    const short = await drag(0.8, 0.42, 12, y, 200);
    check(`${name}: released before halfway goes back`, short[0] === "1 of 5" && short[1] === 0, short);
    const long = await drag(0.92, 0.3, 12, y, 200);
    check(`${name}: past halfway goes on, count at halfway`, long[0] === "2 of 5" && long[1] === 1, long);
    const flick = await drag(0.7, 0.45, 3);
    check(`${name}: a flick moves one slide`, flick[1] === 2, flick);
    const badge = await page.locator("[data-carousel-count]").boundingBox();
    const onCount = await drag((badge.x + 8 - box.x) / box.width, 0.1, 10, badge.y + 12, 150);
    check(`${name}: a drag can start on the count`, onCount[1] === 3, onCount);
    check(`${name}: page doesn't scroll sideways`, await noSideways(page));

    // Tab order from the top of the page.
    await open(page, "slides-on-a-picture");
    const stops = [];
    for (let press = 0; press < 3; press += 1) {
      await page.keyboard.press(engine === "webkit" ? "Alt+Tab" : "Tab");
      stops.push(await focused(page));
    }
    check(`${name}: only the arrows are tab stops`, stops[0] === "Previous slide" && stops[1] === "Next slide" && stops[2] !== "Next slide" && !(await page.evaluate(() => document.activeElement?.closest("[data-carousel-viewport]"))), stops);
    await context.close();
  }

  // Touch.
  for (const width of part && part !== "touch" ? [] : [820, 640, 639, 390]) {
    const name = `${engine} touch ${width}`;
    const context = await browser.newContext({ viewport: { width, height: width === 820 ? 320 : 480 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    await open(page, "overlay-posts-390");
    const shown = width >= 640;
    check(`${name}: arrows ${shown ? "visible" : "hidden"}`, (await arrowOpacity(page)).every((value) => value === (shown ? "1" : "0")), await arrowOpacity(page));
    if (shown) {
      const corners = [];
      for (const [x, y] of [[-21, 0], [21, 0], [0, -21], [0, 21]]) corners.push(await reach(page, "next", x, y));
      check(`${name}: 44px press area`, corners.every(Boolean), corners);
    }
    check(`${name}: arrows ${shown ? "take" : "let through"} a touch`, (await reach(page, "next", 0, 0)) === shown);
    await page.locator("[data-carousel-next]").focus();
    check(`${name}: focused arrow shows`, (await arrowOpacity(page))[1] === "1");
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(1000);
    check(`${name}: keys work from it`, (await at(page)) === 1);
    await page.evaluate(() => document.activeElement.blur());
    if (engine === "chromium") {
      const cdp = await context.newCDPSession(page);
      const box = await page.locator("[data-carousel-viewport]").boundingBox();
      const touch = (kind, x, y) => cdp.send("Input.dispatchTouchEvent", { type: kind, touchPoints: kind === "touchEnd" ? [] : [{ x, y }] });
      const y = box.y + box.height * 0.3;
      const swipe = async (from, to, { steps = 10, gap = 16, hold = 0, dy = 0 } = {}) => {
        await touch("touchStart", box.x + box.width * from, y);
        for (let step = 1; step <= steps; step += 1) {
          await touch("touchMove", box.x + box.width * (from + ((to - from) * step) / steps), y + (dy * step) / steps);
          await page.waitForTimeout(gap);
        }
        if (hold) await page.waitForTimeout(hold);
        const mid = [await text(page, "count"), await text(page, "announcement"), await at(page)];
        await touch("touchEnd");
        await page.waitForTimeout(950);
        return mid;
      };
      const mid = await swipe(0.9, 0.2, { hold: 900 });
      check(`${name}: held mid swipe the count has changed and nothing is said`, mid[0] === "3 of 5" && mid[1] === "Slide 2 of 5", mid);
      check(`${name}: then it rests and is said`, (await at(page)) === 2 && (await text(page, "announcement")) === "Slide 3 of 5", [await at(page), await text(page, "announcement")]);
      await swipe(0.95, 0.05, { steps: 4, gap: 8 });
      const flicks = [await at(page)];
      // Back and on again, harder each time: always one slide.
      for (const [from, to, steps, gap] of [[0.05, 0.95, 4, 8], [0.95, 0.05, 3, 6]]) {
        await swipe(from, to, { steps, gap });
        flicks.push(await at(page));
      }
      check(`${name}: a hard flick moves one slide`, JSON.stringify(flicks) === "[3,2,3]", flicks);
      // A second swipe that lands before the first has settled goes on from there.
      const quick = async () => {
        await touch("touchStart", box.x + box.width * 0.8, y);
        for (const share of [0.6, 0.4, 0.2]) await touch("touchMove", box.x + box.width * share, y);
        await touch("touchEnd");
      };
      await quick();
      await page.waitForTimeout(140);
      await quick();
      await page.waitForTimeout(950);
      check(`${name}: two quick swipes move two`, (await at(page)) === 4, await at(page));
      const backs = [];
      for (let time = 0; time < 2; time += 1) {
        await swipe(0.1, 0.9, { steps: 4, gap: 8 });
        backs.push(await at(page));
      }
      check(`${name}: two swipes back`, JSON.stringify(backs) === "[3,2]", backs);
      const top = () => page.evaluate(() => document.querySelector("[data-carousel]").getBoundingClientRect().top);
      const from = await top();
      await swipe(0.5, 0.5, { dy: -150 });
      check(`${name}: an upward drag scrolls the page, not the slides`, (await top()) < from - 60 && (await at(page)) === 2, { from, to: await top(), slide: await at(page) });
      const url = page.url();
      await page.evaluate(() => scrollTo(0, 0));
      await open(page, "overlay-posts-390");
      await swipe(0.05, 0.95, { steps: 5, gap: 8 });
      check(`${name}: a swipe back on the first slide stays`, page.url() === url && (await at(page)) === 0);
    } else {
      const put = (slides) => page.evaluate((n) => {
        const row = document.querySelector("[data-carousel-viewport]");
        row.style.scrollSnapType = "none";
        row.scrollLeft = row.clientWidth * n;
      }, slides);
      await put(1.45);
      await page.waitForTimeout(60);
      const low = await text(page, "count");
      await put(1.55);
      await page.waitForTimeout(60);
      const high = await text(page, "count");
      check(`${name}: count changes at halfway (scroll set by hand)`, low === "2 of 5" && high === "3 of 5", [low, high]);
    }
    check(`${name}: page doesn't scroll sideways`, await noSideways(page));
    await context.close();
  }

  // A box that changes width, with the browser's reduced motion on and off: the stories' own checks.
  for (const reducedMotion of part && part !== "width" ? [] : ["reduce", "no-preference"]) {
    for (const id of ["box-changes-width", "box-changes-width-as-it-opens", "box-changes-width-as-it-rests", "slides-follow-the-box", "box-with-no-height-for-a-moment"]) {
      const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, reducedMotion });
      await page.addInitScript(() => {
        const wait = setInterval(() => {
          const channel = window.__STORYBOOK_ADDONS_CHANNEL__;
          if (!channel) return;
          clearInterval(wait);
          channel.on("playFunctionThrewException", (error) => { window.played = String(error?.message ?? error); });
          channel.on("storyFinished", ({ status }) => { window.played ??= status; });
        }, 5);
      });
      await page.goto(`${base}/iframe.html?id=internal-interactions-carousel-overlay--${id}&viewMode=story`);
      await page.waitForFunction(() => window.played != null, null, { timeout: 20000 });
      const played = await page.evaluate(() => window.played);
      check(`${engine} ${id}, motion ${reducedMotion}`, played === "success", played.slice(0, 200));
      await page.close();
    }
  }

  // axe, in both themes and at the small sizes.
  for (const [id, width, theme] of part && part !== "axe" ? [] : [
    ["slides-on-a-picture", 1440, "light"], ["overlay-posts-1440", 1440, "dark"], ["overlay-failed-slide", 1440, "light"],
    ["overlay-posts-390", 390, "light"], ["overlay-twenty-slides", 320, "dark"], ["overlay-large-text", 390, "light"],
  ]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await open(page, id, `&globals=theme:${theme}`);
    await page.evaluate(axeSource);
    const violations = await page.evaluate(async () => {
      const result = await window.axe.run(document.querySelector("#storybook-root"));
      return result.violations.map(({ id: rule, nodes }) => ({
        id: rule,
        nodes: nodes.map(({ target }) => (document.querySelector(target[0])?.matches("[data-carousel-viewport]") ? "row" : target.join(" "))),
      }));
    });
    // The one known report: the arrows that scroll the row sit beside it, which axe can't see.
    const others = violations.filter((violation) => !(violation.id === "scrollable-region-focusable" && violation.nodes.every((node) => node === "row")));
    check(`${engine} axe ${id} ${width} ${theme}`, others.length === 0, violations);
    check(`${engine} ${id} ${width}: page doesn't scroll sideways`, await noSideways(page));
    await page.close();
  }
  await browser.close();
}

console.log(failures.length ? `\n${failures.length} failed` : "\nAll passed");
process.exit(failures.length ? 1 : 0);
