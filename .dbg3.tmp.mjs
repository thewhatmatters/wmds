import { chromium } from "playwright";
const b = await chromium.launch();
for (const serif of [false, true]) {
const p = await b.newPage({ viewport: { width: 320, height: 1400 } });
await p.goto(`http://localhost:6119/iframe.html?id=internal-interactions-stat-divided--wide-inset-loading&viewMode=story`); await p.waitForTimeout(1500);
console.log(serif, await p.evaluate(async (serif) => {
  if (serif) { document.body.style.setProperty("--font-display", "var(--font-serif)"); document.body.style.setProperty("--font-display-weight", "400"); await new Promise(r => setTimeout(r, 400)); }
  const g = document.querySelector(`[aria-label='Loaded metrics'][role=group]`);
  return [...g.querySelectorAll("[role=tab], article")].map(c => [...c.querySelectorAll("[data-stat-label-row] > span, .type-display-3, p")].map(e => e.textContent.trim().slice(0,20) + ":" + Math.round(e.getBoundingClientRect().height)).join(" | ")).join("\n");
}, serif));
}
await b.close();
