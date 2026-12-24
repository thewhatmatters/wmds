// Real-viewport check for Tab's fit: three pill tabs in a top bar must all show, with no More, at
// 320, 390, 768, 1024 and 1440 — after a cold load and after resizing either way, including through a
// width narrow enough to fold a tab into More. Chromium and WebKit.
// Then one jump to 1440 in a single step (from 320, and from 220 where a tab is folded into More), sampling the
// strip on every animation frame and every DOM change: More must never show at 1440, not even for a frame (the row
// was still pinned to the phone-era width of its tabs, or the old fit was drawn before the new one). SiteNav's
// links take the same jump. With motion on and under reduced motion, where Storybook's CSS (as some apps') gives every
// element a 0.01ms transition: nothing may be measured while it eases.
// Usage: start Storybook, then `node scripts/check-tab-resize.mjs http://localhost:6006`.
import { chromium, webkit } from "playwright";

const base = process.argv[2] ?? "http://localhost:6006";
const stories = ["components-tab--page-pill-top-bar", "components-tab--page-pill"];
const sequences = [
  [1440, 320, 1440],
  [320, 390, 768, 1024, 1440],
  [1440, 1024, 768, 390, 320],
  [1440, 220, 1440, 220, 320, 390, 768, 1024, 1440],
];
const checked = new Set([320, 390, 768, 1024, 1440]);
const failures = [];

for (const [engine, type] of [["chromium", chromium], ["webkit", webkit]]) {
  const browser = await type.launch();
  for (const id of stories) {
    for (const sequence of sequences) {
      const page = await browser.newPage({ viewport: { width: sequence[0], height: 800 } });
      await page.goto(`${base}/iframe.html?id=${id}&viewMode=story`, { waitUntil: "networkidle" });
      await page.getByRole("tab").first().waitFor();
      const steps = [];
      for (const width of sequence) {
        await page.setViewportSize({ width, height: 800 });
        await page.waitForTimeout(300);
        const tabs = await page.getByRole("tab").count();
        const more = await page.getByRole("button", { name: /^More/ }).count();
        steps.push(`${width}:${tabs}${more ? "+More" : ""}`);
        if (checked.has(width) && (tabs !== 3 || more > 0)) failures.push(`${engine} ${id} ${sequence.join("→")} at ${width}`);
      }
      console.log(`${engine} ${id.split("--")[1]} ${steps.join(" ")}`);
      await page.close();
    }
  }
  await browser.close();
}

// The strip's state on every frame and every DOM change, from just before the jump until it settles.
function watchStrip(rootSelector) {
  const log = [];
  const snap = () => {
    const root = document.querySelector(rootSelector) ?? document.body;
    const shown = (node) => node.getBoundingClientRect().width > 0 && node.closest("[aria-hidden=true]") == null;
    const items = [...root.querySelectorAll("[role=tab], nav a")].filter(shown).length;
    const more = [...root.querySelectorAll("button")].some((node) => /^More/.test(node.textContent.trim()) && shown(node));
    const state = `${innerWidth}:${items}${more ? "+More" : ""}`;
    if (log.at(-1) !== state) log.push(state);
  };
  window.__stripLog = log;
  new MutationObserver(snap).observe(document.body, { subtree: true, childList: true, attributes: true });
  const frame = () => {
    snap();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  snap();
}

const jumps = [
  { id: "components-tab--page-pill-top-bar", root: "#storybook-root", from: 320 },
  { id: "components-tab--page-pill-top-bar", root: "#storybook-root", from: 220 },
  { id: "components-tab--page-pill", root: "#storybook-root", from: 320 },
  { id: "components-tab--page-pill", root: "#storybook-root", from: 220 },
  { id: "components-sitenav--marketing-header", root: "header", from: 320 },
  { id: "components-sitenav--centered-links", root: "header", from: 320 },
];
for (const [engine, type] of [["chromium", chromium], ["webkit", webkit]]) {
  const browser = await type.launch();
  for (const { id, root, from, motion } of jumps.flatMap((jump) => ["no-preference", "reduce"].map((motion) => ({ ...jump, motion })))) {
    const page = await browser.newPage({ reducedMotion: motion, viewport: { width: from, height: 800 } });
    await page.goto(`${base}/iframe.html?id=${id}&viewMode=story`, { waitUntil: "networkidle" });
    await page.locator(root).first().waitFor();
    await page.waitForTimeout(300);
    await page.evaluate(watchStrip, root);
    await page.setViewportSize({ width: 1440, height: 800 });
    await page.waitForTimeout(600);
    const log = await page.evaluate(() => window.__stripLog);
    const after = log.filter((state) => state.startsWith("1440:"));
    console.log(`${engine} ${id.split("--")[1]} ${from}→1440 (${motion}) ${log.join(" ")}`);
    if (after.some((state) => state.endsWith("+More"))) failures.push(`${engine} ${id} ${from}→1440 (${motion}) in one step showed More: ${log.join(" ")}`);
    if (id.startsWith("components-tab") && after.at(-1) !== "1440:3") failures.push(`${engine} ${id} ${from}→1440 (${motion}) settled on ${after.at(-1)}`);
    await page.close();
  }
  await browser.close();
}

if (failures.length > 0) {
  console.error(`\nFAIL\n${failures.join("\n")}`);
  process.exit(1);
}
console.log("\ncheck-tab-resize: all three tabs, no More, at every checked width, and no More on any frame of a jump to 1440");
