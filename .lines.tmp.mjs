import { chromium, webkit } from "playwright";
for (const [n, e] of [["chromium", chromium], ["webkit", webkit]]) {
  const b = await e.launch();
  for (const story of ["loading-row-aligned", "loading-two-lines-on-a-tile", "loading-two-lines-below-lg"]) for (const serif of [false, true]) for (const w of [1440, 1024, 390, 320]) {
    const p = await b.newPage({ viewport: { width: w, height: 1400 } });
    await p.goto(`http://localhost:6119/iframe.html?id=internal-interactions-stat-divided--${story}&viewMode=story`); await p.waitForTimeout(1300);
    const r = await p.evaluate(async (serif) => {
      if (serif) { document.body.style.setProperty("--font-display", "var(--font-serif)"); document.body.style.setProperty("--font-display-weight", "400"); await new Promise(r => setTimeout(r, 400)); }
      const cells = (name) => [...document.querySelector(`[aria-label='${name}'][role=group]`).querySelectorAll("[role=tab], article")].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left);
      const L = cells("Loading metrics"), D = cells("Loaded metrics");
      const tops = (c, ld) => { const o = c.getBoundingClientRect().top; return [c.querySelector("[data-stat-label-row]"), c.querySelector(".type-display-3"), c.querySelector(ld ? ".type-supporting" : "p")].map(e => e.getBoundingClientRect().top - o); };
      let cell = 0, line = 0, row = 0, ctx = 0;
      L.forEach((c, i) => { cell = Math.max(cell, Math.abs(c.getBoundingClientRect().height - D[i].getBoundingClientRect().height)); const a = tops(c, true), d = tops(D[i], false); a.forEach((t, j) => line = Math.max(line, Math.abs(t - d[j]))); });
      for (const set of [L, D]) { const m = new Map(); for (const c of set) { const r = c.getBoundingClientRect(); const k = Math.round(r.top); m.set(k, [...(m.get(k) ?? []), r.height]); } for (const h of m.values()) row = Math.max(row, Math.max(...h) - Math.min(...h)); }
      for (const c of D) { const p = c.querySelector("p"); ctx = Math.max(ctx, Math.round(p.getBoundingClientRect().height / parseFloat(getComputedStyle(p).lineHeight))); }
      const g = (x) => document.querySelector(`[aria-label='${x}'][role=group]`).getBoundingClientRect().height;
      return `row ${(g("Loading metrics") - g("Loaded metrics")).toFixed(1)} cell ${cell.toFixed(1)} lines ${line.toFixed(1)} rowEq ${row.toFixed(1)} maxCtxLines ${ctx}`;
    }, serif);
    console.log(n, story, serif ? "serif" : "sans", w, r);
    await p.close();
  }
  await b.close();
}
