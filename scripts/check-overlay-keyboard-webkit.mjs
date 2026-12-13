// Real-browser check for Base UI overlays in Chromium and WebKit: keyboard paths and axe.
// Usage: start Storybook, then `node scripts/check-overlay-keyboard-webkit.mjs http://localhost:6006`.
// WebKit moves Tab between text fields only unless Safari's "Press Tab to highlight each item" is on;
// Option+Tab is that setting's per-press form, so WebKit runs use it.
import { readFileSync } from "node:fs";
import { chromium, webkit } from "playwright";

const base = process.argv[2] ?? "http://localhost:6006";
const axeSource = readFileSync(new URL("../node_modules/axe-core/axe.min.js", import.meta.url), "utf8");
const story = (id) => `${base}/iframe.html?id=${id}&viewMode=story`;
const failures = [];
const check = (label, ok, detail) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures.push(label);
};

async function focusName(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    return (el?.getAttribute("aria-label") || el?.textContent?.trim() || el?.tagName || "").slice(0, 40);
  });
}
const isOpen = (page) => page.evaluate(() => document.querySelector('[role="dialog"]') != null);
const inside = (page) => page.evaluate(() => document.activeElement?.closest('[role="dialog"]') != null);

for (const [engine, type] of [["chromium", chromium], ["webkit", webkit]]) {
  const tab = engine === "webkit" ? "Alt+Tab" : "Tab";
  const shiftTab = engine === "webkit" ? "Alt+Shift+Tab" : "Shift+Tab";
  const browser = await type.launch();
  for (const width of [1440, 1024]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const at = `${engine} ${width}`;
    await page.goto(story("components-popover--between-controls"), { waitUntil: "networkidle" });
    await page.waitForSelector("#storybook-root button");
    const share = page.getByRole("button", { name: "Share" });

    // Tab forward out of the popover: every control, then After; the popover closes.
    await share.focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(400);
    check(`${at}: Enter opens with focus inside`, (await isOpen(page)) && (await inside(page)));
    const forward = [];
    for (let i = 0; i < 10 && (await inside(page)); i += 1) {
      await page.keyboard.press(tab);
      await page.waitForTimeout(60);
      forward.push(await focusName(page));
    }
    await page.waitForTimeout(300);
    check(`${at}: Tab leaves to After and closes`, forward.at(-1) === "After" && !(await isOpen(page)), forward.join(" → "));
    check(`${at}: Tab visits every control`, ["Copy link", "Send by email", "Show a QR code"].every((n) => forward.includes(n)));

    // Shift+Tab back out of the first control to Share.
    await share.focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(400);
    const backward = [];
    for (let i = 0; i < 4 && (await inside(page)); i += 1) {
      await page.keyboard.press(shiftTab);
      await page.waitForTimeout(60);
      backward.push(await focusName(page));
    }
    check(`${at}: Shift+Tab leaves to Share`, backward.at(-1) === "Share", backward.join(" → "));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);

    // Escape from inside returns focus to Share.
    if (await isOpen(page)) await share.click();
    await share.focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(400);
    await page.keyboard.press(tab);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);
    check(`${at}: Escape closes and returns focus`, !(await isOpen(page)) && (await focusName(page)) === "Share");

    // axe with the popover open.
    await share.click();
    await page.getByRole("dialog").waitFor();
    await page.waitForTimeout(500);
    await page.addScriptTag({ content: axeSource });
    const axe = await page.evaluate(async () => {
      const result = await window.axe.run(document.querySelector("#storybook-root").parentElement ?? document, {
        runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
      });
      return result.violations.map((v) => ({
        id: v.id,
        targets: v.nodes.map((n) => n.target.join(" ")),
        guardsOnly: v.nodes.every((n) => n.html.includes("data-base-ui-focus-guard")),
      }));
    });
    const other = axe.filter((v) => !(v.id === "aria-command-name" && v.guardsOnly));
    const guards = axe.find((v) => v.id === "aria-command-name" && v.guardsOnly);
    check(`${at}: axe — no findings besides Base UI's focus guards`, other.length === 0, JSON.stringify(other));
    console.log(`     ${at}: Base UI focus guards flagged (aria-command-name): ${guards ? guards.targets.length : 0}`);
    await page.close();
  }
  await browser.close();
}

if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed`);
  process.exit(1);
}
