// A Sheet, Dialog and AlertDialog whose header takes the room (320 x 568 at 200% text, 320 x 256 at 100%), in Chromium
// and WebKit with a real touch and a real keyboard: the last button in the body comes into view and is pressed, the
// close stays reachable, and changing the window or the text while the panel is open moves neither focus nor scroll.
// Usage: start Storybook, then `node scripts/check-overlay-tall-header.mjs http://localhost:6006 [picture folder]`.
import { chromium, webkit } from "playwright";

const base = process.argv[2] ?? "http://localhost:6006";
const pictures = process.argv[3];
const id = "internal-interactions-overlay-tall-header--specimen";
const failures = [];

function check(label, ok, detail = "") {
  if (!ok) failures.push(label);
  if (!ok || process.env.VERBOSE) console.log(`${ok ? "ok  " : "FAIL"} ${label}${detail ? `: ${detail}` : ""}`);
}

async function open(page, { kind, text, dir = "ltr", theme = "light" }) {
  await page.goto(`${base}/iframe.html?id=${id}&viewMode=story&args=kind:${kind}`, { waitUntil: "load" });
  await page.getByTestId("pressed").waitFor({ state: "attached" });
  await page.evaluate(
    ([size, direction, mode]) => {
      document.documentElement.style.fontSize = size;
      document.documentElement.dir = direction;
      if (mode === "dark") document.documentElement.setAttribute("data-theme", "dark");
    },
    [text, dir, theme],
  );
  await page.locator("[role=dialog], [role=alertdialog]").waitFor();
  await page.waitForTimeout(250);
}

const state = (page) =>
  page.evaluate(() => {
    const overlay = document.querySelector("[role=dialog], [role=alertdialog]");
    const scroller = overlay.querySelector("[data-sheet-scroll], [data-dialog-scroll]");
    const close = overlay.querySelector("button[aria-label^=Close]");
    const connect = [...overlay.querySelectorAll("button")].find((button) => button.textContent === "Connect");
    const onTop = (element) => {
      const box = element.getBoundingClientRect();
      const at = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      return at != null && element.contains(at);
    };
    const box = close.getBoundingClientRect();
    const title = overlay.querySelector("h2, h3, [id*=title]");
    return {
      mode: scroller.dataset.sheetScroll ?? scroller.dataset.dialogScroll,
      closeOnTop: onTop(close),
      close: [Math.round(box.left), Math.round(box.top)],
      closeInside: box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight,
      connectOnTop: onTop(connect),
      connectTop: connect.getBoundingClientRect().top,
      titleCut: title.scrollWidth > title.clientWidth + 1,
      // The strip: the close and 8px over and under it, at any text size; what scrolls starts below it.
      strip: [box.top - scroller.parentElement.getBoundingClientRect().top, box.height, scroller.getBoundingClientRect().top - box.bottom].map(Math.round).join(" "),
      // Under what scrolls, inside the panel (px): a band there would cut text above the edge.
      band: Math.round(scroller.parentElement.getBoundingClientRect().bottom - scroller.getBoundingClientRect().bottom),
      end: Math.round(scroller.parentElement.getBoundingClientRect().bottom - ([...scroller.querySelectorAll("footer button")].at(-1)?.getBoundingClientRect().bottom ?? 0)),
      // The focused element, with its ring, is not under the strip.
      focusClear:
        !scroller.contains(document.activeElement) ||
        close === document.activeElement ||
        document.activeElement.offsetHeight > scroller.clientHeight ||
        document.activeElement.getBoundingClientRect().top >= scroller.getBoundingClientRect().top + 3.5,
      sideways: scroller.scrollWidth > scroller.clientWidth + 1 && getComputedStyle(scroller).display !== "contents",
      focus: document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent?.slice(0, 20),
      pressed: document.querySelector("[data-testid=pressed]").textContent,
    };
  });

/** A finger drags the panel up. Chromium takes real touch input; Playwright's WebKit has none for drags, so it scrolls the box under the finger. */
async function dragUp(page, engine, x, y, distance) {
  if (engine === "chromium") {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.synthesizeScrollGesture", { x, y, yDistance: -distance, gestureSourceType: "touch", speed: 3000 });
    await cdp.detach();
    return;
  }
  await page.evaluate(
    ([px, py, by]) => {
      let node = document.elementFromPoint(px, py);
      while (node && !(node.scrollHeight > node.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(node).overflowY))) node = node.parentElement;
      node?.scrollBy(0, by);
    },
    [x, y, distance],
  );
}

const cases = [
  { name: "320x568 at 200%", width: 320, height: 568, text: "200%" },
  { name: "320x256 at 100%", width: 320, height: 256, text: "" },
];

const reached = async (page, engine, { name, width, height, text }) => {
  for (const kind of ["sheet", "sheet-end", "dialog", "dialog-full", "alert"]) {
    for (const dir of ["ltr", "rtl"]) {
      const label = `${engine} ${name} ${kind} ${dir}`;
      await open(page, { kind, text, dir, theme: dir === "rtl" ? "dark" : "light" });
      const start = await state(page);
      check(`${label} the panel scrolls as one (a full-screen dialog has room at 256px)`, start.mode === "panel" || (kind === "dialog-full" && height === 256), start.mode);
      check(`${label} title whole`, !start.titleCut);
      const strip = `8 ${kind.startsWith("sheet") ? 36 : 44} 8`;
      if (start.mode === "panel") check(`${label} the close in its strip`, start.strip === strip, start.strip);
      if (start.mode === "panel") check(`${label} what scrolls ends at the panel's edge`, start.band === 0, `${start.band}px`);
      check(`${label} close reachable at the start`, start.closeOnTop && start.closeInside);
      if (pictures) await page.screenshot({ path: `${pictures}/${engine}-${name.replace(/ at |%/g, "-")}${kind}-${dir}-1-top.png` });

      // By touch: drag from over the title until the button is there, then tap it.
      let now = start;
      for (let drags = 0; drags < 40 && !now.connectOnTop; drags += 1) {
        await dragUp(page, engine, width / 2, height * 0.7, 150);
        await page.waitForTimeout(20);
        now = await state(page);
      }
      check(`${label} touch: the last button comes into view`, now.connectOnTop);
      check(`${label} close reachable at the end, where it was`, now.closeOnTop && String(now.close) === String(start.close), `${start.close} → ${now.close}`);
      check(`${label} no sideways scroll`, !now.sideways);
      if (pictures) await page.screenshot({ path: `${pictures}/${engine}-${name.replace(/ at |%/g, "-")}${kind}-${dir}-2-end.png` });
      await page.getByRole("button", { name: "Connect", exact: true }).tap({ timeout: 2000 }).catch(() => undefined);
      check(`${label} touch: it is pressed`, (await state(page)).pressed === "1");

      // What holds the scroller has nothing to scroll (visually hidden text low in the body), so scrollIntoView leaves it.
      const card = await page.evaluate(() => {
        const box = document.querySelector("[data-sheet-scroll], [data-dialog-scroll]").parentElement;
        const [height, room] = [box.scrollHeight, box.clientHeight];
        const connect = [...box.querySelectorAll("button")].find((node) => node.textContent === "Connect");
        connect.scrollIntoView({ block: "center" });
        return { height, room, top: box.scrollTop };
      });
      const stays = await state(page);
      if (kind === "alert" && start.mode === "panel") {
        await page.evaluate(() => { const box = document.querySelector("[data-dialog-scroll]"); box.scrollTop = box.scrollHeight; });
        const room = (await state(page)).end;
        check(`${label} at the end, 1.5rem under the buttons`, room === (text === "200%" ? 48 : 24), `${room}px`);
      }
      check(
        `${label} only the inner box scrolls`,
        card.height === card.room && card.top === 0 && stays.closeOnTop && String(stays.close) === String(start.close),
        JSON.stringify(card),
      );

      // By keyboard: Tab to it, Enter.
      await open(page, { kind, text, dir });
      for (let tabs = 0; tabs < 8 && (await state(page)).focus !== "Connect"; tabs += 1) {
        await page.keyboard.press(engine === "webkit" ? "Alt+Tab" : "Tab");
      }
      await page.waitForTimeout(80);
      const tabbed = await state(page);
      check(`${label} keyboard: Tab brings it into view`, tabbed.focus === "Connect" && tabbed.connectOnTop, tabbed.focus);
      await page.keyboard.press("Enter");
      check(`${label} keyboard: Enter presses it`, (await state(page)).pressed === "1");
      if (start.mode === "panel") {
        const under = [];
        for (const key of ["Tab", "Shift+Tab"]) {
          for (let tabs = 0; tabs < 7; tabs += 1) {
            await page.keyboard.press(engine === "webkit" ? key.replace("Tab", "Alt+Tab") : key);
            await page.waitForTimeout(30);
            const at = await state(page);
            if (!at.focusClear) under.push(`${key} ${at.focus}`);
          }
        }
        check(`${label} keyboard: no stop is under the strip, forwards or backwards`, under.length === 0, under.join("; "));
      }
    }
  }
};

// Opened with the text already large: at the top, on the title, whatever asks for focus.
// A fixed header, the body scrolls: a notice taller than the body starts at the body's top, and keeps the focus.
const longNoticeInBody = async (page, engine, { name, text }) => {
  if (text !== "200%") return;
  // Tall enough that the header and footer take less than half: the body scrolls, not the panel.
  await page.setViewportSize({ width: 390, height: 1300 });
  await page.addInitScript(() => {
    const set = () => document.documentElement && (document.documentElement.style.fontSize = "200%");
    if (!set()) document.addEventListener("readystatechange", set, { once: true });
  });
  for (const kind of ["sheet", "dialog", "alert"]) {
    for (const when of ["now", "1", "2"]) {
      await page.goto(`${base}/iframe.html?id=${id}&viewMode=story&args=kind:${kind};title:Connect;closed:!true;longNotice:!true;appFocus:notice-${when}`, { waitUntil: "load" });
      await page.getByRole("button", { name: "Open", exact: true }).focus();
      await page.keyboard.press("Enter");
      await page.locator("[role=dialog], [role=alertdialog]").waitFor();
      await page.waitForTimeout(600);
      const at = await page.evaluate(() => {
        const scroller = document.querySelector("[data-sheet-scroll], [data-dialog-scroll]");
        const notice = document.querySelector("[data-notice]");
        const body = notice.closest("[data-sheet-body], [data-dialog-body], [data-alert-dialog-body]");
        return {
          mode: scroller.dataset.sheetScroll ?? scroller.dataset.dialogScroll,
          tall: notice.offsetHeight > body.clientHeight,
          // 4px under the header: the room a focus ring has.
          top: Math.round(notice.getBoundingClientRect().top - body.getBoundingClientRect().top),
          focused: document.activeElement === notice,
        };
      });
      check(`${engine} ${name} ${kind} fixed header, notice focused at ${when}: starts at its first line`, at.mode === "body" && at.tall && Math.abs(at.top - 4) <= 2 && at.focused, JSON.stringify(at));
    }
  }
};

const openedLarge = async (page, engine, { name, height, text }) => {
  // Before the page draws, as a visitor's own setting is.
  await page.addInitScript((size) => {
    const set = () => document.documentElement && (document.documentElement.style.fontSize = size);
    if (!set()) document.addEventListener("readystatechange", set, { once: true });
  }, text || "100%");
  for (const kind of ["sheet", "sheet-end", "dialog", "dialog-full", "alert"]) {
    if (kind === "dialog-full" && height === 256) continue;
    const plain = ["sheet", "dialog", "alert"].includes(kind);
    const moves = plain ? ["button-now", "button-1", "button-2", "notice-now", "notice-1", "notice-2"] : [];
    for (const focus of ["none", "auto", "call", ...(kind.startsWith("dialog") ? ["prop"] : []), ...moves]) {
      for (const by of moves.includes(focus) ? ["key"] : ["tap", "key"]) {
        const label = `${engine} ${name} ${kind} opened by ${by}, app focus ${focus}`;
        const tab = engine === "webkit" ? "Alt+Tab" : "Tab";
        await page.goto(`${base}/iframe.html?id=${id}&viewMode=story&args=kind:${kind};closed:!true;appFocus:${focus}`, { waitUntil: "load" });
        const opener = page.getByRole("button", { name: "Open", exact: true });
        await opener.waitFor();
        if (by === "tap") await opener.tap();
        else {
          await opener.focus();
          await page.keyboard.press("Enter");
        }
        await page.locator("[role=dialog], [role=alertdialog]").waitFor();
        await page.waitForTimeout(250);
        // A notice the app focuses (not in the tab order) keeps the focus and is in view; a control gives way to the title.
        if (focus.startsWith("notice")) {
          const read = () => page.evaluate(() => {
            const overlay = document.querySelector("[role=dialog], [role=alertdialog]");
            const notice = overlay.querySelector("[data-notice]");
            const box = notice.getBoundingClientRect();
            const seen = [box.top + 4, box.bottom - 4].every((y) => notice.contains(document.elementFromPoint(box.left + 4, y)));
            const mode = overlay.querySelector("[data-sheet-scroll], [data-dialog-scroll]");
            return { mode: mode.dataset.sheetScroll ?? mode.dataset.dialogScroll, seen, focused: document.activeElement === notice };
          });
          const early = await read();
          await page.waitForTimeout(400);
          const late = await read();
          check(`${label}: the notice keeps the focus, in view`, [early, late].every((at) => at.mode === "panel" && at.seen && at.focused), JSON.stringify([early, late]));
          // One taller than the panel starts at its first line, under the close's strip.
          if (plain && height !== 256) {
            await page.goto(`${base}/iframe.html?id=${id}&viewMode=story&args=kind:${kind};closed:!true;longNotice:!true;appFocus:${focus}`, { waitUntil: "load" });
            await opener.focus();
            await page.keyboard.press("Enter");
            await page.locator("[role=dialog], [role=alertdialog]").waitFor();
            await page.waitForTimeout(600);
            const long = await page.evaluate(() => {
              const notice = document.querySelector("[data-notice]");
              const box = notice.getBoundingClientRect();
              const scroller = document.querySelector("[data-sheet-scroll], [data-dialog-scroll]");
              return {
                tall: box.height > scroller.clientHeight,
                below: Math.round(box.top - scroller.getBoundingClientRect().top),
                seen: notice.contains(document.elementFromPoint(box.left + 4, box.top + 8)),
                focused: document.activeElement === notice,
              };
            });
            check(`${label}: a notice taller than the panel starts at its first line`, long.tall && long.below >= -1 && long.below < 8 && long.seen && long.focused, JSON.stringify(long));
          }
          continue;
        }
        const at = await page.evaluate(() => {
          const overlay = document.querySelector("[role=dialog], [role=alertdialog]");
          const scroller = overlay.querySelector("[data-sheet-scroll], [data-dialog-scroll]");
          const title = document.getElementById(overlay.getAttribute("aria-labelledby"));
          const box = title.getBoundingClientRect();
          const top = document.elementFromPoint(box.left + 4, box.top + 8);
          return {
            mode: scroller.dataset.sheetScroll ?? scroller.dataset.dialogScroll,
            top: scroller.scrollTop,
            seen: box.top >= 0 && title.contains(top),
            focused: document.activeElement === title,
            ring: getComputedStyle(title).outlineStyle !== "none",
            // The whole ring is inside what scrolls, so nothing cuts it.
            whole: [box.left - scroller.getBoundingClientRect().left, box.top - scroller.getBoundingClientRect().top, scroller.getBoundingClientRect().left + scroller.clientWidth - box.right].every((room) => room >= -0.5),
            active: document.activeElement?.textContent?.slice(0, 20),
          };
        });
        check(`${label}: at the top, title in view and focused, ${by === "key" ? "with its whole ring" : "no ring"}`, at.mode === "panel" && at.top === 0 && at.seen && at.focused && at.ring === (by === "key") && (by === "tap" || at.whole), JSON.stringify(at));
        const inside = () => page.evaluate(() => {
          const overlay = document.querySelector("[role=dialog], [role=alertdialog]");
          const stops = [...overlay.querySelectorAll("button, [tabindex='0']")];
          return { index: stops.indexOf(document.activeElement), last: stops.length - 1 };
        });
        await page.keyboard.press(tab);
        const next = await inside();
        check(`${label}: Tab goes on to the first stop`, next.index === 0, JSON.stringify(next));
        await page.keyboard.press(`Shift+${tab}`);
        const round = await inside();
        check(`${label}: Shift+Tab goes round to the last stop`, round.index === round.last, JSON.stringify(round));
        await page.keyboard.press("Escape");
        await page.waitForTimeout(80);
        // autoFocus (and a focus() at once) moves focus before an overlay with no trigger part can read where it was.
        // Safari doesn't focus a button that is tapped, so there is no opener to know there either.
        if (focus !== "auto" && focus !== "button-now" && !(engine === "webkit" && by === "tap")) check(`${label}: closed, focus is back on the opener`, await opener.evaluate((node) => node === document.activeElement));
      }
    }
  }

};

// An AlertDialog on a common phone, short and long: at the top, never on a Cancel under the edge.
const alertOnPhone = async (page, engine, { text }) => {
  if (text === "") return;
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const set = () => document.documentElement && (document.documentElement.style.fontSize = "200%");
    if (!set()) document.addEventListener("readystatechange", set, { once: true });
  });
  for (const short of [true, false]) {
    for (const by of ["tap", "key"]) {
      await page.goto(`${base}/iframe.html?id=${id}&viewMode=story&args=kind:alert;closed:!true;short:!${short}`, { waitUntil: "load" });
      const opener = page.getByRole("button", { name: "Open", exact: true });
      await opener.waitFor();
      if (by === "tap") await opener.tap();
      else {
        await opener.focus();
        await page.keyboard.press("Enter");
      }
      await page.getByRole("alertdialog").waitFor();
      await page.waitForTimeout(600);
      const at = await page.evaluate(() => {
        const overlay = document.querySelector("[role=alertdialog]");
        const scroller = overlay.querySelector("[data-dialog-scroll]");
        const title = document.getElementById(overlay.getAttribute("aria-labelledby"));
        const cancel = overlay.querySelector("[data-alert-dialog-cancel]").getBoundingClientRect();
        return {
          mode: scroller.dataset.dialogScroll,
          top: scroller.scrollTop,
          focused: document.activeElement === title,
          active: document.activeElement?.textContent?.slice(0, 20),
          ring: getComputedStyle(title).outlineStyle !== "none",
          cancelUnderEdge: Math.round(cancel.bottom - scroller.getBoundingClientRect().bottom),
        };
      });
      check(`${engine} 390x844 at 200% ${short ? "short" : "long"} alert opened by ${by}: at the top, on its title, ${by === "key" ? "ring" : "no ring"}`, at.mode === "panel" && at.top === 0 && at.focused && at.ring === (by === "key"), JSON.stringify(at));
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/alert-${engine}-${short ? "short" : "long"}-${by}.png` });
    }
  }
};

// Changing the text size and the window while it is open.
const changedOpen = async (page, engine, { text }) => {
  for (const kind of ["sheet", "dialog"]) {
    const label = `${engine} ${kind} changed while open`;
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, { kind, text: "" });
    check(`${label}: enough room, the body scrolls or nothing does`, (await state(page)).mode !== "panel");
    await page.getByRole("button", { name: "Connect", exact: true }).focus();
    await page.setViewportSize({ width: 390, height: 256 });
    await page.waitForTimeout(150);
    const low = await state(page);
    check(`${label}: a low window scrolls as one, focus kept`, low.mode === "panel" && low.focus === "Connect", `${low.mode} ${low.focus}`);
    await page.setViewportSize({ width: 320, height: 568 });
    await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
    await page.waitForTimeout(150);
    const large = await state(page);
    check(`${label}: 200% text scrolls as one, focus kept`, large.mode === "panel" && large.focus === "Connect", `${large.mode} ${large.focus}`);
    await page.evaluate(() => (document.documentElement.style.fontSize = ""));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(150);
    const back = await state(page);
    check(`${label}: room again, fixed header, focus kept`, back.mode !== "panel" && back.focus === "Connect", `${back.mode} ${back.focus}`);
  }
  // Every height near the limit settles on one layout: no switching back and forth.
  if (text !== "") {
    for (const kind of ["sheet", "dialog", "alert"]) {
      const tallest = 2400;
      await page.setViewportSize({ width: 320, height: tallest });
      await open(page, { kind, text });
      const unsettled = [];
      const seen = new Set();
      for (let low = tallest; low >= 500; low -= 10) {
        await page.setViewportSize({ width: 320, height: low });
        const modes = await page.evaluate(async () => {
          const scroller = document.querySelector("[data-sheet-scroll], [data-dialog-scroll]");
          const frame = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
          await frame();
          await frame();
          const read = [];
          for (let i = 0; i < 4; i += 1) {
            read.push(scroller.dataset.sheetScroll ?? scroller.dataset.dialogScroll);
            await frame();
          }
          return read;
        });
        seen.add(modes[0]);
        if (new Set(modes).size > 1) unsettled.push(`${low}: ${modes}`);
      }
      check(`${engine} ${kind} settles at every height`, unsettled.length === 0 && (kind === "alert" || seen.has("body")) && seen.has("panel"), `${unsettled.join("; ")} seen ${[...seen]}`);
    }
  }
};

// A list in the dialog, scrolled with a real wheel, keeps its place when the window gets low (a phone keyboard) and the
// panel starts to scroll as one, and when the room is back. WebKit treats a person's scroll apart from a set scrollTop.
const listKeepsPlace = async (page, engine, { text }) => {
  if (text !== "200%") return;
  await page.addInitScript(() => {
    const set = () => document.documentElement && (document.documentElement.style.fontSize = "200%");
    if (!set()) document.addEventListener("readystatechange", set, { once: true });
  });
  // At 720px the body has more than half: it scrolls. Lower, the panel does.
  for (const height of [440, 352]) {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto(`${base}/iframe.html?id=internal-interactions-dialog-list-scroll--specimen&viewMode=story`, { waitUntil: "load" });
    await page.getByRole("dialog", { name: "Edit profile" }).waitFor();
    await page.waitForTimeout(400);
    const field = page.getByRole("combobox", { name: "Country" });
    await field.evaluate((node) => node.scrollIntoView({ block: "start" }));
    await field.click();
    await page.getByRole("listbox").waitFor();
    await page.waitForTimeout(300);
    const read = () => page.evaluate(() => ({
      mode: document.querySelector("[data-dialog-scroll]").dataset.dialogScroll,
      top: Math.round(document.querySelector("[data-dropdown-panel]").firstElementChild.scrollTop),
      focus: document.activeElement?.getAttribute("role"),
    }));
    const box = await page.evaluate(() => {
      const list = document.querySelector("[data-dropdown-panel]").firstElementChild.getBoundingClientRect();
      return [list.left + list.width / 2, list.top + list.height / 2];
    });
    await page.mouse.move(...box);
    // The first move brings the row under the pointer whole into view. WebKit drops a wheel press that comes within a few
    // milliseconds of that: the event arrives, the list doesn't scroll.
    await page.waitForTimeout(100);
    // Press again only while the list has not scrolled at all. A list that scrolled and went back is never tried again.
    await page.evaluate(() => {
      window.listScrolled = false;
      const list = document.querySelector("[data-dropdown-panel]").firstElementChild;
      const from = list.scrollTop;
      list.addEventListener("scroll", () => (window.listScrolled ||= Math.abs(list.scrollTop - from) > 1));
    });
    let arrived = false;
    for (let press = 0; press < 5 && !arrived; press += 1) {
      await page.mouse.wheel(0, 300);
      arrived = await page.waitForFunction(() => window.listScrolled, null, { timeout: 1000 }).then(() => true, () => false);
    }
    check(`${engine} the wheel press scrolled the list (window ${height}px)`, arrived);
    await page.waitForTimeout(400);
    const start = await read();
    await page.setViewportSize({ width: 320, height });
    await page.waitForTimeout(350);
    const low = await read();
    await page.setViewportSize({ width: 320, height: 720 });
    await page.waitForTimeout(350);
    const back = await read();
    const same = [start, low, back].every((at) => Math.abs(at.top - start.top) <= 1 && at.focus === "combobox");
    check(`${engine} list scrolled by wheel, window ${height}px high and back: keeps its place`, start.top > 200 && start.mode === "body" && low.mode === "panel" && same, JSON.stringify([start, low, back]));
  }
};

// One browser at a time, its parts side by side, each in its own window.
for (const [engine, type] of [["chromium", chromium], ["webkit", webkit]]) {
  const browser = await type.launch();
  await Promise.all(
    cases.flatMap((at) =>
      [reached, openedLarge, alertOnPhone, longNoticeInBody, changedOpen, listKeepsPlace].map(async (part) => {
        const context = await browser.newContext({
          viewport: { width: at.width, height: at.height },
          hasTouch: true,
          reducedMotion: "reduce",
          isMobile: engine === "chromium",
        });
        await part(await context.newPage(), engine, at);
        await context.close();
      }),
    ),
  );
  await browser.close();
}

console.log(failures.length === 0 ? "All tall-header checks passed." : `${failures.length} failed.`);
process.exit(failures.length === 0 ? 0 : 1);
