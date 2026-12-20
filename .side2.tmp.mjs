import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const D = "/Users/bojacksondaniel/.orca/bots/lead-engineer/files/wmds-stat-divided";
const b = await chromium.launch();
async function shoot(id, pick, out) {
  const p = await b.newPage({ viewport: { width: 1440, height: 1400 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  await p.goto(`http://localhost:6119/iframe.html?id=${id}&viewMode=story&globals=theme:light`); await p.waitForTimeout(1500);
  const h = await p.evaluateHandle(async (pick) => {
    document.body.style.setProperty("--font-display", "var(--font-serif)"); document.body.style.setProperty("--font-display-weight", "400");
    const g = pick ? document.querySelector(`[data-card="${pick}"] [role=group]`) : document.querySelector("[role=group]");
    g.style.setProperty("--stat-divided-inset", "1.5rem");
    // Same card width as the artboard (1140px).
    const card = g.closest("[data-card], section, article, div[class*=card]") ?? g.parentElement;
    let el = g; while (el && el.getBoundingClientRect().width < 1000 && el.parentElement) el = el.parentElement;
    g.closest("[class*='rounded']")?.style.setProperty("width", "1140px");
    await new Promise(r => setTimeout(r, 600));
    return g;
  }, pick);
  await h.asElement().screenshot({ path: `${D}/wip/${out}` });
  const r = await h.asElement().boundingBox(); console.log(out, r.width, r.height);
  await p.close();
}
await shoot("components-stat--metric-tabs-in-card-wide-inset", null, "row-loaded-1440.png");
await shoot("components-stat--metric-tabs-in-card-states", "loading", "row-loading-1440.png");
await b.close();
