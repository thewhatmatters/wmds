// Touch-target check in Chromium and WebKit with a coarse pointer: Popover's Close (anchored, and the
// bottom Sheet below sm), md Tab rows, InlineEdit text blocks, a standalone Stat's info button, Dialog buttons,
// Switch (sm and md) and its settings row, Button and IconButton xs and sm. Each control must answer elementFromPoint across a 44px box
// centred on it. Usage: start Storybook, then `node scripts/check-touch-targets.mjs http://localhost:6006`.
import { chromium, webkit } from "playwright";

const base = process.argv[2] ?? "http://localhost:6006";
const story = (id) => `${base}/iframe.html?id=${id}&viewMode=story`;
const failures = [];

/** Size of the box (centred on the control) where elementFromPoint still lands on it, 1px steps. */
async function hitBox(page, locator) {
  return locator.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const hits = (x, y) => {
      const at = document.elementFromPoint(x, y);
      return at != null && (at === el || el.contains(at));
    };
    let up = 0;
    while (hits(cx, cy - up - 1) && up < 40) up += 1;
    let down = 0;
    while (hits(cx, cy + down + 1) && down < 40) down += 1;
    let left = 0;
    while (hits(cx - left - 1, cy) && left < 40) left += 1;
    let right = 0;
    while (hits(cx + right + 1, cy) && right < 40) right += 1;
    return {
      box: `${Math.round(r.width)}x${Math.round(r.height)}`,
      tap: `${left + right + 1}x${up + down + 1}`,
      tapW: left + right + 1,
      tapH: up + down + 1,
      coarse: matchMedia("(pointer: coarse)").matches,
    };
  });
}

function report(label, result, minW = 44, minH = 44) {
  const ok = result.coarse && result.tapW >= minW && result.tapH >= minH;
  console.log(`${ok ? "ok  " : "FAIL"} ${label}: drawn ${result.box}, tap ${result.tap}, coarse ${result.coarse}`);
  if (!ok) failures.push(label);
}

for (const [engine, type] of [["chromium", chromium], ["webkit", webkit]]) {
  const browser = await type.launch();
  for (const width of [1440, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: true, isMobile: engine === "chromium" });
    const page = await context.newPage();
    await page.goto(story("components-popover--share-pattern"), { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Share" }).click();
    const dialog = page.getByRole("dialog", { name: "Share your kit" });
    await dialog.waitFor();
    await page.waitForTimeout(600);
    const presentation = (await dialog.getAttribute("aria-modal")) === "true" ? "sheet" : "popover";
    report(`${engine} ${width} Popover Close (${presentation})`, await hitBox(page, dialog.getByRole("button", { name: /^Close/ })));

    await page.goto(story("components-tab--end-content"), { waitUntil: "networkidle" });
    await page.getByRole("tab").first().waitFor();
    for (const name of ["Today", "Insights"]) {
      // Tabs sit side by side, so only the height grows; the width is the tab's own.
      report(`${engine} ${width} Tab "${name}" (md)`, await hitBox(page, page.getByRole("tab", { name })), 0, 44);
    }

    await page.goto(story("components-tab--page-pill"), { waitUntil: "networkidle" });
    await page.getByRole("tab").first().waitFor();
    for (const name of ["Insights", "Kit"]) {
      const result = await hitBox(page, page.getByRole("tab", { name }));
      report(`${engine} ${width} Tab pill "${name}" (lg)`, result, 0, 44);
      // stretch-mobile draws the tab itself 44px tall on a phone, not only its tap area.
      if (width < 768) {
        const drawn = Number(result.box.split("x")[1]);
        const ok = drawn >= 44;
        console.log(`${ok ? "ok  " : "FAIL"} ${engine} ${width} Tab pill "${name}" drawn height ${drawn}px (44 on a phone)`);
        if (!ok) failures.push(`${engine} ${width} Tab pill "${name}" drawn`);
      }
    }

    await page.goto(story("components-moremenu--account-menu"), { waitUntil: "networkidle" });
    report(`${engine} ${width} MoreMenu avatar "Account menu"`, await hitBox(page, page.getByRole("button", { name: "Account menu" })));
    await page.getByRole("button", { name: "Account menu" }).click();
    await page.getByRole("menu").waitFor();
    for (const name of ["Account", "Open kit (opens in a new tab)", "Sign out"]) {
      // Rows sit side by side vertically, so only the height has to reach 44px.
      report(`${engine} ${width} MoreMenu row "${name}"`, await hitBox(page, page.getByRole("menuitem", { name })), 0, 44);
    }
    await page.keyboard.press("Escape");

    // The account switcher: every row 44px, and a tap on the dimmed one shows its reason and leaves the menu open.
    await page.goto(story("components-moremenu--account-switcher-pattern"), { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Account menu, @demo", exact: true }).nth(2).tap();
    await page.getByRole("menu").waitFor();
    for (const row of await page.locator("[role=menu] [role^=menuitem]").all()) {
      report(`${engine} ${width} MoreMenu switcher row "${(await row.innerText()).split("\n")[0]}"`, await hitBox(page, row), 0, 44);
    }
    await page.getByRole("menuitem", { name: "Add Instagram account" }).tap({ force: true });
    await page.waitForTimeout(400);
    const reasonShown = await page.locator("[role=tooltip]").isVisible();
    const menuKept = await page.getByRole("menu").isVisible();
    console.log(`${reasonShown && menuKept ? "ok  " : "FAIL"} ${engine} ${width} MoreMenu tap on a dimmed row: reason ${reasonShown}, menu open ${menuKept}`);
    if (!reasonShown || !menuKept) failures.push(`${engine} ${width} MoreMenu dimmed row tap`);
    await page.keyboard.press("Escape");

    await page.goto(story("components-stat--standalone-info-tap-area"), { waitUntil: "networkidle" });
    for (const [name, value] of [["About followers", "18,412"], ["About typical reach", "11.2K"]]) {
      const button = page.getByRole("button", { name });
      report(`${engine} ${width} Stat standalone info "${name}"`, await hitBox(page, button));
      // The layer never covers the value under the label: every point on the figure still lands on it.
      const covered = await page.getByText(value, { exact: true }).evaluate((figure) => {
        const r = figure.getBoundingClientRect();
        let hits = 0;
        for (let x = Math.ceil(r.left); x < r.right; x += 2) {
          for (let y = Math.ceil(r.top); y < r.bottom; y += 2) {
            const at = document.elementFromPoint(x, y);
            if (at?.closest("button") != null) hits += 1;
          }
        }
        return hits;
      });
      console.log(`${covered === 0 ? "ok  " : "FAIL"} ${engine} ${width} Stat standalone "${value}" not under the info button's layer (${covered} points)`);
      if (covered !== 0) failures.push(`${engine} ${width} Stat standalone "${value}" covered`);
    }

    await page.goto(story("components-dialog--full-on-mobile"), { waitUntil: "networkidle" });
    // The story opens the dialog; Save is on from the start.
    const settings = page.getByRole("dialog", { name: "Notification settings" });
    await settings.waitFor();
    await page.waitForTimeout(600);
    for (const name of ["Close", "Cancel", "Save"]) {
      report(`${engine} ${width} Dialog "${name}"`, await hitBox(page, settings.getByRole("button", { name, exact: true })));
    }

    // Drawn at 28 and 36px: the unseen layer makes both 44px, a text button in height only.
    await page.goto(story("components-button-button--sizes"), { waitUntil: "networkidle" });
    for (const name of ["Extra small", "Small", "Medium"]) {
      report(`${engine} ${width} Button "${name}"`, await hitBox(page, page.getByRole("button", { name, exact: true })), 0, 44);
    }
    await page.goto(story("components-button-iconbutton--tap-area"), { waitUntil: "networkidle" });
    for (const name of ["Add, extra small", "Add, small"]) {
      report(`${engine} ${width} IconButton "${name}"`, await hitBox(page, page.getByRole("button", { name })));
    }
    for (const name of ["Edit, extra small", "Delete, extra small", "Edit, small", "Delete, small"]) {
      // Side by side: in height only, so neither takes the other's taps.
      report(`${engine} ${width} IconButton pair "${name}"`, await hitBox(page, page.getByRole("button", { name })), 0, 44);
    }

    await page.goto(story("components-switch--sizes"), { waitUntil: "networkidle" });
    for (const name of ["Compact switch", "Default switch"]) {
      report(`${engine} ${width} Switch "${name}"`, await hitBox(page, page.getByRole("switch", { name })));
    }

    await page.goto(story("components-switch--settings-panel-reference"), { waitUntil: "networkidle" });
    for (const name of ["Enable notifications", "Auto-save"]) {
      const toggle = page.getByRole("switch", { name });
      const row = page.locator("label", { hasText: name });
      const box = await row.boundingBox();
      // The label's outer corners: a tap there, not on the switch, toggles it.
      const before = await toggle.isChecked();
      await page.touchscreen.tap(box.x + 3, box.y + 1);
      const first = await toggle.isChecked();
      await page.touchscreen.tap(box.x + 3, box.y + box.height - 1.5);
      const second = await toggle.isChecked();
      const ok = box.height >= 44 && first === !before && second === before;
      console.log(`${ok ? "ok  " : "FAIL"} ${engine} ${width} Switch settings row "${name}": ${Math.round(box.height)}px high, taps on the label's corners toggle it`);
      if (!ok) failures.push(`${engine} ${width} Switch settings row "${name}"`);
    }

    await page.goto(story("components-inlineedit--kit-text"), { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /^Name:/ }).waitFor();
    // Each text block is its own tap target: the layer under a short line reaches 44px, the
    // paragraph is taller than that already. Blocks stack, so only the height has to reach 44px.
    for (const name of [/^Name:/, /^Intro:/, /^Reply note:/]) {
      report(`${engine} ${width} InlineEdit ${name.source}`, await hitBox(page, page.getByRole("button", { name })), 0, 44);
    }
    await context.close();
  }
  await browser.close();
}

if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed`);
  process.exit(1);
}
