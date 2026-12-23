/** @vitest-environment happy-dom */
import { createElement, type SVGProps } from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "../../atoms/Button/Button";

function ReceiptIcon(props: SVGProps<SVGSVGElement>) {
  return createElement("svg", { viewBox: "0 0 24 24", ...props });
}
import { Stat } from "./Stat";
import { statTrendBadgeVariant } from "./statStyles";

describe("Stat hero", () => {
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

  it("sets the lg figure on display-3 with tabular numbers and a visible vs line", () => {
    const view = render(
      createElement(Stat, {
        size: "lg",
        label: "Attributed revenue",
        value: "$18,420",
        context: "vs $14,850",
        trend: { value: "+24.1%", direction: "up", label: "versus prior week" },
      }),
    );

    const figure = [...view.querySelectorAll("span")].find((el) => el.textContent === "$18,420");
    expect(figure?.className).toContain("type-display-3");
    expect(figure?.className).toContain("tabular-nums");

    const context = [...view.querySelectorAll("p")].find((el) => el.textContent === "vs $14,850");
    expect(context?.className).toContain("tabular-nums");
    expect(view.querySelector("[title='versus prior week']")).not.toBeNull();
    expect(view.textContent).toContain("vs $14,850");
  });

  it("keeps sm figures off the display step", () => {
    const view = render(createElement(Stat, { label: "Followers", value: "12,480" }));
    const figure = [...view.querySelectorAll("span")].find((el) => el.textContent === "12,480");
    expect(figure?.className).not.toContain("type-display-3");
    expect(figure?.className).toContain("tabular-nums");
  });

  it("composes a brand icon tile and a label-row action", () => {
    const view = render(
      createElement(Stat, {
        size: "lg",
        label: "Attributed revenue",
        value: "$18,420",
        icon: createElement(ReceiptIcon, { strokeWidth: 2 }),
        action: createElement(Button, { role: "secondary", size: "sm", children: "View details" }),
      }),
    );

    const tile = view.querySelector("span.bg-brand-tint");
    expect(tile).not.toBeNull();
    expect(tile?.querySelector("svg")).not.toBeNull();
    expect(tile?.getAttribute("aria-hidden")).toBeNull();
    expect(tile?.querySelector("[aria-hidden='true']")).not.toBeNull();

    const button = [...view.querySelectorAll("button")].find((el) => el.textContent === "View details");
    expect(button).not.toBeNull();
    expect(view.textContent).toContain("Attributed revenue");
  });

  it("replaces the figure when the source is not connected", () => {
    const view = render(
      createElement(Stat, {
        size: "lg",
        label: "Content awaiting approval",
        value: "07",
        trend: { value: "+1", direction: "up" },
        context: "vs last week",
        unavailable: { reason: "Google Analytics is not linked" },
      }),
    );

    expect(view.textContent).toContain("Not connected");
    expect(view.textContent).toContain("Google Analytics is not linked");
    expect(view.textContent).not.toContain("07");
    expect(view.textContent).not.toContain("+1");
    expect(view.textContent).not.toContain("vs last week");
    expect(view.querySelector(".type-display-3")).toBeNull();
  });

  it("uses a custom unavailable label", () => {
    const view = render(
      createElement(Stat, {
        label: "Revenue",
        value: "$0",
        unavailable: { label: "Source offline", reason: "The ledger timed out" },
      }),
    );
    expect(view.textContent).toContain("Source offline");
    expect(view.textContent).toContain("The ledger timed out");
    expect(view.textContent).not.toContain("$0");
  });

  it("treats a flat trend as a muted badge", () => {
    expect(statTrendBadgeVariant("flat")).toBe("neutral");
    expect(statTrendBadgeVariant("neutral")).toBe("neutral");
    expect(statTrendBadgeVariant("up")).toBe("success");
    expect(statTrendBadgeVariant("down")).toBe("destructive");

    const view = render(
      createElement(Stat, {
        size: "lg",
        label: "Available to spend",
        value: "$14.00",
        trend: { value: "0.0%", direction: "flat" },
      }),
    );
    expect(view.textContent).toContain("0.0%");
    expect(view.textContent).toContain("$14.00");
  });

  it("keeps loading as a busy skeleton and hides the figure", () => {
    const view = render(
      createElement(Stat, {
        size: "lg",
        label: "Attributed revenue",
        value: "$18,420",
        context: "vs $14,850",
        loading: true,
      }),
    );

    const article = view.querySelector("article");
    expect(article?.getAttribute("aria-busy")).toBe("true");
    expect(article?.getAttribute("aria-label")).toBe("Attributed revenue");
    expect(view.textContent).not.toContain("$18,420");
    expect(view.textContent).not.toContain("vs $14,850");
    expect(view.querySelectorAll("[aria-hidden='true']").length).toBeGreaterThanOrEqual(3);
  });

  it("frames the figure as a tile by default", () => {
    const view = render(createElement(Stat, { label: "Followers", value: "12,480" }));
    const article = view.querySelector("article");
    expect(article?.getAttribute("data-variant")).toBe("tile");
    expect(article?.className).toContain("border-border");
    expect(article?.className).toContain("bg-surface");
    expect(article?.className).toContain("p-[clamp(16px,");
  });

  it("drops the frame for plain: no border, fill or padding", () => {
    const view = render(createElement(Stat, { variant: "plain", size: "lg", label: "Hardness", value: "42" }));
    const article = view.querySelector("article");
    expect(article?.getAttribute("data-variant")).toBe("plain");
    expect(article?.className).not.toContain("border");
    expect(article?.className).not.toContain("bg-surface");
    expect(article?.className).not.toMatch(/\bp[tx]?-\d/);
  });

  it("sets ruled under a hairline with room above the label", () => {
    const view = render(createElement(Stat, { variant: "ruled", label: "Sodium", value: "4.1" }));
    const article = view.querySelector("article");
    expect(article?.className).toContain("border-t");
    expect(article?.className).toContain("pt-4");
    expect(article?.className).not.toContain("bg-surface");
    expect(article?.className).not.toContain("rounded");
  });

  it("passes id, data-* and aria-* to the root, and keeps its own class and busy name", () => {
    const view = render(
      createElement(Stat, {
        label: "Followers",
        value: "12,480",
        id: "followers",
        "aria-label": "Followers this week",
        "data-reveal": "rise",
      } as Parameters<typeof Stat>[0]),
    );
    const article = view.querySelector("article");
    expect(article?.id).toBe("followers");
    expect(article?.getAttribute("data-reveal")).toBe("rise");
    expect(article?.getAttribute("aria-label")).toBe("Followers this week");
    expect(article?.className).toContain("flex");

    const busy = render(
      createElement(Stat, { label: "Followers", value: "12,480", loading: true, "aria-label": "Custom" }),
    );
    expect(busy.querySelector("article")?.getAttribute("aria-label")).toBe("Followers");
  });

  it("passes data-* to Stat.Group and keeps the group role with a label", () => {
    const view = render(
      createElement(Stat.Group, {
        "aria-label": "Insights",
        "data-reveal": "stagger",
        children: createElement(Stat, { label: "Followers", value: "12,480" }),
      } as Parameters<typeof Stat.Group>[0]),
    );
    const group = view.querySelector("[role='group']");
    expect(group?.getAttribute("aria-label")).toBe("Insights");
    expect(group?.getAttribute("data-reveal")).toBe("stagger");
    expect(group?.className).toContain("grid");
  });
});

describe("Stat.Tab", () => {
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

  it("puts tabs first in one tablist and their actions after it, outside the tabs", () => {
    const info = createElement("button", { type: "button", "aria-label": "About daily reach" }, "i");
    const view = render(
      createElement(Stat.Group, {
        "aria-label": "Insights metrics",
        value: "reach",
        onValueChange: () => {},
        children: [
        createElement(Stat, { key: "t", label: "Typical reach", value: "11.2K" }),
        createElement(Stat.Tab, {
          key: "r",
          tabValue: "reach",
          panelId: "panel",
          label: "Daily reach",
          value: "61.4K",
          context: "+38% vs previous",
          detail: "Nov 17 to Dec 16",
          action: info,
        }),
        createElement(Stat.Tab, { key: "f", tabValue: "followers", label: "Followers", value: "18,412" }),
        ],
      }),
    );
    const group = view.querySelector("[role='group']")!;
    const tablist = group.firstElementChild!;
    expect(tablist.getAttribute("role")).toBe("tablist");
    expect(tablist.getAttribute("aria-label")).toBe("Insights metrics");
    const tabs = tablist.querySelectorAll("[role='tab']");
    expect(tabs).toHaveLength(2);
    expect(tablist.querySelector("article")).toBeNull();
    expect(tablist.querySelector("button:not([role='tab'])")).toBeNull();

    const reach = tabs[0]!;
    expect(reach.getAttribute("aria-selected")).toBe("true");
    expect(reach.getAttribute("tabindex")).toBe("0");
    expect(tabs[1]!.getAttribute("tabindex")).toBe("-1");
    expect(reach.getAttribute("aria-controls")).toBe("panel");
    expect(reach.textContent).toBe("Daily reach,61.4K,+38% vs previousNov 17 to Dec 16");
    const described = reach.getAttribute("aria-describedby")!;
    expect(view.querySelector(`[id='${described}']`)?.textContent).toBe("Nov 17 to Dec 16");

    // Action after the tablist, plain tile after that.
    const action = tablist.nextElementSibling!;
    expect(action.getAttribute("data-stat-tab-action")).toBe("reach");
    expect(action.querySelector("button")?.getAttribute("aria-label")).toBe("About daily reach");
    expect(action.nextElementSibling?.tagName).toBe("ARTICLE");
  });

  it("renders a group without tabs as before", () => {
    const view = render(
      createElement(Stat.Group, { "aria-label": "Metrics", children: createElement(Stat, { label: "Reach", value: "1" }) }),
    );
    expect(view.querySelector("[role='tablist']")).toBeNull();
    expect(view.querySelector("[role='group'] > article")).not.toBeNull();
  });
});

describe("Stat action tap area", () => {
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

  it("gives a standalone Stat's action the 44px touch layer", () => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root?.render(
        createElement(Stat, {
          label: "Followers",
          value: "18,412",
          action: createElement(Button, { role: "ghost", size: "sm", "aria-label": "About followers", children: "i" }),
        }),
      );
    });
    const button = container.querySelector("button")!;
    expect(button.parentElement!.className).toContain("pointer-coarse:[&>button]:after:-inset-1");
    expect(button.parentElement!.className).toContain("[&>button]:relative");
  });
});
