"use client";

import {
  MotionConfigContext,
  motion,
  useMotionTemplate,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type MouseEventHandler,
  type ReactNode,
  type RefObject,
} from "react";
import { Button } from "../../atoms/Button/Button";
import { cn } from "../../../lib/cn";
import { footerRevealAt } from "./footerRevealAt";
import {
  footerRevealBrandClasses,
  footerRevealBrandCopyClasses,
  footerRevealBrandHeadlineClasses,
  footerRevealContentClasses,
  footerRevealFadeClasses,
  footerRevealFieldClasses,
  footerRevealFieldContentClasses,
  footerRevealFieldGuideClasses,
  footerRevealFieldGuideFrameClasses,
  footerRevealFieldLinkClasses,
  footerRevealRootClasses,
  footerRevealScaleClasses,
  footerRevealSocialLinkClasses,
  footerRevealSocialListClasses,
  footerRevealStickyClasses,
  footerRevealRuledFieldClasses,
  footerRevealWordmarkClasses,
  footerRevealWordmarkFontSize,
  footerRevealWordmarkFrameClasses,
} from "./footerRevealStyles";
import { syncFooterRevealWordmark } from "./footerRevealWordmark";
import { FooterRevealRuled } from "./FooterRevealRuled";

export { footerRevealFieldClasses, footerRevealFieldLinkClasses, footerRevealRuledFieldClasses };
export type {
  FooterRevealRuledLink,
  FooterRevealRuledProps,
} from "./FooterRevealRuled";
export { footerRevealRuledEmailHref } from "./FooterRevealRuled";

/** Layout-only — placement. Do not add overflow clipping; it breaks the sticky footer. */
export type FooterRevealLayoutClassName = string;

export interface FooterRevealProps {
  /** **FooterReveal.Content** then **FooterReveal.Footer**. */
  children?: ReactNode;
  className?: FooterRevealLayoutClassName;
}

export interface FooterRevealContentProps {
  /** Page body that covers the sticky footer until scroll. Needs an opaque background. */
  children?: ReactNode;
  className?: FooterRevealLayoutClassName;
}

export interface FooterRevealFooterProps {
  /** Footer contents — any node, including a composed marketing footer. */
  children?: ReactNode;
  /** Merged onto the fading field. Put the field color here (`footerRevealFieldClasses`). */
  className?: FooterRevealLayoutClassName;
}

interface FooterRevealContextValue {
  /** 0 covered → 1 uncovered. Stays at 1 when reduced motion is on. */
  reveal: MotionValue<number>;
  reduceMotion: boolean;
  rootRef: RefObject<HTMLDivElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
  footerRef: RefObject<HTMLElement | null>;
  /** The footer's height in px; `null` until it is measured (the server render). */
  footerHeight: number | null;
  scale: MotionValue<number>;
  filter: MotionValue<string>;
  opacityWillChange: MotionValue<string>;
  contentWillChange: MotionValue<string>;
}

const FooterRevealContext = createContext<FooterRevealContextValue | null>(null);

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function readReducedMotion(): boolean {
  return window.matchMedia(reducedMotionQuery).matches;
}

/**
 * Server and the hydration render are sharp (`true`). Motion's
 * `useReducedMotion()` stays `null` on the server, and treating that as
 * "motion allowed" paints `blur(12px)` into the SSR HTML. A Next page then
 * never reaches the sharp footer when the reader prefers reduced motion.
 */
function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, readReducedMotion, () => true);
}

function useFooterRevealContext(consumer: string): FooterRevealContextValue {
  const value = useContext(FooterRevealContext);
  if (!value) {
    throw new Error(`${consumer} must be rendered inside FooterReveal.`);
  }
  return value;
}

/**
 * Reveal progress from the enclosing **FooterReveal** (0 covered, 1 uncovered).
 * Stays at 1 when the reader prefers reduced motion.
 */
export function useFooterRevealProgress(): MotionValue<number> {
  return useFooterRevealContext("useFooterRevealProgress").reveal;
}

/**
 * Sticky under-page footer. The page cover sits at z-index 1 with the page
 * background. The footer is sticky to the bottom at z-index -1 inside an
 * isolate wrapper, and scrubs opacity, scale, and blur across one footer-height
 * of scroll. Content starts near `blur(12px)` and transparent, then sharpens.
 * Reduced motion shows the footer fully opaque at scale 1 with no blur.
 * A footer higher than the window sticks by its top edge: the cover leaves it from the top, and the rest of it
 * scrolls like any page. By the bottom edge its top would stay above the window, out of reach for everyone.
 */
function FooterRevealRoot({ children, className }: FooterRevealProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  const [revealAt, setRevealAt] = useState(0.35);
  const [footerHeight, setFooterHeight] = useState<number | null>(null);
  /**
   * OS `prefers-reduced-motion` wins. `MotionConfig reducedMotion="always"`
   * also reduces. The default config value is `"never"` (no provider); that
   * must not ignore the OS query. Unknown (SSR) is sharp — see
   * `usePrefersReducedMotion`.
   */
  const { reducedMotion: reducedMotionConfig } = useContext(MotionConfigContext);
  const reduceMotion = usePrefersReducedMotion() || reducedMotionConfig === "always";

  useLayoutEffect(() => {
    const footer = footerRef.current;
    if (!footer || typeof ResizeObserver === "undefined") return;

    const update = () => {
      setFooterHeight(footer.offsetHeight);
      setRevealAt(footerRevealAt(footer.offsetHeight, window.innerHeight || 1));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(footer);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: contentRef,
    offset: ["end end", "end start"],
  });

  const scrubbedReveal = useTransform(scrollYProgress, [0, revealAt], [0, 1]);
  const reveal = useTransform(scrubbedReveal, (value) => (reduceMotion ? 1 : value));
  const scale = useTransform(scrollYProgress, [0, revealAt], reduceMotion ? [1, 1] : [0.9, 1]);
  const blur = useTransform(scrollYProgress, [0, revealAt], reduceMotion ? [0, 0] : [12, 0]);
  const filter = useMotionTemplate`blur(${blur}px)`;
  const opacityWillChange = useTransform(scrollYProgress, (progress): string =>
    !reduceMotion && progress > 0.0001 && progress < revealAt ? "opacity" : "auto",
  );
  const contentWillChange = useTransform(scrollYProgress, (progress): string =>
    !reduceMotion && progress > 0.0001 && progress < revealAt ? "transform, filter" : "auto",
  );

  const value: FooterRevealContextValue = {
    reveal,
    reduceMotion,
    rootRef,
    contentRef,
    footerRef,
    footerHeight,
    scale,
    filter,
    opacityWillChange,
    contentWillChange,
  };

  return (
    <FooterRevealContext.Provider value={value}>
      <div
        ref={rootRef}
        className={cn(footerRevealRootClasses, className)}
        data-footer-reveal="root"
      >
        {children}
      </div>
    </FooterRevealContext.Provider>
  );
}

function FooterRevealContent({ children, className }: FooterRevealContentProps) {
  const { contentRef } = useFooterRevealContext("FooterReveal.Content");

  return (
    <div
      ref={contentRef}
      className={cn(footerRevealContentClasses, className)}
      data-footer-reveal="content"
    >
      {children}
    </div>
  );
}

function FooterRevealField({ children }: { children?: ReactNode }) {
  return (
    <div className="relative">
      <div className={footerRevealFieldGuideClasses} data-footer-reveal="guides" aria-hidden="true">
        <div className={footerRevealFieldGuideFrameClasses}>
          <div className="grid-guides-cols" />
        </div>
      </div>
      <div className={footerRevealFieldContentClasses} data-footer-reveal="field">
        {children}
      </div>
    </div>
  );
}

/** Room for the focus ring between a focused control and the edge of the page above it. */
const focusRingRoom = 8;

/**
 * How far to scroll in a window lower than the footer, so that `target` and its ring show: at least until the page has
 * left the footer, and past that the least distance, up or down. Clear of a pinned site nav too (`scroll-padding`).
 */
function lowWindowScroll(content: HTMLElement, footer: HTMLElement, target: HTMLElement): number {
  const footerBox = footer.getBoundingClientRect();
  const box = target.getBoundingClientRect();
  // The footer may still be scaled about its bottom edge; it is not once the page has left it.
  const layer = footer.querySelector<HTMLElement>("[data-footer-reveal='scale']");
  const drawn = layer != null && layer.offsetHeight > 0 ? layer.getBoundingClientRect().height / layer.offsetHeight : 1;
  const inFooter = (y: number) => footerBox.height - (footerBox.bottom - y) / drawn;
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;

  // From here on, distances from the place where the page has just left the footer.
  const left = content.getBoundingClientRect().bottom;
  const lowest = inFooter(box.top) - focusRingRoom - padding;
  const highest = inFooter(box.bottom) + focusRingRoom - window.innerHeight;
  const place = Math.max(0, Math.min(Math.max(-left, highest), lowest));
  return left + place;
}

/**
 * The sticky footer is always "in view" for the browser, so it does not scroll to a control the page still
 * covers. On keyboard focus this goes to the end of the page, where the whole footer is out and sharp.
 * In a window lower than the footer no place shows all of it: there the page goes to where it has just left the
 * footer, then only as far as the control needs (`lowWindowScroll`).
 * A press leaves the page where it is: what was pressed is already in sight.
 * So does coming back to the window: the browser gives the focus back to the element that had it, and the
 * person may have scrolled away from it to read.
 */
function useShowFocusedControl() {
  const { rootRef, contentRef, footerRef, reveal } = useFooterRevealContext("FooterReveal.Footer");
  const pressed = useRef(false);
  /** The element that had the focus when the window lost it. */
  const left = useRef<Element | null>(null);
  /** The focus event now being handled is the browser giving the focus back to that element. */
  const returned = useRef(false);
  const frame = useRef(0);

  useEffect(() => {
    // A text field matches :focus-visible after a press too, so the last input is remembered.
    const onPointer = () => {
      pressed.current = true;
      left.current = null;
    };
    const onKey = () => {
      pressed.current = false;
      left.current = null;
    };
    const onLeave = () => {
      left.current = document.activeElement;
    };
    // Every focus on the page, before the footer's own onFocus: only the first one after a return can be it.
    const onFocusIn = (event: globalThis.FocusEvent) => {
      returned.current = left.current !== null && event.target === left.current;
      left.current = null;
    };
    window.addEventListener("pointerdown", onPointer, true);
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("blur", onLeave);
    window.addEventListener("focusin", onFocusIn, true);
    return () => {
      cancelAnimationFrame(frame.current);
      window.removeEventListener("pointerdown", onPointer, true);
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("blur", onLeave);
      window.removeEventListener("focusin", onFocusIn, true);
    };
  }, []);

  return (event: FocusEvent<HTMLElement>) => {
    const target = event.target;
    if (pressed.current || returned.current || !target.matches(":focus-visible")) return;
    // A dialog opened from the footer sends its focus here too.
    if (!event.currentTarget.contains(target)) return;
    cancelAnimationFrame(frame.current);
    // After the browser's own scroll for this focus.
    frame.current = requestAnimationFrame(() => {
      const root = rootRef.current;
      const content = contentRef.current;
      const footer = footerRef.current;
      if (!root || !content || !footer || document.activeElement !== target) return;
      if (footer.offsetHeight > window.innerHeight) {
        const top = lowWindowScroll(content, footer, target);
        if (Math.abs(top) >= 1) window.scrollBy({ top, behavior: "instant" });
        return;
      }
      const covered =
        content.getBoundingClientRect().bottom > target.getBoundingClientRect().top - focusRingRoom;
      if (covered || reveal.get() < 1) root.scrollIntoView({ block: "end", behavior: "instant" });
    });
  };
}

function FooterRevealFooter({ children, className }: FooterRevealFooterProps) {
  const { footerRef, footerHeight, reveal, reduceMotion, scale, filter, opacityWillChange, contentWillChange } =
    useFooterRevealContext("FooterReveal.Footer");
  const showFocused = useShowFocusedControl();

  return (
    <footer
      ref={footerRef}
      onFocus={showFocused}
      className={footerRevealStickyClasses}
      style={footerHeight != null ? { bottom: `min(0px, calc(100dvh - ${footerHeight}px))` } : undefined}
      data-footer-reveal="sticky"
    >
      {reduceMotion ? (
        <div
          className={cn(footerRevealFadeClasses, className)}
          style={{ opacity: 1 }}
          data-footer-reveal="fade"
        >
          <div
            className={footerRevealScaleClasses}
            style={{ transform: "none", filter: "none", transformOrigin: "50% 100%" }}
            data-footer-reveal="scale"
          >
            <FooterRevealField>{children}</FooterRevealField>
          </div>
        </div>
      ) : (
        <motion.div
          className={cn(footerRevealFadeClasses, className)}
          style={{ opacity: reveal, willChange: opacityWillChange }}
          data-footer-reveal="fade"
        >
          <motion.div
            className={footerRevealScaleClasses}
            style={{
              scale,
              filter,
              transformOrigin: "50% 100%",
              willChange: contentWillChange,
            }}
            data-footer-reveal="scale"
          >
            <FooterRevealField>{children}</FooterRevealField>
          </motion.div>
        </motion.div>
      )}
    </footer>
  );
}

export interface FooterRevealSocialLink {
  label: string;
  href: string;
  /** Accessible name when the label alone is unclear, e.g. `WhatMatters on X` for the label `X`. */
  ariaLabel?: string;
}

/** Content is the app's: `headline`, `ctaLabel`, and `wordmark` are required, with no defaults. */
export interface FooterRevealBrandProps {
  /** Centered display headline, e.g. `We build WhatMatters`. */
  headline: string;
  /** Sentence-case label on the surface CTA, e.g. `Start a project`. */
  ctaLabel: string;
  /**
   * Click handler for the CTA. The control is a `<button type="button">`
   * (it opens a modal — there is no default route).
   */
  onCtaClick?: MouseEventHandler<HTMLButtonElement>;
  /**
   * Optional navigation target. When set, the CTA renders as an anchor.
   * Omit it to keep the button.
   */
  ctaHref?: string;
  /** Decorative wordmark along the bottom edge. Spans the footer width, e.g. `WHATMATTERS`. */
  wordmark: string;
  /** Underlined text row. Links open in the same tab (Links K9). Omit to render none. */
  socialLinks?: readonly FooterRevealSocialLink[];
  className?: FooterRevealLayoutClassName;
}

/**
 * Decorative wordmark. Measures the word and sets `--footer-wordmark-em` so
 * the font-size (`100cqi / em`) spans the frame. Bottom shift stays on the type.
 */
function FooterRevealWordmark({ text }: { text: string }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const node = textRef.current;
    if (!frame || !node) return;

    let lastWidth = -1;
    const fit = () => {
      const width = frame.clientWidth;
      if (width <= 0) return;
      if (
        Math.abs(width - lastWidth) < 0.5 &&
        frame.style.getPropertyValue("--footer-wordmark-em")
      ) {
        return;
      }
      lastWidth = width;
      syncFooterRevealWordmark(node, frame);
    };

    fit();

    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
            if (Math.abs(frame.clientWidth - lastWidth) < 0.5) return;
            lastWidth = -1;
            fit();
          });
    observer?.observe(frame);

    const fonts = document.fonts;
    const onFonts = () => {
      lastWidth = -1;
      fit();
    };
    fonts?.addEventListener?.("loadingdone", onFonts);
    if (fonts?.ready) void fonts.ready.then(onFonts).catch(() => {});

    return () => {
      observer?.disconnect();
      fonts?.removeEventListener?.("loadingdone", onFonts);
    };
  }, [text]);

  return (
    <div
      ref={frameRef}
      className={footerRevealWordmarkFrameClasses}
      data-footer-reveal="wordmark-frame"
    >
      <p
        ref={textRef}
        className={footerRevealWordmarkClasses}
        style={{ fontSize: footerRevealWordmarkFontSize }}
        aria-hidden="true"
        data-footer-reveal="wordmark"
      >
        {text}
      </p>
    </div>
  );
}

/**
 * Brand footer for the reveal field: centered headline, inverse CTA, underlined
 * social row, and a wordmark that spans the footer width and bleeds off the bottom edge.
 */
function FooterRevealBrand({
  headline,
  ctaLabel,
  onCtaClick,
  ctaHref,
  wordmark,
  socialLinks = [],
  className,
}: FooterRevealBrandProps) {
  return (
    <div className={cn(footerRevealBrandClasses, className)}>
      <div className={footerRevealBrandCopyClasses}>
        <h2 className={footerRevealBrandHeadlineClasses}>{headline}</h2>
        <Button
          role="inverse"
          size="lg"
          type="button"
          onClick={onCtaClick}
          render={ctaHref ? <a href={ctaHref} /> : undefined}
        >
          {ctaLabel}
        </Button>
        {socialLinks.length > 0 ? (
          <ul className={footerRevealSocialListClasses}>
            {socialLinks.map((link) => (
              <li key={link.label}>
                <a href={link.href} className={footerRevealSocialLinkClasses} aria-label={link.ariaLabel}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <FooterRevealWordmark text={wordmark} />
    </div>
  );
}

export const FooterReveal = Object.assign(FooterRevealRoot, {
  Content: FooterRevealContent,
  Footer: FooterRevealFooter,
  Brand: FooterRevealBrand,
  Ruled: FooterRevealRuled,
});
