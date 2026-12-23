// Real-browser check of the card toast at an edge of the window, in Chromium and WebKit: the action under the
// words, the dismiss button's touch area, and `layout="list"` (place, room, Tab order, reading, motion).
// Usage: start Storybook, then `node scripts/check-toast-list-browsers.mjs http://localhost:6006`.
// WebKit moves Tab between text fields only unless Safari's setting is on; Option+Tab is its per-press form.
import { chromium, webkit } from "playwright";

const base = process.argv[2] ?? "http://localhost:6006";
const url = `${base}/iframe.html?id=internal-interactions-toast--corner-browser-fixture&viewMode=story`;
const failures = [];

const add = (page, options) =>
  page.evaluate(
    (o) => window.__wmdsToast.add({ duration: null, ...o, action: o.action && { label: o.action, onClick: () => undefined } }),
    options,
  );
const failed = {
  id: "failed",
  title: "A kit change wasn’t saved",
  description: "Brands still see your kit as it was.",
  tone: "error",
  actionPlacement: "below",
  action: "Open Kit",
};
const live = "section[data-position] li:not([data-waiting]):not([data-leaving])";

/** At rest: every toast that shows is fully in, none is leaving, and none has moved for 100ms. (No async test here: a promise counts as true.) */
const rest = (page, count) =>
  page.waitForFunction(
    ([selector, expected]) => {
      const items = [...document.querySelectorAll(selector)];
      const place = items
        .map((item) => {
          const { left, top, width, height } = item.getBoundingClientRect();
          const words = item.querySelector("p").getBoundingClientRect();
          return [left, top, width, height, words.top, words.height, getComputedStyle(item).opacity].join();
        })
        .join(";");
      if (window.__place !== place) {
        window.__place = place;
        window.__placeSince = performance.now();
      }
      return (
        items.length === expected &&
        document.querySelector("section [data-leaving]") == null &&
        items.every((item) => getComputedStyle(item).opacity === "1") &&
        performance.now() - window.__placeSince > 100
      );
    },
    [live, count],
    { timeout: 8000 },
  );

/** Boxes of each toast that shows, from the top down, with the tap areas of its buttons. */
const boxes = (page) =>
  page.evaluate((selector) => {
    const box = (node) => {
      const { left, right, top, bottom, width, height } = node.getBoundingClientRect();
      return { left, right, top, bottom, width, height };
    };
    return [...document.querySelectorAll(selector)].map((item) => {
      const card = box(item);
      return {
        ...card,
        text: item.querySelector("p").textContent,
        scrolls: item.scrollHeight > item.clientHeight,
        words: [...item.querySelectorAll("p")].map((node) => ({
          ...box(node),
          letters: node.getBoundingClientRect().width / (parseFloat(getComputedStyle(node).fontSize) * 0.56),
        })),
        inside: [...item.querySelectorAll("button, p")].every((node) => {
          const inner = box(node);
          return inner.left >= card.left - 0.5 && inner.right <= card.right + 0.5 && (node.tagName !== "P" || node.scrollWidth <= node.clientWidth + 1);
        }),
        taps: [...item.querySelectorAll("button")].map((node) => {
          const outer = box(node);
          const after = getComputedStyle(node, "::after");
          if (after.content === "none" || after.position !== "absolute") return outer;
          return {
            left: outer.left + parseFloat(after.left),
            right: outer.right - parseFloat(after.right),
            top: outer.top + parseFloat(after.top),
            bottom: outer.bottom - parseFloat(after.bottom),
          };
        }),
      };
    });
  }, live);

const apart = (a, b) =>
  a.right <= b.left + 0.1 || b.right <= a.left + 0.1 || a.bottom <= b.top + 0.1 || b.bottom <= a.top + 0.1;

async function checks(engine, type, { width, height, text = 1, touch = false, reduce = false }) {
  const at = `${engine} ${width}x${height}${text > 1 ? ` ${text * 100}% text` : ""}${touch ? " touch" : ""}${reduce ? " reduced motion" : ""}`;
  const check = (label, ok, detail) => {
    console.log(`${ok ? "ok  " : "FAIL"} ${at}: ${label}${ok || detail == null ? "" : ` (${JSON.stringify(detail)})`}`);
    if (!ok) failures.push(`${at}: ${label}`);
  };
  const browser = await type.launch();
  try {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: touch,
      isMobile: touch,
      reducedMotion: reduce ? "reduce" : "no-preference",
    });
    page.on("pageerror", (error) => check(`page error ${error.message}`, false));
    const open = async (query = "") => {
      await page.goto(url + query);
      await page.getByRole("button", { name: "Before" }).waitFor();
      await page.evaluate((size) => (document.documentElement.style.fontSize = `${size * 100}%`), text);
    };
    const coarse = await page.evaluate(() => matchMedia("(pointer: coarse)").matches);

    // The default card, beside: the tap area in the deck.
    await open("&stack");
    for (const action of [undefined, "Undo", "Open the whole kit to see it"]) {
      await add(page, { id: "beside", title: "Post hidden", description: "It is no longer in your kit.", action });
      await rest(page, 1);
      const [card] = await boxes(page);
      const dismiss = card.taps.at(-1);
      check(`beside, action ${action ?? "none"}: words and buttons inside`, card.inside, card);
      if (!coarse) continue;
      check(
        `beside, action ${action ?? "none"}: dismiss takes 44 by 44 inside the card, clear of the action`,
        dismiss.right - dismiss.left >= 43.9 &&
          dismiss.bottom - dismiss.top >= 43.9 &&
          dismiss.right <= card.right &&
          dismiss.bottom <= card.bottom &&
          (card.taps.length < 2 || apart(card.taps[0], dismiss)),
        card,
      );
    }

    // A title alone: centred on the status mark and the dismiss button.
    if (width / text > 300) {
      for (const actionPlacement of [undefined, "below"]) {
        await add(page, { id: "beside", title: "Rates saved", tone: "success", action: actionPlacement && "Undo", actionPlacement });
        await rest(page, 1);
        const centres = await page.evaluate(
          (selector) =>
            [...document.querySelector(selector).querySelectorAll('p, svg, [aria-label="Dismiss notification"]')].map((node) => {
              const { top, height } = node.getBoundingClientRect();
              return top + height / 2;
            }),
          live,
        );
        check(`title alone, action ${actionPlacement ?? "none"}: centred on the mark and the dismiss button`, Math.max(...centres) - Math.min(...centres) <= 0.6, centres);
      }
    }

    await open();
    // Sample every frame from here: where the first toast is, and each toast's movement and opacity.
    await page.evaluate(() => {
      window.__track = { tops: new Set(), moved: false, faded: false };
      window.__heard = [];
      new MutationObserver((changes) =>
        changes.forEach((change) =>
          change.addedNodes.forEach((node) => {
            if (node.nodeType === 1 && node.closest("[data-toast-announcer]")) window.__heard.push(node.textContent);
          }),
        ),
      ).observe(document.body, { childList: true, subtree: true });
      const frame = () => {
        document.querySelectorAll("section[data-position] li:not([data-waiting])").forEach((item) => {
          const style = getComputedStyle(item);
          if (style.transform !== "none" && style.transform !== "matrix(1, 0, 0, 1, 0, 0)") window.__track.moved = true;
          if (Number(style.opacity) > 0 && Number(style.opacity) < 1) window.__track.faded = true;
        });
        const first = document.querySelector('li[data-toast-id="failed"]:not([data-waiting])');
        if (window.__track.on && first) window.__track.tops.add(Math.round(first.getBoundingClientRect().top * 10) / 10);
        requestAnimationFrame(frame);
      };
      frame();
    });

    await add(page, failed);
    await rest(page, 1);
    const [card] = await boxes(page);
    const [title, description] = card.words;
    const [dismiss, action] = card.taps;
    const px = 16 * text;
    const near = (a, b) => Math.abs(a - b) <= 0.6;
    check("below: action 12px under the words, in line with them", near(action.top - description.bottom, 0.75 * px) && near(action.left, title.left), card);
    check("below: words and buttons inside, 8 letters a line or more", card.inside && title.letters >= 8, card);
    const button = await page.getByRole("button", { name: "Open Kit" }).boundingBox();
    check(`below: action ${coarse ? 44 : 36}px high`, near(button.height, (coarse ? 2.75 : 2.25) * px), button);
    const x = await page.getByRole("button", { name: "Dismiss notification" }).boundingBox();
    if (width / text > 170) {
      check("below: dismiss on the title's line", near(x.y + x.height / 2, title.top + 0.625 * px), { x, title });
    }
    check("below: dismiss at the top right", near(card.right - x.x - x.width, 0.75 * px + 1) && x.y - card.top <= 0.75 * px + 1, x);
    if (coarse) {
      check("below: dismiss takes 44 by 44, clear of the action", dismiss.right - dismiss.left >= 43.9 && dismiss.bottom - dismiss.top >= 43.9 && apart(dismiss, action), card.taps);
    }

    // Another message, after the page has scrolled: the first one doesn't move, in any frame.
    await page.evaluate(() => {
      window.scrollTo(0, 300);
      window.__track.on = true;
    });
    await add(page, { id: "copied", title: "Kit link copied", tone: "success" });
    await page.waitForTimeout(500);
    const roomForTwo = (await boxes(page)).length === 2;
    if (height >= 844) check("list: room for two", roomForTwo);
    if (roomForTwo) {
      await rest(page, 2);
      const [newest, older] = await boxes(page);
      check("list: newest on top, 12px apart", newest.text === "Kit link copied" && near(older.top - newest.bottom, 0.75 * px), [newest, older]);
      const order = [];
      await page.getByRole("button", { name: "Before" }).focus({ timeout: 2000 });
      for (let i = 0; i < 3; i += 1) {
        await page.keyboard.press(engine === "webkit" ? "Alt+Tab" : "Tab");
        order.push(
          await page.evaluate(() => {
            const el = document.activeElement;
            return `${el.closest("li")?.dataset.toastId}: ${el.getAttribute("aria-label") ?? el.textContent}`;
          }),
        );
      }
      check(
        "list: Tab goes from the top down",
        order.join() === "copied: Dismiss notification,failed: Dismiss notification,failed: Open Kit",
        order,
      );
      await page.getByRole("button", { name: "Before" }).focus();
    }
    await add(page, { id: "third", title: "Post hidden", description: "It is no longer in your kit.", action: "Undo" });
    await add(page, { id: "fourth", title: "Rates saved" });
    await page.waitForTimeout(500);
    const tops = await page.evaluate(() => [...window.__track.tops]);
    check("list: the older one never moves", tops.length === 1, tops);
    const all = await boxes(page);
    check("list: three at most, the first one still there", all.length <= 3 && all.at(-1).text.startsWith("A kit change"), all.map((item) => item.text));
    check("list: inside the window", all.every((item) => item.top >= 0 && item.bottom <= height && item.left >= 0 && item.right <= width && item.inside), all);
    if (!card.scrolls) check("list: no toast scrolls inside itself", all.every((item) => !item.scrolls), all);
    const heard = await page.evaluate(() => window.__heard);
    check("list: each is read once, a waiting one too", heard.length === 4 && new Set(heard).size === 4, heard);

    // The first one goes: the others close the gap, and one that waited comes in on top.
    await page.evaluate(() => {
      window.__track.on = false;
      window.__wmdsToast.dismiss("failed");
    });
    await page.waitForTimeout(700);
    const after = await boxes(page);
    check("list: the gap closes, nothing leaves the window", near(after.at(-1).bottom, card.bottom) && after[0].top >= 0, after);
    check("list: not read again", (await page.evaluate(() => window.__heard.length)) === 4);
    if (reduce) {
      const track = await page.evaluate(() => window.__track);
      check("reduced motion: fades only", track.faded && !track.moved, track);
    }
  } catch (error) {
    check(`stopped: ${error.message.split("\n")[0]}`, false);
  } finally {
    await browser.close();
  }
}

const cases = [
  { width: 1440, height: 900 },
  { width: 1440, height: 900, reduce: true },
  { width: 390, height: 844, touch: true },
  { width: 320, height: 568, touch: true },
  { width: 320, height: 844, text: 2, touch: true },
  { width: 320, height: 568, text: 2, touch: true },
  { width: 568, height: 320, text: 2 },
];
for (const [engine, type] of [["chromium", chromium], ["webkit", webkit]]) {
  // Three pages at a time: more at once makes a slow machine miss frames.
  for (let i = 0; i < cases.length; i += 3) await Promise.all(cases.slice(i, i + 3).map((item) => checks(engine, type, item)));
}
if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed`);
  process.exit(1);
}
