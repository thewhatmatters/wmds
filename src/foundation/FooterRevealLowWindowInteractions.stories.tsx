import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { FooterReveal } from "../components/organisms/FooterReveal/FooterReveal";
import {
  footerRevealFieldClasses,
  footerRevealFieldLinkClasses,
  footerRevealRuledFieldClasses,
} from "../components/organisms/FooterReveal/footerRevealStyles";
import { footerRevealBrandSample, footerRevealRuledSample } from "../storybook/footerRevealSample";

/**
 * **FooterReveal** in a window lower than its footer: a phone on its side, a very short window, large text. Every link
 * can be reached by scroll and by Tab, both ways. Run via `npm run test:interactions`.
 */
const viewports = {
  side: { name: "Phone on its side", styles: { width: "844px", height: "390px" }, type: "mobile" as const },
  short: { name: "Short window", styles: { width: "320px", height: "400px" }, type: "mobile" as const },
  phone: { name: "Phone", styles: { width: "390px", height: "844px" }, type: "mobile" as const },
};

const meta = {
  title: "Internal/Interactions/FooterReveal low window",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
    viewport: { options: viewports },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function Page({ field, children }: { field: string; children: ReactNode }) {
  return (
    <FooterReveal>
      <FooterReveal.Content>
        <p className="type-body text-fg">
          <a href="#page">Page link</a>
        </p>
      </FooterReveal.Content>
      <FooterReveal.Footer className={field}>{children}</FooterReveal.Footer>
    </FooterReveal>
  );
}

const brand = (
  <Page field={footerRevealFieldClasses}>
    <FooterReveal.Brand {...footerRevealBrandSample} />
  </Page>
);
const ruled = (
  <Page field={footerRevealRuledFieldClasses}>
    <FooterReveal.Ruled {...footerRevealRuledSample} />
  </Page>
);
const own = (
  <Page field={footerRevealFieldClasses}>
    <div className="flex flex-col items-start gap-32 px-[var(--grid-margin)] py-16">
      {["One", "Two", "Three", "Four", "Five"].map((label) => (
        <a key={label} href={`#${label}`} className={footerRevealFieldLinkClasses}>
          {label}
        </a>
      ))}
    </div>
  </Page>
);

async function frames(count: number) {
  for (let i = 0; i < count; i += 1) await new Promise((done) => requestAnimationFrame(done));
}
const scrollToY = (top: number) => window.scrollTo({ top, behavior: "instant" });

/** Whole in the window with room for its ring, clear of the page, under the pointer at its middle, in a sharp footer. */
function reachable(root: HTMLElement, control: Element, ring = 0) {
  const box = control.getBoundingClientRect();
  const cover = root.querySelector("[data-footer-reveal='content']")!.getBoundingClientRect().bottom;
  const fade = root.querySelector<HTMLElement>("[data-footer-reveal='fade']")!;
  const filter = root.querySelector<HTMLElement>("[data-footer-reveal='scale']")!.style.filter;
  // At its first line: a label may wrap.
  const line = control.getClientRects()[0]!;
  const hit = document.elementFromPoint(line.left + line.width / 2, line.top + line.height / 2);
  return (
    box.top >= Math.max(0, cover) + ring - 1 &&
    box.bottom <= window.innerHeight - ring + 1 &&
    hit != null &&
    (control.contains(hit) || hit.contains(control)) &&
    Number(getComputedStyle(fade).opacity) > 0.99 &&
    Number(/blur\(([\d.]+)/.exec(filter)?.[1] ?? 0) < 0.1
  );
}

const reachEveryLink =
  ({ text = "", nav = 0 }: { text?: string; nav?: number } = {}): Story["play"] =>
  async ({ canvasElement }) => {
    const root = document.documentElement;
    root.style.fontSize = text;
    // What a pinned **SiteNav** sets, so that nothing focused ends up under it.
    if (nav > 0) root.style.scrollPaddingTop = `${nav}px`;
    try {
      const footer = canvasElement.querySelector<HTMLElement>("[data-footer-reveal='sticky']")!;
      const content = canvasElement.querySelector<HTMLElement>("[data-footer-reveal='content']")!;
      const page = canvasElement.querySelector<HTMLElement>("[href='#page']")!;
      const controls = [...footer.querySelectorAll<HTMLElement>("a, button")];
      expect(controls.length).toBeGreaterThan(1);
      await waitFor(() => expect(footer.offsetHeight).toBeGreaterThan(window.innerHeight));
      await frames(4);

      // By scroll, a tenth of the window at a time from the top of the page to its end.
      const seen = new Set<Element>();
      const end = root.scrollHeight - window.innerHeight;
      for (let y = 0; ; y = Math.min(end, y + window.innerHeight / 10)) {
        scrollToY(y);
        await frames(3);
        for (const control of controls) if (reachable(canvasElement, control)) seen.add(control);
        if (y >= end) break;
      }
      await expect(controls.filter((control) => !seen.has(control)).map((control) => control.textContent)).toEqual([]);

      // By Tab from the page, then back up.
      scrollToY(0);
      await frames(3);
      const left = window.scrollY + content.getBoundingClientRect().bottom;
      page.focus();
      const shows = async (control: HTMLElement) => {
        expect(document.activeElement).toBe(control);
        await waitFor(() => expect(reachable(canvasElement, control, 6), control.textContent ?? "").toBe(true));
        expect(window.scrollY).toBeGreaterThanOrEqual(left - 1);
        expect(control.getBoundingClientRect().top, "clear of the nav").toBeGreaterThanOrEqual(nav);
      };
      for (const control of controls) {
        const before = window.scrollY;
        await userEvent.tab();
        await shows(control);
        // From under the page: to where it has left the footer, and past that only until the control's ring shows.
        // Later ones the browser may bring in by itself, and Chromium then centres them.
        if (before < left - 1 && window.scrollY > left + 1) {
          expect(window.innerHeight - control.getBoundingClientRect().bottom).toBeLessThanOrEqual(10);
        }
      }
      for (const control of [...controls].reverse().slice(1)) {
        await userEvent.tab({ shift: true });
        await shows(control);
      }
      await userEvent.tab({ shift: true });
      expect(document.activeElement).toBe(page);

      // Straight to the last one while the page still covers it all.
      scrollToY(0);
      await frames(3);
      controls.at(-2)!.focus({ preventScroll: true });
      scrollToY(0);
      await userEvent.tab();
      await shows(controls.at(-1)!);
    } finally {
      root.style.fontSize = "";
      root.style.scrollPaddingTop = "";
    }
  };

const story = (viewport: keyof typeof viewports, page: ReactNode, text?: string): Story => ({
  globals: { viewport: { value: viewport, isRotated: false } },
  render: () => <>{page}</>,
  play: reachEveryLink({ text }),
});
const still = (page: ReactNode) => <MotionConfig reducedMotion="always">{page}</MotionConfig>;

export const BrandOnItsSide: Story = story("side", brand);
export const RuledOnItsSide: Story = story("side", ruled);
export const OwnOnItsSide: Story = story("side", own);
export const BrandShort: Story = story("short", brand);
export const RuledShort: Story = story("short", ruled);
export const BrandLargeText: Story = story("phone", brand, "200%");
export const RuledLargeText: Story = story("phone", ruled, "200%");
export const RuledOnItsSideReducedMotion: Story = story("side", still(ruled));
export const BrandShortReducedMotion: Story = story("short", still(brand));
export const RuledLargeTextReducedMotion: Story = story("phone", still(ruled), "200%");

export const RuledUnderANav: Story = { ...story("side", ruled), play: reachEveryLink({ nav: 64 }) };

/** A window high enough: the footer sticks by its bottom edge, as it always did. */
export const HighWindowUnchanged: Story = {
  globals: { viewport: { value: "phone", isRotated: false } },
  render: () => brand,
  play: async ({ canvasElement }) => {
    const footer = canvasElement.querySelector<HTMLElement>("[data-footer-reveal='sticky']")!;
    // Past the story's own padding, with the footer partly out.
    scrollToY(100);
    await frames(4);
    expect(footer.offsetHeight).toBeLessThanOrEqual(window.innerHeight);
    expect(footer.style.bottom).not.toBe("");
    expect(Math.abs(parseFloat(getComputedStyle(footer).bottom))).toBeLessThan(0.01);
    expect(Math.abs(footer.getBoundingClientRect().bottom - window.innerHeight)).toBeLessThan(1);

    // Leave the page with the footer sharp: the contrast check reads what is on screen.
    scrollToY(document.documentElement.scrollHeight);
    await waitFor(() => expect(reachable(canvasElement, footer.querySelector("button")!)).toBe(true));
  },
};
