// Real-viewport check for Tab's fit: three pill tabs in a top bar must all show, with no More, at
// 320, 390, 768, 1024 and 1440 — after a cold load and after resizing either way, including through a
// width narrow enough to fold a tab into More. Chromium and WebKit.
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

if (failures.length > 0) {
  console.error(`\nFAIL\n${failures.join("\n")}`);
  process.exit(1);
}
console.log("\ncheck-tab-resize: all three tabs, no More, at every checked width");
