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
