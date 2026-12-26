import { MotionConfig } from "motion/react";
import { useState, type ReactNode } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../components/atoms/Button/Button";
import { Dialog } from "../components/organisms/Dialog/Dialog";
import { FooterReveal } from "../components/organisms/FooterReveal/FooterReveal";
import { footerRevealWordmarkFillsFrame } from "../components/organisms/FooterReveal/footerRevealWordmark";
import { footerRevealBrandSample, footerRevealRuledSample } from "../storybook/footerRevealSample";
import {
  footerRevealFieldClasses,
  footerRevealFieldLinkClasses,
  footerRevealRuledFieldClasses,
} from "../components/organisms/FooterReveal/footerRevealStyles";

/**
 * Browser interaction tests — `npm run test:interactions`.
 * Opacity is read from the fade layer: near 0 before the reveal, 1 after
 * scrolling one footer-height past the cover's bottom edge.
 */
const meta = {
  title: "Internal/Interactions/FooterReveal",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function RevealFixture() {
  return (
    <FooterReveal>
      <FooterReveal.Content>
        <p className="type-body text-fg">Page cover</p>
      </FooterReveal.Content>
      <FooterReveal.Footer className={footerRevealFieldClasses}>
        <p className="type-body px-[var(--grid-margin)] py-16">Footer</p>
      </FooterReveal.Footer>
    </FooterReveal>
  );
}

function fadeLayer(root: HTMLElement): HTMLElement {
  const fade = root.querySelector<HTMLElement>("[data-footer-reveal='fade']");
  if (!fade) throw new Error("Footer reveal fade layer is missing");
  return fade;
}

function scaleLayer(root: HTMLElement): HTMLElement {
  const scale = root.querySelector<HTMLElement>("[data-footer-reveal='scale']");
  if (!scale) throw new Error("Footer reveal scale layer is missing");
  return scale;
}

function readOpacity(root: HTMLElement): number {
  return Number(getComputedStyle(fadeLayer(root)).opacity);
}

function readScale(root: HTMLElement): number {
  const scale = scaleLayer(root);
  if (scale.style.scale) return Number(scale.style.scale);
  const transform = getComputedStyle(scale).transform;
  if (transform === "none") return 1;
  const match = /matrix\(([^,]+)/.exec(transform);
  return match ? Number(match[1]) : Number.NaN;
}

function readBlur(root: HTMLElement): number {
  const filter = scaleLayer(root).style.filter || getComputedStyle(scaleLayer(root)).filter;
  if (filter === "none" || filter === "") return 0;
  const match = /blur\(([-\d.]+)px\)/.exec(filter);
  return match ? Number(match[1]) : Number.NaN;
}

function scrollToY(top: number) {
  const scrolling = document.scrollingElement ?? document.documentElement;
  scrolling.scrollTop = top;
  window.scrollTo(0, top);
  window.dispatchEvent(new Event("scroll"));
}

function revealStart(root: HTMLElement): number {
  const content = root.querySelector<HTMLElement>("[data-footer-reveal='content']");
  if (!content) throw new Error("Footer reveal content is missing");
  return window.scrollY + content.getBoundingClientRect().bottom - window.innerHeight;
}

export const RevealOnScroll: Story = {
  name: "reveal on scroll",
  render: () => <RevealFixture />,
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      expect(readOpacity(canvasElement)).toBeLessThan(0.15);
    });
    expect(readScale(canvasElement)).toBeGreaterThan(0.85);
    expect(readScale(canvasElement)).toBeLessThan(0.95);
    expect(readBlur(canvasElement)).toBeGreaterThan(10);
    expect(readBlur(canvasElement)).toBeLessThan(12.5);

    const footer = canvasElement.querySelector<HTMLElement>("[data-footer-reveal='sticky']");
    if (!footer) throw new Error("Footer reveal sticky shell is missing");
    const footerHeight = footer.offsetHeight;
    const start = Math.max(0, revealStart(canvasElement));

    scrollToY(start + footerHeight / 2);
    await waitFor(() => {
      const opacity = readOpacity(canvasElement);
      expect(opacity).toBeGreaterThan(0.2);
      expect(opacity).toBeLessThan(0.85);
    });

    scrollToY(start + footerHeight + 32);
    await waitFor(() => {
      expect(readOpacity(canvasElement)).toBeGreaterThan(0.95);
    });
    expect(readScale(canvasElement)).toBeGreaterThan(0.98);
    expect(readBlur(canvasElement)).toBeLessThan(0.5);
    expect(fadeLayer(canvasElement).style.willChange === "auto" || fadeLayer(canvasElement).style.willChange === "").toBe(true);
  },
};

export const BrandFooter: Story = {
  name: "brand footer",
  render: () => (
    <FooterReveal>
      <FooterReveal.Content>
        <p className="type-body text-fg">Page cover</p>
      </FooterReveal.Content>
      <FooterReveal.Footer className={footerRevealFieldClasses}>
        <FooterReveal.Brand {...footerRevealBrandSample} />
      </FooterReveal.Footer>
    </FooterReveal>
  ),
  play: async ({ canvasElement }) => {
    const headline = canvasElement.querySelector("h2");
    expect(headline?.textContent).toBe("We build WhatMatters");
    const cta = [...canvasElement.querySelectorAll("button")].find(
      (node) => node.textContent === "Start a project",
    );
    expect(cta?.getAttribute("type")).toBe("button");
    expect(cta?.getAttribute("data-role")).toBe("inverse");
    expect(canvasElement.querySelector("a[href='/start']")).toBeNull();

    const wordmark = canvasElement.querySelector<HTMLElement>("[data-footer-reveal='wordmark']");
    const frame = canvasElement.querySelector<HTMLElement>("[data-footer-reveal='wordmark-frame']");
    expect(wordmark?.textContent).toBe("WHATMATTERS");
    expect(wordmark?.getAttribute("aria-hidden")).toBe("true");
    await waitFor(() => {
      if (!wordmark || !frame) throw new Error("brand wordmark missing");
      const frameWidth = frame.clientWidth;
      const textWidth = wordmark.scrollWidth;
      expect(frameWidth).toBeGreaterThan(0);
      expect(footerRevealWordmarkFillsFrame(wordmark, frame)).toBe(true);
      expect(textWidth).toBeLessThanOrEqual(frameWidth + 1);
      expect(frameWidth - textWidth).toBeLessThanOrEqual(Math.max(8, frameWidth * 0.02));
      const em = Number.parseFloat(frame.style.getPropertyValue("--footer-wordmark-em") ?? "");
      expect(em).toBeGreaterThan(1);
      const fontSize = Number.parseFloat(getComputedStyle(wordmark).fontSize);
      expect(Math.abs(fontSize * em - frameWidth)).toBeLessThanOrEqual(2);
      expect(wordmark.offsetLeft).toBeGreaterThanOrEqual(-1);
      expect(wordmark.offsetLeft + wordmark.offsetWidth).toBeLessThanOrEqual(frameWidth + 1);
    });
    expect(wordmark?.className).toContain("text-brand-soft");
    expect(wordmark?.className).toContain("translate-y-[16%]");
    expect(wordmark?.className).not.toContain("-12vw");

    // Social links open in the same tab (Links K9); a one-letter label is a 24px+ target with a full name (K6).
    for (const href of ["https://contra.com/thewhatmatters", "https://www.instagram.com/thewhatmatters", "https://www.linkedin.com/in/randymdaniel"]) {
      expect(canvasElement.querySelector(`a[href='${href}']`)?.hasAttribute("target")).toBe(false);
    }
    const x = canvasElement.querySelector<HTMLElement>("a[href='https://x.com/thewhatmatters']");
    expect(x?.textContent).toBe("X");
    expect(x?.getAttribute("aria-label")).toBe("WhatMatters on X");
    expect(x?.hasAttribute("target")).toBe(false);
    expect(x?.offsetWidth).toBeGreaterThanOrEqual(24);
    expect(x?.offsetHeight).toBeGreaterThanOrEqual(24);

    const root = canvasElement.querySelector<HTMLElement>("[data-footer-reveal='root']");
    if (!root) throw new Error("Footer reveal root is missing");
    expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth + 1);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth + 1);
  },
};

export const ReducedMotion: Story = {
  name: "reduced motion",
  render: () => (
    <MotionConfig reducedMotion="always">
      <RevealFixture />
    </MotionConfig>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      expect(readOpacity(canvasElement)).toBeGreaterThan(0.99);
    });
    expect(readScale(canvasElement)).toBeGreaterThan(0.98);
    expect(readBlur(canvasElement)).toBeLessThan(0.5);
    expect(fadeLayer(canvasElement).style.willChange === "auto" || fadeLayer(canvasElement).style.willChange === "").toBe(true);
    expect(scaleLayer(canvasElement).style.willChange === "auto" || scaleLayer(canvasElement).style.willChange === "").toBe(true);
  },
};

async function frames(count: number) {
  for (let i = 0; i < count; i += 1) await new Promise((done) => requestAnimationFrame(done));
}

function KeyboardFixture({ field, children }: { field: string; children: ReactNode }) {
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

/** How far the page still covers the control, and how sharp the footer around it is. */
function shownState(root: HTMLElement, control: Element) {
  const cover = root.querySelector("[data-footer-reveal='content']")!.getBoundingClientRect();
  const box = control.getBoundingClientRect();
  return {
    covered: Math.max(0, Math.round(cover.bottom - box.top)),
    inWindow: box.top >= 0 && box.bottom <= window.innerHeight,
    sharp: readOpacity(root) > 0.99 && readBlur(root) < 0.1,
  };
}

const shown = { covered: 0, inWindow: true, sharp: true };

/** Tab from the page through every control of the footer, and back into the page. */
async function tabThroughFooter({ canvasElement }: { canvasElement: HTMLElement }) {
  scrollToY(0);
  await frames(4);
  const pageLink = canvasElement.querySelector<HTMLElement>("[href='#page']")!;
  const footer = canvasElement.querySelector<HTMLElement>("[data-footer-reveal='sticky']")!;
  const controls = [...footer.querySelectorAll<HTMLElement>("a, button")];
  expect(controls.length).toBeGreaterThan(1);

  pageLink.focus();
  for (const control of controls) {
    await userEvent.tab();
    expect(document.activeElement).toBe(control);
    await waitFor(() => expect(shownState(canvasElement, control)).toEqual(shown));
  }

  // Straight to the last one from the top, as Shift+Tab from under the page does.
  scrollToY(0);
  controls[0]!.focus();
  await userEvent.tab();
  await waitFor(() => expect(shownState(canvasElement, controls[1]!)).toEqual(shown));

  await userEvent.tab({ shift: true });
  await userEvent.tab({ shift: true });
  expect(document.activeElement).toBe(pageLink);
}

export const KeyboardBrand: Story = {
  name: "keyboard focus — brand footer",
  render: () => (
    <KeyboardFixture field={footerRevealFieldClasses}>
      <FooterReveal.Brand {...footerRevealBrandSample} />
    </KeyboardFixture>
  ),
  play: tabThroughFooter,
};

export const KeyboardRuled: Story = {
  name: "keyboard focus — ruled footer",
  render: () => (
    <KeyboardFixture field={footerRevealRuledFieldClasses}>
      <FooterReveal.Ruled {...footerRevealRuledSample} />
    </KeyboardFixture>
  ),
  play: tabThroughFooter,
};

function OwnFooter() {
  return (
    <div className="flex flex-col items-start gap-4 px-[var(--grid-margin)] py-16">
      <a href="#one" className={footerRevealFieldLinkClasses}>
        One
      </a>
      <a href="#two" className={footerRevealFieldLinkClasses}>
        Two
      </a>
      <label className="type-label">
        Email <input type="email" className="bg-surface text-fg" />
      </label>
    </div>
  );
}

export const KeyboardOwnFooter: Story = {
  name: "keyboard focus — an app's own footer",
  render: () => (
    <KeyboardFixture field={footerRevealFieldClasses}>
      <OwnFooter />
    </KeyboardFixture>
  ),
  play: tabThroughFooter,
};

export const KeyboardReducedMotion: Story = {
  name: "keyboard focus — reduced motion",
  render: () => (
    <MotionConfig reducedMotion="always">
      <KeyboardFixture field={footerRevealFieldClasses}>
        <OwnFooter />
      </KeyboardFixture>
    </MotionConfig>
  ),
  play: tabThroughFooter,
};

export const PointerFocusStays: Story = {
  name: "a press in the footer does not scroll",
  render: () => (
    <KeyboardFixture field={footerRevealFieldClasses}>
      <OwnFooter />
    </KeyboardFixture>
  ),
  play: async ({ canvasElement }) => {
    const footer = canvasElement.querySelector<HTMLElement>("[data-footer-reveal='sticky']")!;
    const email = footer.querySelector("input")!;
    // Halfway: the field is out from under the page, the footer is not sharp yet.
    scrollToY(revealStart(canvasElement) + footer.offsetHeight / 2);
    await frames(4);
    const at = window.scrollY;
    expect(shownState(canvasElement, email)).toEqual({ ...shown, sharp: false });

    // A text field shows its focus after a press too, so :focus-visible alone does not tell the two apart.
    await userEvent.click(email);
    expect(email.matches(":focus-visible")).toBe(true);
    await frames(6);
    expect(window.scrollY).toBe(at);

    // Leave the page with the footer sharp: the contrast check reads what is on screen.
    scrollToY(document.documentElement.scrollHeight);
    await waitFor(() => expect(shownState(canvasElement, email).sharp).toBe(true));
  },
};

/** What a browser sends when someone goes to another tab or app: the element stays `document.activeElement`. */
function leaveWindow() {
  const focused = document.activeElement!;
  focused.dispatchEvent(new FocusEvent("blur"));
  focused.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
  window.dispatchEvent(new FocusEvent("blur"));
}

/** And on coming back: the window first, then the element that has the focus. */
function returnToWindow() {
  const focused = document.activeElement!;
  window.dispatchEvent(new FocusEvent("focus"));
  focused.dispatchEvent(new FocusEvent("focus"));
  focused.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
}

export const ReturnToWindowStays: Story = {
  name: "coming back to the window does not scroll",
  render: () => (
    <KeyboardFixture field={footerRevealFieldClasses}>
      <OwnFooter />
    </KeyboardFixture>
  ),
  play: async ({ canvasElement }) => {
    const one = canvasElement.querySelector<HTMLElement>("[href='#one']")!;
    canvasElement.querySelector<HTMLElement>("[href='#page']")!.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(one);
    await waitFor(() => expect(shownState(canvasElement, one)).toEqual(shown));

    // Twice: each return is a new one.
    for (let i = 0; i < 2; i += 1) {
      scrollToY(0);
      await frames(4);
      expect(shownState(canvasElement, one).covered).toBeGreaterThan(0);
      leaveWindow();
      await frames(2);
      returnToWindow();
      await frames(6);
      expect(document.activeElement).toBe(one);
      expect(window.scrollY).toBe(0);
    }

    // Tab away and back is a new focus: the link comes out again.
    await userEvent.tab({ shift: true });
    expect(document.activeElement).not.toBe(one);
    scrollToY(0);
    await frames(4);
    await userEvent.tab();
    expect(document.activeElement).toBe(one);
    await waitFor(() => expect(shownState(canvasElement, one)).toEqual(shown));
  },
};

export const ReturnToAnotherControl: Story = {
  name: "coming back to another control shows it",
  render: () => (
    <KeyboardFixture field={footerRevealFieldClasses}>
      <OwnFooter />
    </KeyboardFixture>
  ),
  play: async ({ canvasElement }) => {
    const pageLink = canvasElement.querySelector<HTMLElement>("[href='#page']")!;
    const one = canvasElement.querySelector<HTMLElement>("[href='#one']")!;
    pageLink.focus();
    await userEvent.tab();
    await waitFor(() => expect(shownState(canvasElement, one)).toEqual(shown));

    // The app moves the focus into the page while the window is away; the link is then no longer the one to skip.
    scrollToY(0);
    await frames(4);
    leaveWindow();
    pageLink.focus({ preventScroll: true });
    returnToWindow();
    await frames(6);
    expect(window.scrollY).toBe(0);
    one.focus({ preventScroll: true });
    await waitFor(() => expect(shownState(canvasElement, one)).toEqual(shown));

    // The other way round: the focus comes back to a footer link that did not have it.
    pageLink.focus();
    scrollToY(0);
    await frames(4);
    leaveWindow();
    one.focus({ preventScroll: true });
    returnToWindow();
    await waitFor(() => expect(shownState(canvasElement, one)).toEqual(shown));
  },
};

function FooterDialog() {
  const [open, setOpen] = useState(false);
  return (
    <div className="px-[var(--grid-margin)] py-16">
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Trigger>
          <Button role="inverse">Contact</Button>
        </Dialog.Trigger>
        <Dialog.Content title="Contact">
          <Dialog.Body>
            <p>Write to us.</p>
          </Dialog.Body>
        </Dialog.Content>
      </Dialog>
    </div>
  );
}

export const DialogFromFooter: Story = {
  name: "a dialog opened from the footer gives the focus back",
  render: () => (
    <KeyboardFixture field={footerRevealFieldClasses}>
      <FooterDialog />
    </KeyboardFixture>
  ),
  play: async ({ canvasElement }) => {
    const footer = canvasElement.querySelector<HTMLElement>("[data-footer-reveal='sticky']")!;
    const trigger = footer.querySelector("button")!;
    canvasElement.querySelector<HTMLElement>("[href='#page']")!.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(trigger);
    await waitFor(() => expect(shownState(canvasElement, trigger)).toEqual(shown));

    // Once as it is, once with the window left and come back to while the dialog is open.
    for (const away of [false, true]) {
      await userEvent.keyboard("{Enter}");
      await waitFor(() =>
        expect(document.querySelector("[role='dialog']")!.contains(document.activeElement)).toBe(true),
      );
      if (away) {
        leaveWindow();
        returnToWindow();
      }
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(document.querySelector("[role='dialog']")).toBeNull());
      await waitFor(() => expect(document.activeElement).toBe(trigger));
      await waitFor(() => expect(shownState(canvasElement, trigger)).toEqual(shown));
    }
  },
};
