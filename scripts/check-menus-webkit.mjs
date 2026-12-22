// Real-browser check, Chromium and WebKit: a list or menu opened with a mouse press takes Escape and the arrows.
// Safari doesn't focus a button on a press, so this is the path story tests (Chromium only) can't cover.
// Usage: start Storybook, then `node scripts/check-menus-webkit.mjs http://localhost:6006`.
import { chromium, webkit } from "playwright";

const base = process.argv[2] ?? "http://localhost:6006";
const story = (id) => `${base}/iframe.html?id=${id}&viewMode=story`;
const failures = [];
const check = (label, ok, detail) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures.push(label);
};

const prefix = "internal-interactions-menu-opened-by-a-press--";
/** [story, overlay name or null, trigger role, trigger name, how the open list shows] */
const cases = [
  ["select-in-dialog", "Edit order", "combobox", "Size", "listbox"],
  ["select-in-sheet", "Filters", "combobox", "Size", "listbox"],
  ["select-on-page", null, "combobox", "Size", "listbox"],
  ["more-menu-in-dialog", "Post", "button", "Post actions", "menu"],
];

for (const [engine, type] of [["chromium", chromium], ["webkit", webkit]]) {
  const browser = await type.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  for (const [id, overlay, role, name, list] of cases) {
    const at = `${engine} ${id}`;
    await page.goto(story(prefix + id), { waitUntil: "networkidle" });
    const trigger = page.getByRole(role, { name, exact: true });
    await trigger.waitFor();
    await page.waitForTimeout(400);
    await trigger.click();
    await page.waitForTimeout(250);
    const opened = (await page.getByRole(list).count()) > 0;
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);
    const listClosed = (await page.getByRole(list).count()) === 0;
    const overlayKept = overlay == null || (await page.getByRole("dialog", { name: overlay }).count()) > 0;
    const focusOnTrigger = await trigger.evaluate((node) => node === document.activeElement);
    check(`${at}: a mouse press opens the list`, opened);
    check(`${at}: Escape closes the list`, listClosed);
    check(`${at}: Escape leaves the ${overlay == null ? "page" : "overlay"} as it was`, overlayKept);
    check(`${at}: focus is back on the trigger`, focusOnTrigger);
  }

  // Popover: a mouse press opens it, Escape closes it and focus returns to its trigger.
  await page.goto(story("components-popover--between-controls"), { waitUntil: "networkidle" });
  const share = page.getByRole("button", { name: "Share" });
  await share.waitFor();
  await share.click();
  await page.waitForTimeout(400);
  const popoverOpen = (await page.getByRole("dialog").count()) > 0;
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  check(`${engine} popover: a mouse press opens it`, popoverOpen);
  check(`${engine} popover: Escape closes it`, (await page.getByRole("dialog").count()) === 0);

  // Combobox: the field takes focus on a press in every engine; ↓ opens, Escape closes.
  await page.goto(story("components-combobox--city-search"), { waitUntil: "networkidle" });
  const field = page.getByRole("combobox").first();
  await field.waitFor();
  await field.click();
  await page.keyboard.press("ArrowDown");
  await page.waitForTimeout(250);
  const comboOpen = (await page.getByRole("listbox").count()) > 0;
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  check(`${engine} combobox: a press, ↓ opens`, comboOpen);
  check(`${engine} combobox: Escape closes`, (await page.getByRole("listbox").count()) === 0);
  await browser.close();
}

if (failures.length > 0) {
  console.error(`\n${failures.length} failed`);
  process.exit(1);
}
