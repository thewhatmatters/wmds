import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Carousel, type CarouselLabels, type CarouselProps } from "./Carousel";

function render(props: Partial<Parameters<typeof Carousel>[0]> = {}) {
  return renderToString(
    createElement(
      Carousel,
      { "aria-label": "Selected work", ...props } as Parameters<typeof Carousel>[0],
      createElement(Carousel.Item, { key: "a" }, "First"),
      createElement(Carousel.Item, { key: "b" }, "Second"),
      createElement(Carousel.Item, { key: "c" }, "Third"),
    ),
  );
}

describe("Carousel on the server", () => {
  it("renders the row at its start with the scrubber at zero", () => {
    const html = render();
    expect(html).toContain('role="region"');
    expect(html).toContain('aria-label="Selected work"');
    // Not measured yet: the row is a tab stop, the scrubber is in place with nothing filled.
    expect(html).toContain('tabindex="0"');
    expect(html).toContain("data-carousel-progress");
    expect(html).not.toContain("--carousel-progress:");
    expect(html).not.toContain("--carousel-thumb:");
    expect(html).not.toContain("data-overflowing");
    // At the start nothing is clipped on the leading edge, so it is not faded there.
    expect(html).toContain("--scroll-fade-s:0px");
  });

  it("names each item by its place", () => {
    const html = render();
    expect(html).toContain('aria-label="1 of 3"');
    expect(html).toContain('aria-label="3 of 3"');
    expect(render({ labels: { item: (position, count) => `${position} sur ${count}` } })).toContain(
      'aria-label="2 sur 3"',
    );
  });

  it("writes item widths per breakpoint, each falling back to the one below", () => {
    expect(render()).toContain("--carousel-item:80;--carousel-item-sm:55;--carousel-item-md:55;--carousel-item-lg:40");
    expect(render({ itemWidth: 60 })).toContain(
      "--carousel-item:60;--carousel-item-sm:60;--carousel-item-md:60;--carousel-item-lg:60",
    );
    expect(render({ itemWidth: { base: 90, md: 45 } })).toContain(
      "--carousel-item:90;--carousel-item-sm:90;--carousel-item-md:45;--carousel-item-lg:45",
    );
  });

  it("leaves the scrubber, the snap, and the fade out when they are turned off", () => {
    const html = render({ progress: "none", snap: false, fade: false });
    expect(html).not.toContain("data-carousel-progress");
    expect(html).not.toContain("snap-mandatory");
    expect(html).not.toContain("scroll-fade-x");
  });

  it("leaves the counter out by default and renders it on request", () => {
    expect(render()).not.toContain("data-carousel-counter");
    const html = render({ counter: true });
    expect(html).toContain("data-carousel-counter");
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain(">1 of 3<");
    // Not measured yet: it is shown, and hides itself only once the row is known to fit.
    expect(html).not.toMatch(/data-carousel-counter="" data-overflowing/);
  });

  it("words the counter from labels.counter", () => {
    const html = render({ counter: true, labels: { counter: (position, count) => `${position} / ${count}` } });
    expect(html).toContain(">1 / 3<");
    expect(html).toContain('aria-label="1 of 3"');
  });

  it("does not change the markup with the new props left at their defaults", () => {
    expect(render({ counter: false })).toBe(render());
    expect(render({ activeIndex: undefined, onIndexChange: undefined })).toBe(render());
  });
});

describe("Carousel with its controls on the picture, on the server", () => {
  const overlay = (count: number, labels?: CarouselLabels) =>
    renderToString(
      createElement(
        Carousel,
        { "aria-label": "Post by Maya", controls: "overlay", labels },
        ...Array.from({ length: count }, (_, index) => createElement(Carousel.Item, { key: index }, `Slide ${index}`)),
      ),
    );

  it("shows the first slide with its count and the two arrows, and no scrubber", () => {
    const html = overlay(5);
    expect(html).toContain("Slide 0");
    expect(html).toContain(">1 of 5<");
    expect(html).toContain('aria-label="Previous slide"');
    expect(html).toContain('aria-label="Next slide"');
    expect(html).not.toContain("data-carousel-progress");
    expect(html).not.toContain("scroll-fade-x");
  });

  it("names the group once and keeps the row out of the tab order", () => {
    const html = overlay(5);
    expect(html.match(/aria-label="Post by Maya"/g)).toHaveLength(1);
    expect(html).not.toContain('role="region"');
    expect(html).toMatch(/tabindex="-1"[^>]*data-carousel-viewport|data-carousel-viewport[^>]*tabindex="-1"/);
    expect(html).not.toContain('tabindex="0"');
  });

  it("says nothing until someone moves the slides", () => {
    expect(overlay(5)).toMatch(/data-carousel-announcement[^>]*><\/|<[^>]*data-carousel-announcement[^>]*><\//);
  });

  it("has no arrows and no count with one slide", () => {
    const html = overlay(1);
    expect(html).toContain("Slide 0");
    expect(html).not.toContain("Previous slide");
    expect(html).not.toContain("Next slide");
    expect(html).not.toContain("data-carousel-count");
  });

  it("does not take the props of a row", () => {
    const name = { "aria-label": "Post by Maya", controls: "overlay" } as const;
    // @ts-expect-error overlay slides never loop
    const loop: CarouselProps = { ...name, loop: true };
    // @ts-expect-error overlay slides never play on their own
    const autoplay: CarouselProps = { ...name, autoplay: true };
    // @ts-expect-error a slide is always the full width
    const itemWidth: CarouselProps = { ...name, itemWidth: 80 };
    expect([loop, autoplay, itemWidth]).toHaveLength(3);
  });
});
