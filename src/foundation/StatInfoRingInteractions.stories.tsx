import type { Meta, StoryObj } from "@storybook/react-vite";
import { Info } from "lucide-react";
import { expect, waitFor, within } from "storybook/test";
import { IconButton } from "../components/atoms/IconButton/IconButton";
import { Card } from "../components/molecules/Card/Card";
import { Stat } from "../components/molecules/Stat/Stat";

/**
 * **Stat.Group** `variant="divided"`: the focus ring of each info button is whole on all four sides, with a 12px
 * inset and the default one, at 320 and 390px, at normal and 200% text. And a tab's button stays on the room after its
 * label's last word each time it is placed again, with motion on and under reduced motion; and a long label, stopped at
 * two lines, keeps one layout, so its row doesn't move. Run via `npm run test:interactions`.
 */
const phone = (width: number) => ({
  name: `Phone ${width}`,
  styles: { width: `${width}px`, height: "844px" },
  type: "mobile" as const,
});

const meta = {
  title: "Internal/Interactions/Stat info button ring",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
    viewport: { options: { phone320: phone(320), phone390: phone(390) } },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** A plain tile first (its button is in its own label row) and a tab in the top-end corner. */
const names = ["typical reach", "daily reach", "followers", "engagement"];

function info(name: string) {
  return <IconButton role="ghost" size="sm" icon={<Info />} aria-label={`About ${name}`} />;
}

function Row({ name, small }: { name: string; small: boolean }) {
  return (
    <Stat.Group
      aria-label={name}
      columns={4}
      variant="divided"
      value="reach"
      onValueChange={() => undefined}
      className={small ? "[--stat-divided-inset:0.75rem]" : undefined}
    >
      <Stat size="xl" label="Typical reach" value="11.2K" context="+9% vs previous" action={info("typical reach")} />
      <Stat.Tab size="xl" tabValue="reach" label="Daily reach" value="61.4K" context="+38% vs previous" action={info("daily reach")} />
      <Stat.Tab size="xl" tabValue="followers" label="Followers" value="18,412" context="+612" action={info("followers")} />
      <Stat size="xl" label="Engagement" value="6.1%" context="−0.4 pts" action={info("engagement")} />
    </Stat.Group>
  );
}

/** The row at the card's edges (**Card.Media**) and in a band card's **Card.Inset**, each at both insets. */
function Rows() {
  return (
    <div className="flex flex-col gap-4">
      {[true, false].map((small) => (
        <div key={String(small)} className="flex flex-col gap-4">
          <Card variant="outlined" as="section" aria-label={`Media card ${small ? "12px" : "default"}`} data-ring-card={`media, ${small ? "12px" : "default"}`}>
            <Card.Media>
              <Row name={`Media ${small ? "12px" : "default"}`} small={small} />
            </Card.Media>
            <Card.Header start={<h2 className="type-label text-fg">Reach per day</h2>} />
          </Card>
          <Card variant="band" as="section" aria-label={`Band card ${small ? "12px" : "default"}`} data-ring-card={`inset, ${small ? "12px" : "default"}`}>
            <Card.Header title="Insights" />
            <Card.Inset padding="none">
              <Row name={`Inset ${small ? "12px" : "default"}`} small={small} />
            </Card.Inset>
          </Card>
        </div>
      ))}
    </div>
  );
}

/** How far the focus ring reaches outside the button's own box (negative: inside it): an outline, or shadow rings. */
function ringOutset(button: HTMLElement) {
  const { boxShadow, outlineStyle, outlineWidth, outlineOffset } = getComputedStyle(button);
  const spreads = boxShadow
    .split(/,(?![^(]*\))/)
    .filter((layer) => layer !== "none" && !layer.includes("inset"))
    .map((layer) => Number.parseFloat(layer.replace(/[a-z]+\([^)]*\)/g, "").trim().split(/\s+/)[3] ?? "0"))
    .filter((spread) => spread > 0);
  if (outlineStyle !== "none") spreads.push(Number.parseFloat(outlineOffset) + Number.parseFloat(outlineWidth));
  expect(spreads.length, "a ring is drawn").toBeGreaterThan(0);
  return Math.max(...spreads);
}

async function expectWholeRings(canvasElement: HTMLElement) {
  const cards = [...canvasElement.querySelectorAll<HTMLElement>("[data-ring-card]")];
  expect(cards).toHaveLength(4);
  // The row measures its labels: wait until the buttons stand still.
  let last = "";
  let same = 0;
  await waitFor(
    () => {
      const now = JSON.stringify([...canvasElement.querySelectorAll("button")].map((b) => b.getBoundingClientRect()));
      same = now === last ? same + 1 : 0;
      last = now;
      expect(same, "the row stands still").toBeGreaterThanOrEqual(5);
    },
    { timeout: 5000 },
  );
  const cut: string[] = [];
  for (const card of cards) {
    for (const name of names) {
      const button = within(card).getByRole("button", { name: `About ${name}` });
      // As from the keyboard (`focusVisible` isn't in TypeScript's DOM types yet).
      button.focus({ focusVisible: true } as FocusOptions);
      expect(button.matches(":focus-visible"), `${name} shows its focus`).toBe(true);
      // The end of the ring's transition.
      for (const animation of button.getAnimations()) animation.finish();
      const out = ringOutset(button);
      const box = button.getBoundingClientRect();
      // Clear of the icon too.
      const icon = button.querySelector("svg")!.getBoundingClientRect();
      expect(icon.left - (box.left - out + 2)).toBeGreaterThanOrEqual(4);
      for (let el = button.parentElement; el != null && el !== canvasElement; el = el.parentElement) {
        const style = getComputedStyle(el);
        if (style.overflowX === "visible") continue;
        const clip = el.getBoundingClientRect();
        const room = {
          left: box.left - out - clip.left - Number.parseFloat(style.borderLeftWidth),
          right: clip.right - Number.parseFloat(style.borderRightWidth) - box.right - out,
          top: box.top - out - clip.top - Number.parseFloat(style.borderTopWidth),
          bottom: clip.bottom - Number.parseFloat(style.borderBottomWidth) - box.bottom - out,
        };
        for (const [side, px] of Object.entries(room)) {
          if (px < -0.01) cut.push(`${card.dataset.ringCard}, ${name}: ${side} ${px.toFixed(2)}px`);
        }
      }
    }
  }
  expect(cut).toEqual([]);
}

/** 200% text: a 32px root, set before the row renders. */
function largeText() {
  const root = document.documentElement;
  const before = root.style.fontSize;
  root.style.fontSize = "32px";
  return () => {
    root.style.fontSize = before;
  };
}

export const Phone320: Story = {
  name: "320px, normal text: every info button's focus ring is whole",
  globals: { viewport: { value: "phone320", isRotated: false } },
  render: () => <Rows />,
  play: async ({ canvasElement }) => {
    await expectWholeRings(canvasElement);
  },
};

export const Phone320LargeText: Story = {
  name: "320px, 200% text: every info button's focus ring is whole",
  globals: { viewport: { value: "phone320", isRotated: false } },
  beforeEach: largeText,
  render: () => <Rows />,
  play: async ({ canvasElement }) => {
    await expectWholeRings(canvasElement);
  },
};

export const Phone390: Story = {
  name: "390px, normal text: every info button's focus ring is whole",
  globals: { viewport: { value: "phone390", isRotated: false } },
  render: () => <Rows />,
  play: async ({ canvasElement }) => {
    await expectWholeRings(canvasElement);
  },
};

export const Phone390LargeText: Story = {
  name: "390px, 200% text: every info button's focus ring is whole",
  globals: { viewport: { value: "phone390", isRotated: false } },
  beforeEach: largeText,
  render: () => <Rows />,
  play: async ({ canvasElement }) => {
    await expectWholeRings(canvasElement);
  },
};

/**
 * The rule an app's reduced-motion CSS has (`global.css` here): no element names a property, so each one eases all of
 * them for 0.01ms. Set by hand, so the test doesn't hang on the machine's own setting.
 */
function reducedMotionRule() {
  const rule = document.createElement("style");
  rule.textContent = "*, *::before, *::after { transition-duration: 0.01ms !important; }";
  document.head.append(rule);
  return () => rule.remove();
}

function largeTextReducedMotion() {
  const removeRule = reducedMotionRule();
  const restore = largeText();
  return () => {
    restore();
    removeRule();
  };
}

/** "Followers" fills its line in the band card, so its button goes to the next one: on the anchor after the word. */
async function expectButtonOnAnchor(canvasElement: HTMLElement) {
  const card = canvasElement.querySelector<HTMLElement>("[data-ring-card='inset, 12px']")!;
  const tab = within(card).getByRole("tab", { name: /^Followers/ });
  const icon = within(card).getByRole("button", { name: "About followers" }).querySelector("svg")!;
  const off = () => {
    const anchor = tab.querySelector("[data-stat-label-row] [aria-hidden]")!.getBoundingClientRect();
    const glyph = icon.getBoundingClientRect();
    return [anchor.left - glyph.left, anchor.top + anchor.height / 2 - (glyph.top + glyph.height / 2)].map(Math.round);
  };
  const frames = async (count: number) => {
    for (let i = 0; i < count; i += 1) await new Promise((resolve) => requestAnimationFrame(resolve));
  };
  /**
   * The text at 200%, the card at `width`, and nothing moving for five frames: the size, the row's room and the button's
   * place come one after the other, each a frame or more later, so a set number of frames can end between two of them.
   */
  const atRest = async (width?: number) => {
    const end = performance.now() + 5000;
    let last = "";
    for (let same = 0; same < 5; ) {
      expect(performance.now(), "the row comes to rest").toBeLessThan(end);
      await frames(1);
      const arrived =
        getComputedStyle(document.documentElement).fontSize === "32px" &&
        (width == null || card.getBoundingClientRect().width === width);
      const anchor = tab.querySelector("[data-stat-label-row] [aria-hidden]");
      const now = JSON.stringify([anchor, icon, tab].map((element) => element?.getBoundingClientRect()));
      same = arrived && now === last ? same + 1 : 0;
      last = now;
    }
  };
  await document.fonts.ready;
  await atRest();
  // Each new width places the button again, from where the last one put it.
  const places = [off()];
  for (const width of [220, 219, 218, 217]) {
    card.style.width = `${width}px`;
    await atRest(width);
    places.push(off());
  }
  // From the corner onto the word: on every frame the button is in the corner or after the word, never beside it.
  card.style.transition = "none";
  card.style.width = "640px";
  await waitFor(() => expect(tab.querySelector("[data-stat-label-inline]")).toBeNull());
  await atRest(640);
  card.style.width = "217px";
  for (let i = 0; i < 12; i += 1) {
    await frames(1);
    if (tab.querySelector("[data-stat-label-inline]") != null) places.push(off());
  }
  expect(places.length, "the button went back after the word").toBeGreaterThan(5);
  card.style.width = "";
  card.style.transition = "";
  for (const [x, y] of places) {
    expect(Math.abs(x!), `across, in ${JSON.stringify(places)}`).toBeLessThanOrEqual(1);
    expect(Math.abs(y!), `down, in ${JSON.stringify(places)}`).toBeLessThanOrEqual(1);
  }
}

export const PlacedAgain: Story = {
  name: "320px, 200% text: a tab's info button stays after its label's last word when it is placed again",
  globals: { viewport: { value: "phone320", isRotated: false } },
  beforeEach: largeText,
  render: () => <Rows />,
  play: async ({ canvasElement }) => {
    await expectButtonOnAnchor(canvasElement);
  },
};

export const PlacedAgainReducedMotion: Story = {
  name: "320px, 200% text, reduced motion: a tab's info button stays after its label's last word when it is placed again",
  globals: { viewport: { value: "phone320", isRotated: false } },
  beforeEach: largeTextReducedMotion,
  render: () => <Rows />,
  play: async ({ canvasElement }) => {
    await expectButtonOnAnchor(canvasElement);
  },
};

/** The label stops at two lines; there Chromium reports each word of the last line twice. */
function LongLabelRow() {
  return (
    <Card variant="outlined" as="section" aria-label="Figures with a long label">
      <Card.Media>
        <Stat.Group aria-label="Long label" columns={4} variant="divided" value="followers" onValueChange={() => undefined}>
          <Stat.Tab
            size="xl"
            tabValue="reach"
            label="Daily reach across every post and story"
            value="61.4K"
            context="+38% vs previous"
            detail="Aug 5 to Sep 3"
            action={info("daily reach")}
          />
          <Stat size="xl" label="Typical reach" value="11.2K" context="+9%" action={info("typical reach")} />
          <Stat.Tab size="xl" tabValue="followers" label="Followers" value="18,412" context="+612" action={info("followers")} />
          <Stat size="xl" label="Engagement rate" value="6.1%" context="−0.4 pts" action={info("engagement rate")} />
        </Stat.Group>
      </Card.Media>
      <Card.Header start={<h2 className="type-label text-fg">New followers per day</h2>} />
    </Card>
  );
}

/** Once settled, the label rows are the same height, in the same layout, on each of 60 frames. */
async function expectStillRows(canvasElement: HTMLElement) {
  await document.fonts.ready;
  const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  const state = () =>
    [...canvasElement.querySelectorAll<HTMLElement>("[data-stat-label-row]")]
      .map((row) => `${row.getBoundingClientRect().height}${row.hasAttribute("data-stat-label-inline") ? " inline" : ""}`)
      .join(", ");
  for (let i = 0; i < 20; i += 1) await frame();
  const states = new Set<string>();
  for (let i = 0; i < 60; i += 1) {
    await frame();
    states.add(state());
  }
  expect([...states]).toHaveLength(1);
}

export const LongLabelStill: Story = {
  name: "320px: a row with a label of more than two lines doesn't move",
  globals: { viewport: { value: "phone320", isRotated: false } },
  render: () => <LongLabelRow />,
  play: async ({ canvasElement }) => {
    await expectStillRows(canvasElement);
  },
};

export const LongLabelStillReducedMotion: Story = {
  name: "320px, reduced motion: a row with a label of more than two lines doesn't move",
  globals: { viewport: { value: "phone320", isRotated: false } },
  beforeEach: reducedMotionRule,
  render: () => <LongLabelRow />,
  play: async ({ canvasElement }) => {
    await expectStillRows(canvasElement);
  },
};
