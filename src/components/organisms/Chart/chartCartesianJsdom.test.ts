/** @vitest-environment jsdom */
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { ChartCartesian } from "./ChartCartesian";

const chart = () =>
  createElement(ChartCartesian, {
    "aria-label": "Followers",
    data: [10_010, 10_025, 10_040].map((followers, index) => ({ date: new Date(2026, index, 1), followers })),
    config: { followers: { label: "Followers", color: "var(--color-primary)" } },
    yDomain: "data",
    animate: "none",
  });

afterEach(() => vi.unstubAllGlobals());

it("draws in an app's jsdom tests, where text has no measured length, at the default margin", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      private readonly tell: (entries: unknown[]) => void;
      constructor(tell: (entries: unknown[]) => void) {
        this.tell = tell;
      }
      observe(target: Element) {
        this.tell([{ target, contentRect: { width: 320, height: 240, top: 0, left: 0 } }]);
      }
      unobserve() {}
      disconnect() {}
    },
  );
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  await act(async () => root.render(chart()));
  await vi.waitFor(() => expect(host.querySelector(".visx-axis-left")).not.toBeNull());
  expect([...host.querySelectorAll(".visx-axis-left text")].map((label) => label.textContent)).toEqual(["10.01K", "10.02K", "10.03K", "10.04K"]);
  expect(host.querySelector("svg > g")!.getAttribute("transform")).toBe("translate(44, 12)");
  act(() => root.unmount());
  host.remove();
});

it("draws nothing on the server that the browser would have to move: the place alone, at its height", () => {
  const html = renderToString(chart());
  expect(html).toContain("min-height:240px");
  expect(html).not.toContain("visx");
});
