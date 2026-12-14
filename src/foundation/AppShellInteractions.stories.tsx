import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { KitRailPage, PortalDashboard } from "../components/organisms/AppShell/AppShell.stories";

const meta = {
  title: "Internal/Interactions/App shell",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "fullscreen",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ToggleAndAside: Story = {
  name: "AppShell — toggle, shortcut, and aside",
  render: () => <PortalDashboard />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: "Portal" })).toBeVisible();
    await expect(canvas.getByRole("banner", { name: "Dashboard" })).toBeVisible();
    await expect(canvas.getByRole("main")).toBeVisible();

    const toggle = canvas.getByRole("button", { name: "Collapse sidebar" });
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(toggle);
    await expect(canvas.getByRole("button", { name: "Expand sidebar" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await expect(canvas.queryByRole("navigation", { name: "Portal" })).toBeNull();

    await userEvent.keyboard("{Control>}b{/Control}");
    await expect(canvas.getByRole("navigation", { name: "Portal" })).toBeVisible();

    const details = canvas.getByRole("button", { name: "Details" });
    await userEvent.click(details);
    const aside = within(document.body).getByRole("dialog", { name: "Stir in strength" });
    await expect(aside).toHaveAttribute("aria-modal", "false");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());
    await expect(details).toHaveFocus();
  },
};

export const SkipLink: Story = {
  name: "the first Tab reaches a skip link that moves focus to the page",
  render: () => <PortalDashboard />,
  play: async ({ canvas }) => {
    await userEvent.tab();
    const skip = canvas.getByRole("link", { name: "Skip to content" });
    expect(skip).toHaveFocus();
    const before = window.location.href;
    await userEvent.keyboard("{Enter}");
    expect(canvas.getByRole("main")).toHaveFocus();
    expect(window.location.href).toBe(before);
  },
};

export const KitRailDesktop: Story = {
  name: "AppShell — content rail: landmark, no title bar, skip link past the rail",
  globals: { viewport: { value: "desktop", isRotated: false } },
  render: () => (
    <div className="h-[800px]">
      <KitRailPage />
    </div>
  ),
  play: async ({ canvas }) => {
    const rail = canvas.getByRole("complementary", { name: "Your kit" });
    await expect(rail).toBeVisible();
    // 440px wide, the shell's full height, beside the page.
    expect(rail.offsetWidth).toBe(440);
    expect(rail.offsetHeight).toBe(800);
    expect(canvas.queryByRole("banner")).toBeNull();
    const main = canvas.getByRole("main");
    expect(rail.contains(main)).toBe(false);
    expect(within(main).getByRole("heading", { level: 1, name: "Today" })).toBeVisible();
    // The strip is the rail's phone form: gone from lg.
    expect(canvas.getAllByRole("complementary", { name: "Your kit" })).toHaveLength(1);

    await userEvent.tab();
    expect(canvas.getByRole("link", { name: "Skip to content" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(main).toHaveFocus();
    await userEvent.tab();
    expect(rail.contains(document.activeElement)).toBe(false);
    expect(main.contains(document.activeElement)).toBe(true);
  },
};

export const KitRailScrollsOnItsOwn: Story = {
  name: "AppShell — a rail taller than the shell scrolls on its own",
  globals: { viewport: { value: "desktop", isRotated: false } },
  render: () => (
    <div className="h-[420px]">
      <KitRailPage />
    </div>
  ),
  play: async ({ canvas }) => {
    const rail = canvas.getByRole("complementary", { name: "Your kit" });
    expect(rail.offsetHeight).toBe(420);
    expect(rail.scrollHeight).toBeGreaterThan(rail.clientHeight);
    expect(getComputedStyle(rail).overflowY).toBe("auto");
  },
};

export const KitRailPhone: Story = {
  name: "AppShell — below lg the rail is a strip that collapses on scroll and on other tabs",
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => (
    <div className="h-[760px]">
      <KitRailPage />
    </div>
  ),
  play: async ({ canvas }) => {
    const strips = canvas.getAllByRole("complementary", { name: "Your kit" });
    expect(strips).toHaveLength(1);
    const strip = strips[0]!;
    expect(strip).toHaveAttribute("data-state", "expanded");
    await waitFor(() => expect(getComputedStyle(strip).position).toBe("sticky"));
    const scroller = strip.parentElement!.parentElement!;
    expect(getComputedStyle(scroller).overflowY).toBe("auto");
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);

    scroller.scrollTop = strip.offsetHeight;
    await waitFor(() => expect(strip).toHaveAttribute("data-state", "collapsed"));
    scroller.scrollTop = 0;
    await waitFor(() => expect(strip).toHaveAttribute("data-state", "expanded"));

    await userEvent.click(canvas.getByRole("tab", { name: "Insights" }));
    await waitFor(() =>
      expect(canvas.getByRole("complementary", { name: "Your kit" })).toHaveAttribute("data-state", "collapsed"),
    );
    expect(canvas.getByRole("complementary", { name: "Your kit" }).offsetHeight).toBe(60);
  },
};

export const KitRailDark: Story = {
  name: "AppShell — content rail, dark (axe)",
  globals: { theme: "dark", viewport: { value: "desktop", isRotated: false } },
  render: () => (
    <div className="h-[800px]">
      <KitRailPage />
    </div>
  ),
};

export const KitRailPhoneDark: Story = {
  name: "AppShell — content rail strip, phone, dark (axe)",
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
  render: () => (
    <div className="h-[760px]">
      <KitRailPage />
    </div>
  ),
};

export const KitRailViewportPhone: Story = {
  name: "AppShell — height=\"viewport\", no sized parent: the page scrolls in the shell and the strip pins",
  globals: { viewport: { value: "mobile", isRotated: false } },
  // An unsized wrapper, as in an app's body: Storybook's root has a height, which would let h-full pass by accident.
  render: () => (
    <div data-testid="unsized">
      <KitRailPage height="viewport" />
    </div>
  ),
  play: async ({ canvas }) => {
    const strip = canvas.getByRole("complementary", { name: "Your kit" });
    const main = canvas.getByRole("main");
    const scroller = main.parentElement!;
    const shell = scroller.closest<HTMLElement>(".h-dvh");
    expect(shell).not.toBeNull();
    // The shell is the viewport's height, so the document itself never scrolls.
    expect(Math.round(shell!.getBoundingClientRect().height)).toBe(window.innerHeight);
    expect(document.scrollingElement!.scrollHeight).toBeLessThanOrEqual(window.innerHeight);
    // The strip and main share one scroller that really scrolls.
    expect(strip.parentElement!.parentElement).toBe(scroller);
    expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
    await waitFor(() => expect(getComputedStyle(strip).position).toBe("sticky"));

    scroller.scrollTop = strip.offsetHeight + 200;
    await waitFor(() => expect(strip).toHaveAttribute("data-state", "collapsed"));
    expect(document.scrollingElement!.scrollTop).toBe(0);
    // Pinned: the 60px row sits at the top of the scroller.
    const row = strip.lastElementChild as HTMLElement;
    expect(Math.abs(row.getBoundingClientRect().top - scroller.getBoundingClientRect().top)).toBeLessThanOrEqual(1);
    scroller.scrollTop = 0;
    await waitFor(() => expect(strip).toHaveAttribute("data-state", "expanded"));
  },
};

export const KitRailViewportDesktop: Story = {
  name: "AppShell — height=\"viewport\" from lg: rail and page scroll on their own, the document doesn't",
  globals: { viewport: { value: "desktop", isRotated: false } },
  // An unsized wrapper, as in an app's body: Storybook's root has a height, which would let h-full pass by accident.
  render: () => (
    <div data-testid="unsized">
      <KitRailPage height="viewport" />
    </div>
  ),
  play: async ({ canvas }) => {
    const rail = canvas.getByRole("complementary", { name: "Your kit" });
    expect(Math.round(rail.getBoundingClientRect().height)).toBe(window.innerHeight);
    expect(document.scrollingElement!.scrollHeight).toBeLessThanOrEqual(window.innerHeight);
  },
};

const edgeViewports = {
  edge1023: { name: "1023", styles: { width: "1023px", height: "800px" }, type: "tablet" as const },
  edge1024: { name: "1024", styles: { width: "1024px", height: "800px" }, type: "desktop" as const },
};

/**
 * The page surface's box and corners, in layout pixels against the frame the shell fills (the story
 * root). The frame, not the document: a classic scrollbar on a Storybook wrapper (Linux CI) narrows it.
 */
function surfaceBox(root: HTMLElement) {
  const surface = root.querySelector<HTMLElement>("[data-app-shell-surface]")!;
  const offsetIn = (node: HTMLElement) => {
    let left = 0;
    for (let at: HTMLElement | null = node; at != null; at = at.offsetParent as HTMLElement | null) left += at.offsetLeft;
    return left;
  };
  const left = offsetIn(surface) - offsetIn(root);
  const style = getComputedStyle(surface);
  return {
    left,
    right: left + surface.offsetWidth,
    width: root.clientWidth,
    radius: style.borderTopLeftRadius,
    shadow: style.boxShadow,
  };
}

/** No visible shadow: `none`, or only transparent zero-size layers (what `shadow-none` computes to). */
function noShadow(shadow: string) {
  return shadow === "none" || shadow.split(/,(?![^(]*\))/).every((layer) => /rgba\(0, 0, 0, 0\) 0px 0px 0px 0px/.test(layer.trim()));
}

async function expectEdgeToEdge(root: HTMLElement) {
  await waitFor(() => {
    const box = surfaceBox(root);
    expect(box.left).toBe(0);
    expect(box.right).toBe(box.width);
    expect(box.radius).toBe("0px");
    expect(noShadow(box.shadow)).toBe(true);
  });
}

export const EdgeToEdgeRail390: Story = {
  name: "AppShell — insetBelowLg={false} at 390: the page and the strip meet both edges",
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => <KitRailPage height="viewport" insetBelowLg={false} />,
  play: async ({ canvas, canvasElement }) => {
    await expectEdgeToEdge(canvasElement);
    const strip = canvas.getByRole("complementary", { name: "Your kit" });
    expect(strip.offsetWidth).toBe(canvasElement.clientWidth);
    const scroller = canvas.getByRole("main").parentElement!;
    // The strip still pins and collapses in the page's own scroller.
    await waitFor(() => expect(getComputedStyle(strip).position).toBe("sticky"));
    scroller.scrollTop = strip.offsetHeight + 200;
    await waitFor(() => expect(strip).toHaveAttribute("data-state", "collapsed"));
    expect(document.scrollingElement!.scrollTop).toBe(0);
  },
};

export const EdgeToEdgeSidebar390: Story = {
  name: "AppShell — insetBelowLg={false} without a rail at 390: edge to edge, the Menu sheet still opens",
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => (
    <div className="h-[760px]">
      <PortalDashboard insetBelowLg={false} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expectEdgeToEdge(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Menu" }));
    const menu = await within(document.body).findByRole("dialog", { name: "Menu" });
    await waitFor(() => expect(menu).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());
    // The aside opens as the overlay Panel, as before.
    await userEvent.click(canvas.getByRole("button", { name: "Details" }));
    const aside = await within(document.body).findByRole("dialog", { name: "Stir in strength" });
    await waitFor(() => expect(aside).toBeVisible());
    // Let the panel finish sliding in before the accessibility scan.
    await new Promise((resolve) => setTimeout(resolve, 800));
  },
};

export const EdgeToEdge1023: Story = {
  name: "AppShell — insetBelowLg={false} at 1023: still edge to edge",
  globals: { viewport: { value: "edge1023", isRotated: false } },
  parameters: { viewport: { options: edgeViewports } },
  render: () => <KitRailPage height="viewport" insetBelowLg={false} />,
  play: async ({ canvasElement }) => {
    expect(window.innerWidth).toBe(1023);
    await expectEdgeToEdge(canvasElement);
  },
};

export const InsetFrom1024: Story = {
  name: "AppShell — insetBelowLg={false} at 1024: the inset card, as without it",
  globals: { viewport: { value: "edge1024", isRotated: false } },
  parameters: { viewport: { options: edgeViewports } },
  render: () => <KitRailPage height="viewport" insetBelowLg={false} />,
  play: async ({ canvasElement }) => {
    expect(window.innerWidth).toBe(1024);
    const rail = canvasElement.querySelector<HTMLElement>('aside[aria-label="Your kit"]:not([data-state])')!;
    await waitFor(() => {
      const box = surfaceBox(canvasElement);
      // 8px inset from the rail and from the viewport's end; the card radius and shadow are back.
      expect(box.left).toBe(rail.offsetWidth + 8);
      expect(box.right).toBe(box.width - 8);
      expect(box.radius).toBe("16px");
      expect(noShadow(box.shadow)).toBe(false);
    });
  },
};

export const InsetByDefault390: Story = {
  name: "AppShell — without insetBelowLg the phone page stays an inset card (unchanged)",
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => <KitRailPage height="viewport" />,
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const box = surfaceBox(canvasElement);
      expect(box.left).toBe(8);
      expect(box.right).toBe(box.width - 8);
      expect(box.radius).toBe("16px");
    });
  },
};

export const EdgeToEdgeDark390: Story = {
  name: "AppShell — insetBelowLg={false}, phone, dark (axe)",
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
  render: () => <KitRailPage height="viewport" insetBelowLg={false} />,
};
