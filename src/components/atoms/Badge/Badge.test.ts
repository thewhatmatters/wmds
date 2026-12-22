/** @vitest-environment happy-dom */
import { createElement, type SVGProps } from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Badge } from "./Badge";

function CalendarIcon(props: SVGProps<SVGSVGElement>) {
  return createElement("svg", { viewBox: "0 0 24 24", "data-icon": "calendar", ...props });
}

describe("Badge status pill", () => {
  let root: Root | undefined;
  let container: HTMLDivElement | undefined;

  afterEach(() => {
    act(() => {
      root?.unmount();
    });
    container?.remove();
    root = undefined;
    container = undefined;
    vi.restoreAllMocks();
  });

  function render(node: ReturnType<typeof createElement>) {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root?.render(node);
    });
    return container;
  }

  it("paints an active pill with a pulsing brand dot", () => {
    const view = render(createElement(Badge, { status: "active", dot: true, children: "Active" }));
    const pill = view.querySelector("[data-pattern='status']");
    expect(pill?.getAttribute("data-status")).toBe("active");
    expect(pill?.className).toContain("bg-brand-tint");
    expect(pill?.className).toContain("text-brand-outline");
    expect(pill?.className).toContain("rounded-[var(--radius-control)]");
    expect(pill?.className).toContain("tabular-nums");
    expect(pill?.className).toContain("h-7");
    expect(pill?.textContent).toBe("Active");

    const dot = pill?.querySelector("[data-pulsing]");
    expect(dot?.className).toContain("bg-brand-outline");
    expect(dot?.className).toContain("size-2");
    expect(dot?.className).toContain("animate-status-dot-pulse");
    expect(dot?.getAttribute("aria-hidden")).toBe("true");
  });

  it("uses a leading icon for cadence and does not pulse idle", () => {
    const view = render(
      createElement(Badge, {
        status: "idle",
        icon: createElement(CalendarIcon),
        children: "Every 2 days",
      }),
    );
    const pill = view.querySelector("[data-pattern='status']");
    expect(pill?.getAttribute("data-status")).toBe("idle");
    expect(pill?.className).toContain("bg-secondary");
    expect(pill?.querySelector("[data-icon='calendar']")).not.toBeNull();
    expect(pill?.querySelector("[data-pulsing]")).toBeNull();
    expect(pill?.textContent).toContain("Every 2 days");
  });

  it("keeps success, failed, and warning dots still", () => {
    const view = render(
      createElement(
        "div",
        null,
        createElement(Badge, { status: "success", dot: true, children: "Succeeded" }),
        createElement(Badge, { status: "failed", dot: true, children: "Failed" }),
        createElement(Badge, { status: "warning", dot: true, children: "Needs a look" }),
      ),
    );
    const pills = [...view.querySelectorAll("[data-pattern='status']")];
    expect(pills.map((pill) => pill.getAttribute("data-status"))).toEqual(["success", "failed", "warning"]);
    expect(view.querySelector("[data-pulsing]")).toBeNull();
    expect(pills[1]?.querySelector("span")?.className).toContain("bg-error");
    expect(view.textContent).toContain("Failed");
  });

  it("leaves a plain label badge on the 20px shell", () => {
    const view = render(createElement(Badge, { variant: "success", children: "Active" }));
    const pill = view.querySelector("[data-pattern='label']");
    expect(pill?.getAttribute("data-status")).toBeNull();
    expect(pill?.className).toContain("h-5");
    expect(pill?.className).not.toContain("h-7");
    expect(pill?.querySelector("[data-pulsing]")).toBeNull();
  });

  it("warns when dot is used without a status", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(createElement(Badge, { dot: true, children: "Active" }));
    expect(warn).toHaveBeenCalled();
    expect(container?.querySelector("[data-pattern='status']")).toBeNull();
    expect(container?.querySelector(".size-2")).toBeNull();
  });
});

describe("Badge icon only", () => {
  let root: Root | undefined;
  let container: HTMLDivElement | undefined;

  afterEach(() => {
    act(() => {
      root?.unmount();
    });
    container?.remove();
    root = undefined;
    container = undefined;
    vi.restoreAllMocks();
  });

  function render(node: ReturnType<typeof createElement>) {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root?.render(node);
    });
    return container;
  }

  it("keeps the default 22px solid circle, decorative, with the 12px glyph", () => {
    const view = render(createElement(Badge, { variant: "success", iconOnly: true, icon: createElement(CalendarIcon) }));
    const chip = view.querySelector<HTMLElement>("[data-pattern='icon-only']")!;
    expect(chip.className).toContain("size-[1.375rem]");
    expect(chip.className).toContain("bg-success");
    expect(chip.getAttribute("aria-hidden")).toBe("true");
    expect(chip.getAttribute("role")).toBeNull();
    expect(chip.querySelector("span")?.className).toContain("size-3 ");
  });

  it("draws md as a 24px circle with a 14px glyph and honours surface emphasis", () => {
    const view = render(
      createElement(Badge, {
        iconOnly: true,
        size: "md",
        emphasis: "surface",
        icon: createElement(CalendarIcon),
        label: "Reel",
      }),
    );
    const chip = view.querySelector<HTMLElement>("[data-pattern='icon-only']")!;
    expect(chip.className).toContain("size-6");
    expect(chip.className).toContain("bg-surface");
    expect(chip.className).toContain("text-fg");
    expect(chip.className).not.toContain("border");
    expect(chip.className).not.toContain("shadow-raised");
    expect(chip.getAttribute("data-emphasis")).toBe("surface");
    expect(chip.querySelector("span")?.className).toContain("size-3.5");
  });

  it("is a named image with label, the glyph hidden, and no tab stop", () => {
    const view = render(
      createElement(Badge, { iconOnly: true, size: "md", emphasis: "surface", icon: createElement(CalendarIcon), label: "Reel" }),
    );
    const chip = view.querySelector<HTMLElement>("[data-pattern='icon-only']")!;
    expect(chip.getAttribute("role")).toBe("img");
    expect(chip.getAttribute("aria-label")).toBe("Reel");
    expect(chip.getAttribute("aria-hidden")).toBeNull();
    expect(chip.querySelector("span")?.getAttribute("aria-hidden")).toBe("true");
    expect(chip.hasAttribute("tabindex")).toBe(false);
  });

  it("forwards its ref and DOM props on every pattern", () => {
    const refs: (HTMLSpanElement | null)[] = [];
    const onPointerEnter = vi.fn();
    render(
      createElement(
        "div",
        null,
        createElement(Badge, { ref: (node: HTMLSpanElement | null) => void refs.push(node), title: "label", onPointerEnter, children: "Label" }),
        createElement(Badge, { ref: (node: HTMLSpanElement | null) => void refs.push(node), title: "count", count: 3 }),
        createElement(Badge, {
          ref: (node: HTMLSpanElement | null) => void refs.push(node),
          title: "icon",
          iconOnly: true,
          icon: createElement(CalendarIcon),
          label: "Reel",
        }),
      ),
    );
    expect(refs.filter(Boolean).map((node) => node?.getAttribute("title"))).toEqual(["label", "count", "icon"]);
  });

  it("wraps a named chip in a tooltip trigger that adds no tab stop and no description", () => {
    const view = render(
      createElement(Badge, {
        iconOnly: true,
        size: "md",
        emphasis: "surface",
        icon: createElement(CalendarIcon),
        label: "Carousel",
        tooltip: true,
      }),
    );
    const chip = view.querySelector<HTMLElement>("[data-pattern='icon-only']")!;
    expect(chip.tagName).toBe("SPAN");
    expect(chip.hasAttribute("data-base-ui-tooltip-trigger")).toBe(true);
    expect(chip.hasAttribute("tabindex")).toBe(false);
    expect(chip.hasAttribute("aria-describedby")).toBe(false);
    expect(chip.getAttribute("role")).toBe("img");
    expect(chip.getAttribute("aria-label")).toBe("Carousel");
  });

  it("warns when tooltip has no label to show", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(createElement(Badge, { iconOnly: true, icon: createElement(CalendarIcon), tooltip: true }));
    expect(warn).toHaveBeenCalled();
    expect(container?.querySelector("[data-base-ui-tooltip-trigger]")).toBeNull();
  });
});

describe("Badge textSize", () => {
  let root: Root | undefined;
  let container: HTMLDivElement | undefined;

  afterEach(() => {
    act(() => {
      root?.unmount();
    });
    container?.remove();
    root = undefined;
    container = undefined;
  });

  function render(node: ReturnType<typeof createElement>) {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root?.render(node);
    });
    return container;
  }

  it("leaves md at its 14px step by default", () => {
    const view = render(createElement(Badge, { size: "md", emphasis: "surface", children: "#2" }));
    const badge = view.querySelector<HTMLElement>("[data-pattern='label']")!;
    expect(badge.className).toContain("h-6");
    expect(badge.className).toContain("text-sm");
    expect(badge.className).not.toContain("--font-size-sm");
    expect(badge.hasAttribute("data-text-size")).toBe(false);
  });

  it("sets 12px sans in the 24px md pill with textSize sm, for every emphasis", () => {
    for (const emphasis of ["solid", "muted", "outline", "surface"] as const) {
      const view = render(createElement(Badge, { size: "md", emphasis, textSize: "sm", children: "#2" }));
      const badge = view.querySelector<HTMLElement>("[data-pattern='label']")!;
      expect(badge.className).toContain("h-6");
      expect(badge.className).toContain("!text-[length:var(--font-size-sm)]");
      expect(badge.className).toContain("font-sans");
      expect(badge.className).not.toContain("font-mono");
      expect(badge.getAttribute("data-text-size")).toBe("sm");
      act(() => root?.unmount());
      container?.remove();
      root = undefined;
    }
  });
});
