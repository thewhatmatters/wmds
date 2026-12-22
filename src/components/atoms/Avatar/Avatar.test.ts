/** @vitest-environment happy-dom */
import { createElement } from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { Avatar, avatarSizePx, avatarSizes } from "./Avatar";
import { avatarInitialsFromName } from "./avatarStyles";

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

describe("Avatar smd and filled", () => {
  it("adds smd (32px) between sm and md", () => {
    expect(avatarSizes.indexOf("smd")).toBe(avatarSizes.indexOf("sm") + 1);
    expect(avatarSizes.indexOf("md")).toBe(avatarSizes.indexOf("smd") + 1);
    expect(avatarSizePx.smd).toBe(32);
    const view = render(createElement(Avatar, { name: "Noor Haddad", size: "smd" }));
    expect(view.querySelector("[data-size='smd']")!.className).toContain("size-8");
  });

  it("keeps the ringed look by default", () => {
    const view = render(createElement(Avatar, { name: "Noor Haddad" }));
    const shell = view.querySelector("[role='img']")!;
    expect(shell.className).toContain("ring-1");
    expect(shell.className).toContain("bg-body");
    expect(shell.firstElementChild!.className).toContain("text-fg");
    expect(view.querySelector("[data-appearance]")).toBeNull();
  });

  it("draws filled initials on the fill token with no ring, 12px semibold muted", () => {
    const view = render(createElement(Avatar, { name: "Noor Haddad", size: "smd", appearance: "filled" }));
    const shell = view.querySelector("[role='img']")!;
    expect(shell.getAttribute("aria-label")).toBe("Noor Haddad");
    expect(shell.className).toContain("bg-neutral");
    expect(shell.className).not.toContain("ring");
    const initials = shell.firstElementChild!;
    expect(initials.textContent).toBe("NH");
    expect(initials.className).toContain("text-[length:var(--font-size-sm)]");
    expect(initials.className).toContain("font-semibold");
    expect(initials.className).toContain("text-muted");
  });

  it("leaves a photo unchanged when filled", () => {
    const view = render(createElement(Avatar, { name: "Noor Haddad", src: "/noor.jpg", appearance: "filled" }));
    expect(view.querySelector("img")!.getAttribute("alt")).toBe("Noor Haddad");
    expect(view.querySelector(".bg-neutral")).toBeNull();
  });
});

describe("avatarInitialsFromName", () => {
  it.each([
    ["🍕 Pizza Co", "PC"],
    ["🍕Pizza", "PI"],
    ["👩‍🍳 Kitchen", "KI"],
    ["Éclair Bakery", "ÉB"],
    ["Sample Grain Co.", "SG"],
    ["Ana Thomas", "AT"],
    ["Kai", "KA"],
    ["  ", ""],
    ["", ""],
    ["🍕🍔", ""],
    ["山田 太郎", "山太"],
    ["Ольга Петрова", "ОП"],
  ])("%j gives %j", (name, initials) => {
    expect(avatarInitialsFromName(name)).toBe(initials);
  });

  it("never returns half a surrogate pair", () => {
    for (const name of ["🍕 Pizza Co", "🍕🍔", "👩‍🍳 Kitchen", "🇬🇧 Tea"]) {
      expect(avatarInitialsFromName(name)).not.toMatch(/[\uD800-\uDFFF]/);
    }
  });
});

describe("Avatar fallback empty", () => {
  it("keeps the person icon by default when there are no initials", () => {
    const view = render(createElement(Avatar, { name: "🍕🍔", size: "smd", appearance: "filled" }));
    expect(view.querySelector("svg")).not.toBeNull();
    expect(view.querySelector("[data-fallback='empty']")).toBeNull();
  });

  it("draws an empty circle, same size and ground, decorative with a blank name", () => {
    const view = render(createElement(Avatar, { name: "", size: "smd", appearance: "filled", fallback: "empty" }));
    const circle = view.querySelector<HTMLElement>("[data-fallback='empty']")!;
    expect(circle.className).toContain("bg-neutral");
    expect(circle.className).toContain("size-full");
    expect(circle.getAttribute("aria-hidden")).toBe("true");
    expect(circle.getAttribute("role")).toBeNull();
    expect(circle.childElementCount).toBe(0);
    expect(circle.textContent).toBe("");
    expect(view.querySelector("svg")).toBeNull();
    expect(view.querySelector("[data-size='smd']")!.className).toContain("size-8");
  });

  it("replaces the person icon for a name with no letters, named by it", () => {
    const view = render(createElement(Avatar, { name: "🍕🍔", fallback: "empty" }));
    const circle = view.querySelector<HTMLElement>("[data-fallback='empty']")!;
    expect(circle.getAttribute("role")).toBe("img");
    expect(circle.getAttribute("aria-label")).toBe("🍕🍔");
    expect(circle.className).toContain("ring-1");
    expect(view.querySelector("svg")).toBeNull();
  });

  it("still shows initials when the name has them", () => {
    const view = render(createElement(Avatar, { name: "🍕 Pizza Co", fallback: "empty", appearance: "filled" }));
    expect(view.querySelector("[data-fallback='empty']")).toBeNull();
    expect(view.querySelector("[role='img']")!.textContent).toBe("PC");
  });
});

describe("Avatar decorative", () => {
  it("names the mark by default", () => {
    const el = render(createElement(Avatar, { name: "Noor Haddad" }));
    expect(el.querySelector('[role="img"]')?.getAttribute("aria-label")).toBe("Noor Haddad");
  });

  it("hides initials, the glyph and the empty circle from screen readers", () => {
    for (const props of [
      { name: "Noor Haddad" },
      { name: "🍕🍔" },
      { name: "🍕🍔", fallback: "empty" as const },
      { name: "Noor Haddad", appearance: "filled" as const },
    ]) {
      const el = render(createElement(Avatar, { ...props, decorative: true }));
      expect(el.querySelector("[role='img']")).toBeNull();
      expect(el.querySelector("[aria-label]")).toBeNull();
      expect(el.firstElementChild?.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
      act(() => root?.unmount());
      container?.remove();
    }
  });

  it("gives a photo an empty alt", () => {
    const el = render(createElement(Avatar, { name: "Noor Haddad", src: "/noor.jpg", decorative: true }));
    expect(el.querySelector("img")?.getAttribute("alt")).toBe("");
  });

  it("keeps the presence label", () => {
    const el = render(
      createElement(Avatar, { name: "Noor Haddad", decorative: true, presence: { tone: "success", label: "Online" } }),
    );
    expect(el.querySelector('[role="img"]')?.getAttribute("aria-label")).toBe("Online");
  });
});

describe("Avatar logo", () => {
  it("renders an empty filled circle named by the name while the logo loads (no initials flash)", () => {
    const node = render(createElement(Avatar, { name: "Pine Studio", logo: "/logo.svg", size: "smd", appearance: "filled" }));
    const mark = node.querySelector("[data-logo]");
    expect(mark?.getAttribute("data-logo")).toBe("loading");
    expect(mark?.getAttribute("aria-label")).toBe("Pine Studio");
    expect(node.textContent).toBe("");
  });

  it("ignores logo in the ring appearance", () => {
    const node = render(createElement(Avatar, { name: "Pine Studio", logo: "/logo.svg", size: "smd" }));
    expect(node.querySelector("[data-logo]")).toBeNull();
    expect(node.textContent).toBe("PS");
  });
});
