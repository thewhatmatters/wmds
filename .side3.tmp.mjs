import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const D = "/Users/bojacksondaniel/.orca/bots/lead-engineer/files/wmds-stat-divided";
const uri = (f) => "data:image/png;base64," + readFileSync(f).toString("base64");
const lab = (t) => `<div style="padding:8px 0 4px;font:13px system-ui;color:#333">${t}</div>`;
const html = `<html><body style="margin:0;padding:16px;background:#f7f7f7;width:1140px">
${lab("Artboard: After Launch Insights Desktop 1440 (Wonder export), metric row, card x 150–1290, y 470–594")}
<div style="width:1140px;height:124px;overflow:hidden;position:relative;background:#fff"><img src="${uri(D + "/artboard/launch-insights-1440.png")}" style="position:absolute;left:-150px;top:-470px"></div>
${lab("WMDS: Stat.Group divided, size xl, 24px inset, serif display, success tones, info buttons, 1140px card, 1440 light Chromium")}
<div style="width:1140px"><img src="${uri(D + "/wip/row-loaded-1440.png")}" style="width:1140px;display:block"></div>
${lab("Artboard: Card Desktop Loading (Wonder export), metric row")}
<div style="width:1140px;height:123px;overflow:hidden;position:relative;background:#fff"><img src="${uri(D + "/artboard/card-desktop-loading.png")}" style="position:absolute;left:0;top:0"></div>
${lab("WMDS: the same row loading (no selected bar), 24px inset")}
<div style="width:1140px"><img src="${uri(D + "/wip/row-loading-1440.png")}" style="width:1140px;display:block"></div>
</body></html>`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1172, height: 600 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.waitForTimeout(500);
await p.screenshot({ path: `${D}/side-by-side-artboard-1440-light.png`, fullPage: true }); await b.close();
