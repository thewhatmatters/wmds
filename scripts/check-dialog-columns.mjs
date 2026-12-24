// Dialog.Body `media` in Chromium and WebKit: where each part sits at the drawn sizes, what scrolls, the order of the Tab
// stops, and that turning a phone, resizing or large text changes the layout only: a video plays on, a scrolled strip
// inside the media, the slide of a carousel, the focus and the place in the text stay. Then that no size makes the layout go back and forth.
// Usage: start Storybook, then `node scripts/check-dialog-columns.mjs http://localhost:6006`. Under a minute.
import { chromium, webkit } from "playwright";

const base = process.argv[2] ?? "http://localhost:6006";
const failures = [];
const near = (a, b) => Math.abs(a - b) <= 1;

async function open(browser, width, height, { text = 100, args = "", touch = false } = {}) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch });
  await page.goto(`${base}/iframe.html?id=internal-interactions-dialog-columns--specimen&viewMode=story&args=${args}`);
  await page.locator("[data-dialog-text]").waitFor();
  await page.evaluate(() => {
    const at = (selector) => {
      const box = document.querySelector(selector)?.getBoundingClientRect();
      return box && { left: box.left, top: box.top, right: box.right, bottom: box.bottom, width: box.width, height: box.height };
    };
    window.read = () => {
      const panel = document.querySelector("[data-dialog-size]");
      return {
        columns: panel.dataset.columns ?? "one",
        mode: panel.querySelector("[data-dialog-scroll]").dataset.dialogScroll,
        panel: at("[data-dialog-size]"),
        header: at("[data-dialog-header]"),
        title: at("[data-dialog-header] h2"),
        media: at("[data-dialog-media] > *"),
        text: at("[data-dialog-text]"),
        words: at("[data-dialog-text] p"),
        footer: at("[data-dialog-footer]"),
        ruled: panel.querySelector("[data-ruled]") != null,
      };
    };
    window.frames2 = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 30))));
  });
  await page.evaluate((size) => void (document.documentElement.style.fontSize = `${size}%`), text);
  await page.waitForTimeout(450);
  return page;
}

const read = (page) => page.evaluate(() => window.read());
const resize = async (page, width, height) => {
  await page.setViewportSize({ width, height });
  await page.evaluate(() => window.frames2());
};

async function check(name, engine) {
  const browser = await engine.launch(name === "chromium" ? { ignoreDefaultArgs: ["--hide-scrollbars"] } : {});
  const expect = (ok, what) => {
    if (!ok) failures.push(`${name}: ${what}`);
  };

  const places = async () => {
    const sizes = [
      [1440, 900, 100, "half", "body"],
      [640, 560, 100, "half", "body"],
      [640, 559, 100, "side", "body"],
      [844, 390, 100, "side", "body"],
      [667, 375, 100, "side", "body"],
      [639, 900, 100, "one", "body"],
      [390, 844, 100, "one", "body"],
      [320, 568, 100, "one", "body"],
      [844, 390, 200, "one", "panel"],
      [1024, 900, 200, "one", "body"],
      [1440, 900, 200, "half", "body"],
      [844, 240, 100, "one", "panel"],
      [1440, 1300, 100, "half", "none"],
      // A title that gives the close a strip of its own.
      [320, 1100, 200, "one", "body", "title:Geschwindigkeitsbegrenzung"],
    ];
    await Promise.all(
      sizes.map(async ([width, height, text, columns, mode, args = ""]) => {
        const page = await open(browser, width, height, { text, args });
        const at = await read(page);
        const label = `${width}x${height} at ${text}%`;
        const rem = (16 * text) / 100;
        expect(at.columns === columns && at.mode === mode, `${label}: ${at.columns} / ${at.mode}, not ${columns} / ${mode}`);
        expect(at.title.top >= at.header.top - 0.5 && at.title.bottom <= at.header.bottom + 0.5, `${label}: the title is cut by the header`);
        if (columns === "one") {
          expect(at.media.bottom <= at.text.top && at.text.top - at.media.bottom <= 1.25 * rem + 1, `${label}: the text is not right under the media`);
          expect(near(at.words.left, at.media.left), `${label}: media and text start at different places`);
        } else {
          expect(near(at.words.left - at.media.right, 1.5 * rem), `${label}: ${at.words.left - at.media.right}px between the columns`);
          expect(at.words.width >= 16 * rem - 16, `${label}: the text is ${at.words.width}px wide`);
          expect(near(at.media.top, at.words.top), `${label}: media and text start at different heights`);
          expect(!at.ruled, `${label}: a line over the footer`);
        }
        if (columns === "side") {
          expect(near(at.panel.width, width) && near(at.panel.height, height), `${label}: the window is not filled`);
          expect(near(at.header.height, 56), `${label}: the header is ${at.header.height}px`);
          expect(near(at.media.width, (width - 32) * 0.4) && near(at.media.bottom, height - 16), `${label}: media ${at.media.width} wide, ends at ${at.media.bottom}`);
          expect(at.footer.left >= at.media.right - 1 && near(at.text.bottom, at.footer.top), `${label}: the footer is not under the text`);
        }
        if (columns === "half") {
          expect(near(at.media.bottom, at.text.bottom) && at.footer.top > at.media.bottom, `${label}: the columns do not end level over the footer`);
          expect(near(at.footer.width, at.panel.width), `${label}: the footer is not full width`);
          const tall = Math.min(height * 0.85, height - 2 * rem, 60 * rem);
          expect(near(at.panel.height, tall), `${label}: the dialog is ${at.panel.height}px high, not ${tall}`);
        }
        await page.close();
      }),
    );
  };

  const stops = async () => {
    // WebKit's own Tab skips buttons unless the system says otherwise; Alt+Tab reaches them.
    const key = name === "webkit" ? "Alt+Tab" : "Tab";
    await Promise.all(
      [
        [1440, 900, "Close, Pause, Caption, Previous, Next, Close"],
        [844, 390, "Close, Pause, Caption, Previous, Next, Close"],
        [390, 844, "Close, body, Pause, Previous, Next, Close"],
      ].map(async ([width, height, order]) => {
        const page = await open(browser, width, height);
        const seen = [];
        for (let index = 0; index < 6; index += 1) {
          await page.keyboard.press(key);
          seen.push(await page.evaluate(() => {
            const active = document.activeElement;
            return active.hasAttribute("data-dialog-body") ? "body" : (active.getAttribute("aria-label") ?? active.textContent);
          }));
        }
        expect(seen.join(", ") === order, `${width}x${height}: Tab goes ${seen.join(", ")}`);
        await page.close();
      }),
    );
  };

  const turning = async () => {
    const page = await open(browser, 390, 844);
    await page.evaluate(() => {
      window.nodes = ["[data-dialog-text]", "[data-dialog-footer]", "video", "[data-test-strip]", "[data-dialog-media] button"].map((selector) => document.querySelector(selector));
      const strip = document.querySelector("[data-test-strip]");
      strip.scrollLeft = 300;
      window.pauses = 0;
      document.querySelector("video").addEventListener("pause", () => (window.pauses += 1));
      document.querySelector("[data-dialog-media] button").focus();
    });
    await page.waitForFunction(() => document.querySelector("video").currentTime > 0.1, null, { timeout: 5000 }).catch(() => expect(false, "the test clip does not play"));
    const seen = [];
    for (const [width, height, text] of [[844, 390, 100], [390, 844, 100], [1440, 900, 100], [844, 390, 200], [667, 375, 100]]) {
      await page.evaluate((size) => void (document.documentElement.style.fontSize = `${size}%`), text);
      await resize(page, width, height);
      const state = await page.evaluate(async () => {
        const video = document.querySelector("video");
        const before = video.currentTime;
        await new Promise((resolve) => setTimeout(resolve, 250));
        return {
          columns: window.read().columns,
          same: window.nodes.every((node) => node.isConnected),
          plays: !video.paused && video.currentTime > before && window.pauses === 0,
          strip: document.querySelector("[data-test-strip]").scrollLeft,
          focus: document.activeElement.textContent,
        };
      });
      seen.push(state.columns);
      const label = `turned to ${width}x${height} at ${text}%`;
      expect(state.same, `${label}: a part was made anew`);
      expect(state.plays, `${label}: the video stopped`);
      expect(state.strip === 300, `${label}: the strip in the media is at ${state.strip}`);
      expect(state.focus === "Pause", `${label}: focus is on ${state.focus}`);
    }
    expect(seen.join() === "side,one,half,one,side", `turning gave ${seen.join()}`);
    await page.close();
  };

  /** The place in the text and the focus on what scrolls. */
  const reading = async (text) => {
    const page = await open(browser, 844, 390, { args: `text:${text}` });
    await page.evaluate(() => {
      const text = document.querySelector("[data-dialog-text]");
      text.focus();
      text.scrollTop = text.scrollHeight / 2;
    });
    await page.evaluate(() => window.frames2());
    const share = () => page.evaluate(() => {
      const text = document.querySelector("[data-dialog-text]");
      const body = document.querySelector("[data-dialog-body]");
      const inColumns = window.read().columns !== "one";
      const box = text.getBoundingClientRect();
      return { stray: inColumns && window.read().ruled, read: inColumns ? text.scrollTop / text.scrollHeight : (body.getBoundingClientRect().top - box.top) / box.height, focus: document.activeElement === (inColumns ? text : body) };
    });
    for (const [width, height] of [[390, 844], [844, 390], [390, 844]]) {
      await resize(page, width, height);
      await page.waitForTimeout(100);
      const { read: at, focus, stray } = await share();
      expect(!stray, `a line stayed after turning to ${width}x${height}`);
      // Upright, the window shows the end of the shorter text: it can't scroll as far, and turning back is where it was.
      if (text === "longest" || width === 844) expect(Math.abs(at - 0.5) < 0.03, `the ${text} text was read to 0.50 and is at ${at.toFixed(2)} at ${width}x${height}`);
      expect(focus, `focus is not on what scrolls at ${width}x${height}`);
    }
    await page.close();
  };

  /** Each window stands still; the layout must too. */
  const rest = async (text) => {
    const page = await open(browser, 1440, 900, { text });
    let sizes = 0;
    for (const width of [639, 640, 641, 700, 844, 1100, 1320]) {
      for (const height of [240, 262, 300, 375, 559, 560, 700]) {
        await resize(page, width, height);
        const changes = await page.evaluate(async () => {
          const key = () => JSON.stringify([window.read().columns, window.read().mode]);
          let last = key();
          let count = 0;
          for (let frame = 0; frame < 6; frame += 1) {
            await new Promise((resolve) => requestAnimationFrame(resolve));
            if (key() !== last) count += 1;
            last = key();
          }
          return count;
        });
        sizes += 1;
        expect(changes === 0, `${width}x${height} at ${text}%: ${changes} changes while it stands still`);
      }
    }
    await page.close();
    return sizes;
  };

  /** `container`: the dialog in each kit theme. And the open sign: a 24px circle, a 44px target, a hover, a press, a ring. */
  const themes = async () => {
    await Promise.all(
      ["light", "dark", "paper", "studio", "report", "pitchkit"].map(async (theme) => {
        const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
        await page.goto(`${base}/iframe.html?id=internal-interactions-dialog-columns--drawn&viewMode=story&args=theme:${theme}`);
        const sign = page.getByRole("button", { name: /^Open post 1/ });
        await sign.waitFor();
        const at = await sign.evaluate((button) => {
          const box = button.getBoundingClientRect();
          const picture = button.closest("li").getBoundingClientRect();
          const middle = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
          const hits = (dx, dy) => document.elementFromPoint(middle.x + dx, middle.y + dy)?.closest("button") === button;
          return {
            size: [box.width, box.height, button.querySelector("svg").getBoundingClientRect().width].join(),
            corner: [box.left - picture.left, picture.bottom - box.bottom].join(),
            target: [hits(-21, 0), hits(21, 0), hits(0, -21), hits(0, 21), hits(24, 0), hits(0, -24)].join(),
            surface: getComputedStyle(button).backgroundColor,
          };
        });
        expect(at.size === "24,24,14", `${theme}: the open sign is ${at.size}`);
        expect(at.corner === "10,10", `${theme}: the open sign is ${at.corner} from the corner`);
        expect(at.target === "true,true,true,true,false,false", `${theme}: the open sign's target: ${at.target}`);
        const look = () => sign.evaluate((button) => `${getComputedStyle(button).backgroundImage} ${getComputedStyle(button).boxShadow}`);
        const rest = await look();
        await sign.hover();
        const hover = await look();
        await page.mouse.down();
        const pressed = await look();
        await page.mouse.up();
        expect(new Set([rest, hover, pressed]).size === 3, `${theme}: rest, hover and press look the same`);
        const panel = page.locator("[data-dialog-size]");
        await panel.waitFor();
        const color = await panel.evaluate((element) => getComputedStyle(element).backgroundColor);
        expect(color === at.surface, `${theme}: the dialog is ${color}, the kit's surface ${at.surface}`);
        await page.keyboard.press("Escape");
        await panel.waitFor({ state: "detached" });
        // By keyboard: Safari does not focus a button on a mouse press, so there is nothing to give back there.
        await page.mouse.move(0, 0);
        await sign.focus();
        await page.keyboard.press("Enter");
        await panel.waitFor();
        await page.keyboard.press("Escape");
        await panel.waitFor({ state: "detached" });
        const ring = await look();
        expect(await sign.evaluate((button) => document.activeElement === button) && ring !== rest, `${theme}: after Escape the open sign has no focus ring`);
        await page.close();
      }),
    );
  };

  /** A carousel as the media keeps its slide: opened on 2 and 3, the window made narrower and wider, the phone turned; with and without reduced motion. */
  const slides = async () => {
    const at = (page) => page.evaluate(() => {
      const row = document.querySelector("[data-carousel-viewport]").getBoundingClientRect();
      const across = [...document.querySelectorAll("[data-slide]")].findIndex((item) => Math.abs(item.getBoundingClientRect().left - row.left) <= 1);
      return `${across + 1}, ${document.querySelector("[data-carousel-count]").textContent}`;
    });
    // One step is a size, or a list of sizes gone through fast: a phone turned back and forth, a window that is dragged.
    const phone = [390, 844];
    const side = [844, 390];
    const drag = (from, to) => Array.from({ length: 24 }, (_, index) => [Math.round(from + ((to - from) * (index + 1)) / 24), 900]);
    const runs = [
      [[1440, 900], [1000, 900], [700, 900], [1440, 900], drag(1440, 500), drag(500, 1440)],
      [phone, side, phone, side, phone, [667, 375], phone, [side, phone, side, phone, side]],
      [side, phone],
    ];
    // Reduced motion has its own cause of trouble: a rule such as Storybook's gives every element a 0.01ms transition,
    // so a size that is a transition lands after its box.
    for (const reducedMotion of ["reduce", "no-preference"]) {
      await Promise.all(
        [1, 2].flatMap((start) =>
          runs.map(async ([first, ...steps]) => {
            const page = await browser.newPage({ viewport: { width: first[0], height: first[1] }, reducedMotion });
            await page.goto(`${base}/iframe.html?id=internal-interactions-dialog-columns--slides&viewMode=story&args=start:${start}`);
            await page.locator("[data-carousel-count]").waitFor();
            const label = (step) => (typeof step[0] === "number" ? step.join("x") : `fast to ${step.at(-1).join("x")}`);
            for (const [index, step] of [first, ...steps].entries()) {
              if (index > 0) {
                for (const [width, height] of typeof step[0] === "number" ? [step] : step) {
                  await page.setViewportSize({ width, height });
                  if (typeof step[0] !== "number") await page.waitForTimeout(16);
                }
              }
              await page.waitForTimeout(600);
              const shown = await at(page);
              expect(shown.startsWith(`${start + 1}, ${start + 1} of 3`), `carousel on slide ${start + 1}, motion ${reducedMotion}, ${[first, ...steps].slice(0, index + 1).map(label).join(" to ")}: shows ${shown}`);
            }
            await page.close();
          }),
        ),
      );
    }
  };

  /** The footer's link ends on the content's edge, on one line, and its box stays in the window. */
  const footer = async () => {
    await Promise.all(
      [[1440, 900], [844, 390], [390, 844], [320, 568]].map(async ([width, height]) => {
        const page = await browser.newPage({ viewport: { width, height } });
        await page.goto(`${base}/iframe.html?id=internal-interactions-dialog-columns--drawn&viewMode=story&args=theme:pitchkit`);
        await page.getByRole("button", { name: /^Open post 1/ }).click();
        await page.waitForTimeout(700);
        const at = await page.evaluate(() => {
          const foot = document.querySelector("[data-dialog-footer]");
          const texts = document.createTreeWalker(foot.querySelector("a"), NodeFilter.SHOW_TEXT);
          let words = null;
          for (let node = texts.nextNode(); node != null; node = texts.nextNode()) if (node.data.includes("View on Instagram")) words = node;
          const range = document.createRange();
          range.selectNodeContents(words);
          const lines = [...range.getClientRects()].filter((rect) => rect.width > 2);
          const edge = foot.getBoundingClientRect().right - parseFloat(getComputedStyle(foot).paddingRight);
          return { short: edge - Math.max(...lines.map((rect) => rect.right)), lines: lines.length, over: foot.scrollWidth - foot.clientWidth };
        });
        expect(Math.abs(at.short) <= 0.5 && at.lines === 1 && at.over === 0, `footer link at ${width}x${height}: ${JSON.stringify(at)}`);
        await page.close();
      }),
    );
  };

  /** At large text a caption's longest word (a web address) breaks: nothing in the pattern's dialog scrolls sideways. */
  const words = async () => {
    await Promise.all(
      [[1440, 900], [844, 390], [390, 844], [320, 568]].map(async ([width, height]) => {
        const page = await browser.newPage({ viewport: { width, height } });
        await page.goto(`${base}/iframe.html?id=internal-interactions-dialog-columns--drawn&viewMode=story&args=theme:pitchkit`);
        await page.evaluate(() => void (document.documentElement.style.fontSize = "200%"));
        await page.getByRole("button", { name: /^Open post 1/ }).click();
        await page.waitForTimeout(700);
        const over = await page.evaluate(() => {
          const panel = document.querySelector("[data-dialog-size]");
          const scrollers = [panel, ...panel.querySelectorAll("*")].filter((node) => /auto|scroll/.test(getComputedStyle(node).overflowX));
          return Math.max(...scrollers.map((node) => node.scrollWidth - node.clientWidth));
        });
        expect(over <= 0, `caption at ${width}x${height}, 200%: scrolls ${over}px sideways`);
        await page.close();
      }),
    );
  };

  // In three lots: all of these pages at once can take longer to load than a page may.
  await Promise.all([themes(), footer(), words()]);
  await slides();
  await Promise.all([places(), stops(), turning(), reading("long"), reading("longest")]);
  const swept = await Promise.all([100, 125, 171].map(rest));
  await browser.close();
  console.log(`${name}: themes, footer, words, slides, places, stops, turning, reading, ${swept.reduce((sum, count) => sum + count, 0)} sizes at rest`);
}

await Promise.all([check("chromium", chromium), check("webkit", webkit)]);
if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("Dialog columns: pass");
