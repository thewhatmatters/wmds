/** @vitest-environment jsdom */
import { createElement, act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { Stat } from "./Stat";

/**
 * A consuming app's unit tests often run in jsdom without polyfills: no `ResizeObserver`, no `matchMedia`, no
 * `CSS` global, and `Range` without `getClientRects`. A `divided` row with an info action measures its labels
 * with those; with any of them missing it keeps the default layout and never throws.
 */
describe("Stat in jsdom without polyfills", () => {
  let root: Root | undefined;
  let container: HTMLDivElement | undefined;

  // Newer jsdom ships `CSS.escape` and `matchMedia`; older jsdom, which apps pin, has neither.
  beforeEach(() => {
    vi.stubGlobal("CSS", undefined);
    vi.stubGlobal("matchMedia", undefined);
  });

  afterEach(() => {
    act(() => root?.unmount());
    vi.unstubAllGlobals();
    container?.remove();
    root = undefined;
    container = undefined;
  });

  it("has none of the measuring APIs", () => {
    expect(typeof globalThis.ResizeObserver).toBe("undefined");
    expect(typeof globalThis.CSS).toBe("undefined");
    expect(typeof window.matchMedia).toBe("undefined");
    expect(typeof (Range.prototype as Partial<Range>).getClientRects).toBe("undefined");
  });

  it("mounts Stat.Group with a Stat.Tab and an info action, and keeps the default label layout", () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
    const info = (name: string) => createElement(IconButton, { role: "ghost", size: "sm", icon: createElement("svg", { viewBox: "0 0 24 24" }), "aria-label": `About ${name}` });

    expect(() =>
      act(() =>
        root!.render(
          createElement(Stat.Group, {
            "aria-label": "Metrics",
            variant: "divided",
            value: "reach",
            onValueChange: () => {},
            children: [
            createElement(Stat.Tab, { key: "r", tabValue: "reach", panelId: "panel", id: "tab-reach", label: "Daily reach", value: "1,204", action: info("daily reach") }),
            createElement(Stat, { key: "p", label: "Posts", value: "12", action: info("posts") }),
            createElement(Stat.Tab, { key: "f", tabValue: "followers", panelId: "panel", id: "tab-followers", label: "Followers", value: "18,412", action: info("followers") }),
            ],
          }),
        ),
      ),
    ).not.toThrow();

    expect(container.querySelectorAll("[role='tab']")).toHaveLength(2);
    expect(container.querySelector("[aria-label='About daily reach']")).not.toBeNull();
    expect(container.querySelector("[aria-label='About posts']")).not.toBeNull();
    // The default layout: the label as plain text, no inline trail or anchor after its last word.
    expect(container.querySelector("[data-stat-inline-trail]")).toBeNull();
    expect(container.querySelector("[data-stat-label-row] span[aria-hidden]:empty")).toBeNull();
    for (const placed of container.querySelectorAll<HTMLElement>("[data-stat-tab-action]")) {
      expect(placed.style.translate).toBe("");
    }
  });
});
