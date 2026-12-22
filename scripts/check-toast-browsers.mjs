// Real-browser check of the toast above an element, in Chromium and WebKit: place, time, focus, Tab order,
// Escape and outside press, beside a bar, an open popover (1440) and an open sheet (390).
// Usage: start Storybook, then `node scripts/check-toast-browsers.mjs http://localhost:6006`.
// WebKit moves Tab between text fields only unless Safari's setting is on; Option+Tab is its per-press form.
import { chromium, webkit } from "playwright";

const base = process.argv[2] ?? "http://localhost:6006";
const url = `${base}/iframe.html?id=internal-interactions-toast--placed-browser-fixture&viewMode=story`;
const failures = [];

const inPage = {
  add: (options) => window.__wmdsToast.add({ ...options, action: options.action ? { label: options.action, onClick: () => undefined } : undefined }),
  focusName: () => {
    const el = document.activeElement;
    return (el?.getAttribute("aria-label") || el?.labels?.[0]?.textContent || el?.textContent?.trim() || el?.tagName || "").slice(0, 40);
  },
  boxes: () => {
    const region = document.querySelector("section[aria-label=Notifications]");
    const pill = region?.querySelector("li:not([data-leaving])")?.getBoundingClientRect();
    const anchor = (document.querySelector('[role="dialog"]') ?? document.querySelector('[data-testid="bar"]')).getBoundingClientRect();
    return {
      height: pill.height,
      width: pill.width,
      gap: anchor.top - pill.bottom,
      centre: pill.left + pill.width / 2 - (anchor.left + anchor.width / 2),
      left: pill.left,
      right: document.documentElement.clientWidth - pill.right,
    };
  },
};

async function checks(engine, type, width) {
  const tab = engine === "webkit" ? "Alt+Tab" : "Tab";
  const at = `${engine} ${width}`;
  const check = (label, ok, detail) => {
    console.log(`${ok ? "ok  " : "FAIL"} ${at}: ${label}${detail == null ? "" : ` (${detail})`}`);
    if (!ok) failures.push(`${at}: ${label}`);
  };
  const browser = await type.launch();
  const page = await browser.newPage({ viewport: { width, height: 844 }, hasTouch: width < 640 });
  page.on("pageerror", (error) => check(`page error ${error.message}`, false));
  await page.goto(url);
  await page.getByRole("button", { name: "Widgets" }).waitFor();
  await page.waitForFunction(() => window.__wmdsToast != null);

  const region = page.locator("section[aria-label=Notifications]");
  const pill = region.locator("li");
  const undo = region.getByRole("button", { name: "Undo" });
  const shown = async () => {
    await page.waitForFunction(() => {
      const section = document.querySelector("section[aria-label=Notifications]");
      const item = section?.querySelector("li");
      return section?.dataset.place === "shown" && item != null && getComputedStyle(item).opacity === "1";
    });
  };
  const gone = () => pill.waitFor({ state: "detached", timeout: 5000 });
  const name = () => page.evaluate(inPage.focusName);
  const place = async (label) => {
    const box = await page.evaluate(inPage.boxes);
    check(
      `${label}: 48px, 12px above, centred, 16px at the sides`,
      box.height === 48 && Math.abs(box.gap - 12) <= 1 && Math.abs(box.centre) <= 1 && box.left >= 15.9 && box.right >= 15.9,
      JSON.stringify(box),
    );
  };

  // Focus: the eye is gone, so focus goes to Undo; Undo brings the eye back and focus with it.
  await page.getByRole("button", { name: "Hide map" }).click();
  await shown();
  await place("bar");
  check("focus moves to the action", (await name()) === "Undo", await name());
  await page.keyboard.press("Enter");
  await gone();
  check("focus returns to the control", (await name()) === "Hide map", await name());

  // Time: stops under the pointer and with focus inside, then the full time again.
  await page.getByRole("button", { name: "Short" }).click();
  await shown();
  await pill.hover();
  await page.waitForTimeout(1000);
  check("stays under the pointer", (await pill.count()) === 1);
  let start = Date.now();
  await page.mouse.move(5, 300);
  await gone();
  check("full time after the pointer leaves", Date.now() - start >= 690, `${Date.now() - start}ms`);
  await page.getByRole("button", { name: "Short" }).click();
  await shown();
  await undo.focus();
  await page.waitForTimeout(1000);
  check("stays with focus inside", (await pill.count()) === 1);
  start = Date.now();
  await page.getByRole("button", { name: "Short" }).focus();
  await gone();
  check("full time after focus leaves", Date.now() - start >= 690, `${Date.now() - start}ms`);

  // The button under the pointer goes with the new words: leaving still starts the time.
  await page.evaluate(inPage.add, { id: "t", title: "Couldn’t save", tone: "error", duration: null, action: "Try again" });
  await shown();
  await region.getByRole("button", { name: "Try again" }).hover();
  await page.evaluate(inPage.add, { id: "t", title: "Saved", tone: "success", duration: 700, dismissible: false });
  await page.waitForTimeout(100);
  await page.mouse.move(5, 300);
  await gone().then(
    () => check("leaves after its button under the pointer went", true),
    () => check("leaves after its button under the pointer went", false),
  );

  // Long words wrap inside the screen.
  await page.evaluate(inPage.add, {
    id: "t",
    title: "Featured posts from last summer moved to the top of the kit",
    duration: null,
    action: "Undo",
  });
  await shown();
  const long = await page.evaluate(inPage.boxes);
  check("a long message stays 16px from the sides", long.left >= 15.9 && long.right >= 15.9 && Math.abs(long.gap - 12) <= 1, JSON.stringify(long));

  // At 200% text on a narrow screen the buttons go under the words, and nothing leaves the pill.
  await page.setViewportSize({ width: 320, height: 844 });
  await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  await page.evaluate(inPage.add, { id: "t", title: "Couldn’t save", tone: "error", duration: null, action: "Try again" });
  await page.waitForTimeout(400);
  const large = await page.evaluate(() => {
    const item = document.querySelector("section[data-place] li:not([data-leaving])");
    const box = item.getBoundingClientRect();
    const words = [...item.querySelectorAll("span")].find((span) => span.textContent === "Couldn’t save" && span.children.length === 0);
    return {
      inside: [...item.querySelectorAll("button, span")].every((node) => {
        const inner = node.getBoundingClientRect();
        return inner.left >= box.left - 0.5 && inner.right <= box.right + 0.5;
      }),
      lines: Math.round(words.getBoundingClientRect().height / parseFloat(getComputedStyle(words).lineHeight)),
      side: box.left,
    };
  });
  check("320 at 200% text: whole words, all inside the pill", large.inside && large.lines <= 2 && large.side >= 16, JSON.stringify(large));
  await page.evaluate(() => document.documentElement.style.removeProperty("font-size"));
  await page.setViewportSize({ width, height: 844 });

  // Tab order: right after the bar.
  await page.evaluate(inPage.add, { id: "t", title: "Location map hidden", duration: null, action: "Undo" });
  await shown();
  await page.getByRole("button", { name: "Short" }).focus();
  const order = [];
  for (let i = 0; i < 3; i += 1) {
    await page.keyboard.press(tab);
    order.push(await name());
  }
  check("Tab: bar, action, dismiss, then the page", order.join() === "Undo,Dismiss notification,After", order.join(" → "));

  // A card covers the pill in the same place; the pill comes back where it was.
  const item = "section[data-place] li:not([data-leaving])";
  const settled = (words) =>
    page.waitForFunction(
      ([selector, text]) => {
        const items = document.querySelectorAll("section[data-place] li");
        const front = document.querySelector(selector);
        return items.length === 1 && front?.textContent.includes(text) && getComputedStyle(front).opacity === "1";
      },
      [item, words],
    );
  await page.evaluate(inPage.add, {
    id: "rates",
    title: "Rates saved",
    description: "New pitches use these rates.",
    shape: "card",
    duration: null,
  });
  await settled("Rates saved");
  const card = await page.evaluate(inPage.boxes);
  check(
    "a card shows 12px above the bar, centred",
    Math.abs(card.width - Math.min(384, width - 32)) <= 1 && Math.abs(card.gap - 12) <= 1 && Math.abs(card.centre) <= 1,
    JSON.stringify(card),
  );
  await page.evaluate(() => window.__wmdsToast.dismiss("rates"));
  await settled("Location map hidden");
  await place("the pill after the card");

  // Over an open dialog: a toast that doesn't wait shows at the edge, the pill waits for the dialog to close.
  await page.getByRole("button", { name: "Open dialog" }).click();
  const dialog = page.getByRole("dialog", { name: "Pitch" });
  await dialog.waitFor();
  await page.waitForTimeout(400);
  await dialog.getByRole("button", { name: "Copy link" }).click();
  const corner = page.locator("section[data-position]");
  await corner.getByText("Pitch link copied").waitFor();
  await page.waitForTimeout(400);
  const edge = await page.evaluate(() => {
    const box = document.querySelector("section[data-position] li").getBoundingClientRect();
    return { right: document.documentElement.clientWidth - box.right, bottom: window.innerHeight - box.bottom };
  });
  check("over a dialog: at the edge of the window", Math.abs(edge.right - 16) <= 1 && Math.abs(edge.bottom - 16) <= 1, JSON.stringify(edge));
  check("over a dialog: the pill waits", (await page.locator("section[data-place=shown]").count()) === 0);
  const heard = await page.locator("[data-toast-announcer] p", { hasText: "Pitch link copied" }).count();
  check("over a dialog: read out once, in the dialog", heard === 1 && (await dialog.locator("[data-toast-announcer]").count()) === 1);
  await corner.getByRole("button", { name: "Dismiss notification" }).click({ timeout: 3000 });
  await corner.waitFor({ state: "detached", timeout: 3000 });
  check("over a dialog: a press closes the toast, not the dialog", await dialog.isVisible());
  start = Date.now();
  await dialog.getByRole("button", { name: "Copy link" }).click();
  await corner.waitFor();
  await page.mouse.move(5, 5);
  await corner.waitFor({ state: "detached", timeout: 4000 });
  check("over a dialog: its own time", Date.now() - start >= 1490, `${Date.now() - start}ms`);
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "detached" });
  await settled("Location map hidden");
  await place("the pill after the dialog");

  // The panel opens with the toast up: out, and in above the panel.
  await page.getByRole("button", { name: "Widgets" }).click();
  const panel = page.getByRole("dialog", { name: "Widgets" });
  await panel.waitFor();
  const track = await page.evaluate(async () => {
    const seen = new Set();
    const end = performance.now() + 1200;
    while (performance.now() < end) {
      const item = document.querySelector("section[aria-label=Notifications] li");
      if (item != null && Number(getComputedStyle(item).opacity) > 0.05) {
        seen.add(Math.round(item.closest("section").getBoundingClientRect().bottom));
      }
      await new Promise(requestAnimationFrame);
    }
    return [...seen];
  });
  await shown();
  await place("panel");
  check("moves without sliding", track.length <= 3, track.join(", "));

  // Pressing the toast leaves the panel open.
  await undo.click();
  await gone();
  await page.waitForTimeout(300);
  check("a press on the toast keeps the panel open", await panel.isVisible());

  // Tab order beside the panel; in the sheet the toast is in its focus loop.
  await page.evaluate(inPage.add, { id: "t", title: "Featured posts moved", duration: null, action: "Undo" });
  await shown();
  await panel.getByRole("switch", { name: "Brands" }).focus();
  const panelOrder = [];
  for (let i = 0; i < 3; i += 1) {
    await page.keyboard.press(tab);
    panelOrder.push(await name());
  }
  check(
    "Tab: panel, action, dismiss",
    panelOrder[0] === "Undo" && panelOrder[1] === "Dismiss notification" && (width >= 640 || /^Close/.test(panelOrder[2])),
    panelOrder.join(" → "),
  );
  if (!(await panel.isVisible())) {
    await page.getByRole("button", { name: "Widgets" }).click();
    await panel.waitFor();
    await page.waitForTimeout(400);
    await shown();
  }

  // Escape in the toast closes the toast only, and focus stays in the panel.
  await panel.getByRole("switch", { name: "Brands" }).focus();
  await undo.focus();
  await page.keyboard.press("Escape");
  await gone();
  await page.waitForTimeout(300);
  check("Escape closes the toast only", await panel.isVisible());
  check("focus goes back into the panel", (await name()) === "Brands", await name());

  if (width < 640) {
    // Touch areas: 44 by 44 and apart from each other.
    await page.evaluate(inPage.add, { id: "t", title: "Couldn’t save", tone: "error", duration: null, action: "Try again" });
    await shown();
    const areas = await page.evaluate(() =>
      [...document.querySelectorAll("section[aria-label=Notifications] button")].map((button) => {
        const box = button.getBoundingClientRect();
        const after = getComputedStyle(button, "::after");
        const w = parseFloat(after.width) || box.width;
        const h = parseFloat(after.height) || box.height;
        const x = box.left + box.width / 2;
        return { w, h, left: x - w / 2, right: x + w / 2 };
      }),
    );
    check(
      "touch areas 44 by 44 or more, no overlap",
      areas.every((area) => area.w >= 44 && area.h >= 44) && areas[0].right <= areas[1].left + 0.1,
      JSON.stringify(areas),
    );
    // A press on the dimmed page still closes the sheet.
    await page.mouse.click(5, 100);
  } else {
    await page.evaluate(inPage.add, { id: "t", title: "Saved", tone: "success", duration: null });
    await shown();
    await page.mouse.click(5, 400);
  }
  await panel.waitFor({ state: "detached", timeout: 3000 }).catch(() => undefined);
  check("a press outside closes the panel", (await panel.count()) === 0);
  await shown();
  await place("back over the bar");
  await browser.close();
}

const runs = [["chromium", chromium], ["webkit", webkit]].flatMap(([engine, type]) =>
  [1440, 390].map((width) =>
    checks(engine, type, width).catch((error) => {
      console.error(`FAIL ${engine} ${width}: ${error.message}`);
      failures.push(`${engine} ${width}`);
    }),
  ),
);
await Promise.all(runs);
if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed`);
  process.exit(1);
}
