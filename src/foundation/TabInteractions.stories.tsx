import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Lock } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Badge } from "../components/atoms/Badge/Badge";
import { Tab } from "../components/organisms/Tab/Tab";

const meta = {
  title: "Internal/Interactions/Tab",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const OverflowSelectionPromotion: Story = {
  name: "Tab — overflow selection promotion",
  render: function OverflowSelectionPromotionExample() {
    const [value, setValue] = useState("profile");

    return (
      <div className="w-[360px]">
        <Tab.Group aria-label="Settings pages" value={value} onValueChange={setValue}>
          <Tab value="profile">Profile</Tab>
          <Tab value="notifications">Notifications</Tab>
          <Tab value="security">Security</Tab>
          <Tab value="general">General</Tab>
          <Tab value="members" count={8}>Members</Tab>
          <Tab value="billing">Billing</Tab>
          <Tab value="connected">Connected apps</Tab>
          <Tab value="api">API keys</Tab>
        </Tab.Group>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const tablist = canvas.getByRole("tablist", { name: /settings pages/i });

    await waitFor(() => {
      expect(canvas.getByRole("button", { name: /more/i })).toBeInTheDocument();
    });

    await userEvent.click(canvas.getByRole("button", { name: /more/i }));
    await userEvent.click(canvas.getByRole("menuitem", { name: /api keys/i }));

    await waitFor(() => {
      const promoted = within(tablist).getByRole("tab", { name: /api keys/i });
      const more = canvas.getByRole("button", { name: /more/i });
      expect(promoted).toHaveAttribute("aria-selected", "true");
      // The promoted tab takes the last slot, right before More (which sits outside the tablist).
      expect(tablist.lastElementChild).toBe(promoted);
      expect(tablist.nextElementSibling).toBe(more);
    });
  },
};

export const OverflowKeepsItsWidth: Story = {
  name: "Tab — tabs that don't fit never widen what holds them",
  render: function OverflowKeepsItsWidthExample() {
    const [value, setValue] = useState("essentials");

    return (
      <div className="w-[240px]" data-testid="holder">
        <Tab.Group aria-label="Packages" value={value} onValueChange={setValue} size="lg">
          <Tab value="essentials">Essentials</Tab>
          <Tab value="studio">Studio</Tab>
          <Tab value="partners">Partners</Tab>
          <Tab value="enterprise">Enterprise</Tab>
        </Tab.Group>
      </div>
    );
  },
  play: async ({ canvas }) => {
    await waitFor(() => {
      expect(canvas.getByRole("button", { name: /more/i })).toBeInTheDocument();
    });
    // The hidden measuring row is as wide as every tab side by side. It must not add to the
    // holder's scrollable width, or a phone page scrolls sideways.
    const holder = canvas.getByTestId("holder");
    expect(holder.scrollWidth).toBe(holder.clientWidth);
  },
};

function PlanTabs({ width }: { width: string }) {
  const [value, setValue] = useState("today");
  return (
    <div style={{ width }}>
      <Tab.Group aria-label="Your kit" value={value} onValueChange={setValue}>
        <Tab value="today">Today</Tab>
        <Tab value="insights">Insights</Tab>
        <Tab value="pitches" end={<Badge size="xs" emphasis="outline" mono>Pro</Badge>}>
          Pitches
        </Tab>
      </Tab.Group>
    </div>
  );
}

export const EndContentName: Story = {
  name: "Tab — end content is read after a comma and keeps arrow keys",
  render: () => <PlanTabs width="480px" />,
  play: async ({ canvas }) => {
    const pitches = canvas.getByRole("tab", { name: /^Pitches, Pro$/ });
    expect(within(pitches).getByText("Pro")).toBeVisible();
    canvas.getByRole("tab", { name: "Today" }).focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await waitFor(() => expect(pitches).toHaveFocus());
    expect(pitches).toHaveAttribute("aria-selected", "true");
  },
};

export const EndContentInMore: Story = {
  name: "Tab — end content moves into More and is measured",
  render: () => <PlanTabs width="240px" />,
  play: async ({ canvas }) => {
    const more = await canvas.findByRole("button", { name: /more/i });
    // The hidden tab with its badge is measured, so the visible row never overflows.
    const tablist = canvas.getByRole("tablist", { name: "Your kit" });
    expect(tablist.scrollWidth).toBeLessThanOrEqual(tablist.parentElement!.clientWidth);
    await userEvent.click(more);
    const item = await canvas.findByRole("menuitem", { name: /^Pitches, Pro$/ });
    await userEvent.click(item);
    await waitFor(() =>
      expect(canvas.getByRole("tab", { name: /^Pitches, Pro$/ })).toHaveAttribute("aria-selected", "true"),
    );
  },
};

export const EndContentDark: Story = {
  name: "Tab — end content, dark (axe)",
  globals: { theme: "dark" },
  render: () => <PlanTabs width="480px" />,
};

/** axe leaves `label-content-name-mismatch` (WCAG 2.5.3, label in name) off by default; these stories turn it on. */
const labelInName = {
  a11y: {
    test: "error",
    config: { rules: [{ id: "label-content-name-mismatch", enabled: true }] },
  },
} as const;

function EndVariants({ width }: { width: string }) {
  const [value, setValue] = useState("today");
  return (
    <div style={{ width }}>
      <Tab.Group aria-label="End content" value={value} onValueChange={setValue}>
        <Tab value="today">Today</Tab>
        <Tab value="pitches" end={<Badge size="xs" emphasis="outline" mono>Pro</Badge>}>
          Pitches
        </Tab>
        <Tab value="insights" end={<Badge size="sm" emphasis="muted">New</Badge>}>
          Insights
        </Tab>
        <Tab value="members" count={8} end={<Badge size="xs" emphasis="outline" mono>Pro</Badge>}>
          Members
        </Tab>
        <Tab value="history" end={<Lock aria-label="Locked" role="img" strokeWidth={2} />}>
          History
        </Tab>
        <Tab value="drafts" end={<Lock aria-hidden strokeWidth={2} />}>
          Drafts
        </Tab>
      </Tab.Group>
    </div>
  );
}

/** Runs axe's label-in-name rule (experimental, so off in the default Storybook run) over the canvas and the menu. */
async function expectNoLabelInNameViolations(root: HTMLElement) {
  const axe = (await import("axe-core")).default;
  const result = await axe.run(root, {
    runOnly: ["label-content-name-mismatch"],
    rules: { "label-content-name-mismatch": { enabled: true } },
  });
  expect(result.violations.flatMap((violation) => violation.nodes.map((node) => node.html))).toEqual([]);
  // With no aria-label the rule has nothing to check (inapplicable): the content is the name.
}

/** Each tab's visible words, in order, must sit inside its name (label in name). */
function expectLabelInName(element: HTMLElement, name: string) {
  expect(element).not.toHaveAttribute("aria-label");
  expect(element).toHaveAccessibleName(name);
}

export const EndLabelInName: Story = {
  name: "Tab — end content: the visible text is the name (mono, plain, count, icon)",
  parameters: labelInName,
  render: () => <EndVariants width="760px" />,
  play: async ({ canvas, canvasElement }) => {
    // The comma is zero-size inline text after the label, so the name is exactly "Pitches, Pro".
    expectLabelInName(canvas.getByRole("tab", { name: /^Pitches, Pro$/ }), "Pitches, Pro");
    expectLabelInName(canvas.getByRole("tab", { name: /^Insights/ }), "Insights, New");
    expectLabelInName(canvas.getByRole("tab", { name: /^Members/ }), "Members 8, Pro");
    expectLabelInName(canvas.getByRole("tab", { name: /^History/ }), "History, Locked");
    // A decorative end adds nothing — no dangling comma.
    expectLabelInName(canvas.getByRole("tab", { name: /^Drafts/ }), "Drafts");
    await expectNoLabelInNameViolations(canvasElement);
  },
};

export const EndLabelInNameInMore: Story = {
  name: "Tab — end content in More keeps its visible text in the name",
  parameters: labelInName,
  render: () => <EndVariants width="200px" />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(await canvas.findByRole("button", { name: /more/i }));
    const item = await canvas.findByRole("menuitem", { name: /^Pitches, Pro$/ });
    expectLabelInName(item, "Pitches, Pro");
    expectLabelInName(canvas.getByRole("menuitem", { name: /^Members/ }), "Members 8, Pro");
    expectLabelInName(canvas.getByRole("menuitem", { name: /^Drafts/ }), "Drafts");
    await expectNoLabelInNameViolations(canvasElement);
  },
};

export const EndLabelInNameDark: Story = {
  name: "Tab — end content label in name, dark (axe)",
  globals: { theme: "dark" },
  parameters: labelInName,
  render: () => <EndVariants width="760px" />,
  play: async ({ canvasElement }) => {
    await expectNoLabelInNameViolations(canvasElement);
  },
};


function ThreeTabs({ width, size }: { width: number; size?: "sm" | "md" | "lg" }) {
  const [value, setValue] = useState("today");
  return (
    <div style={{ width }} data-testid="column">
      <Tab.Group aria-label="Your kit pages" size={size} value={value} onValueChange={setValue}>
        <Tab value="today">Today</Tab>
        <Tab value="insights">Insights</Tab>
        <Tab value="pitches" end={<Badge size="xs" emphasis="outline" mono>Pro</Badge>}>
          Pitches
        </Tab>
      </Tab.Group>
    </div>
  );
}

export const ThreeTabsFitAt272: Story = {
  name: "Tab — three tabs that fit show without More (272px column)",
  render: () => <ThreeTabs width={272} />,
  play: async ({ canvas }) => {
    const tablist = canvas.getByRole("tablist", { name: "Your kit pages" });
    // Let the fonts load and the fit settle, then read layout widths (offsetWidth, not the visual box).
    await document.fonts.ready;
    await new Promise((resolve) => setTimeout(resolve, 300));
    const tabs = within(tablist).queryAllByRole("tab");
    expect(tabs.map((tab) => tab.textContent)).toEqual(["Today", "Insights", expect.stringContaining("Pitches")]);
    expect(canvas.queryByRole("button", { name: /more/i })).toBeNull();
    expect(tablist.scrollWidth).toBeLessThanOrEqual(272);
  },
};


export const ThreeTabsFitAtTheirWidth: Story = {
  name: "Tab — tabs that fit by a fraction of a pixel still show without More (258px)",
  render: () => <ThreeTabs width={258} />,
  play: async ({ canvas }) => {
    const tablist = canvas.getByRole("tablist", { name: "Your kit pages" });
    await document.fonts.ready;
    await new Promise((resolve) => setTimeout(resolve, 300));
    // The three tabs are about 257.4px wide in layout; each rounded up they made 259 and folded Pitches away.
    const total = within(tablist)
      .getAllByRole("tab")
      .reduce((sum, tab) => sum + tab.getBoundingClientRect().width, 0);
    expect(total).toBeLessThanOrEqual(258);
    expect(within(tablist).getAllByRole("tab")).toHaveLength(3);
    expect(canvas.queryByRole("button", { name: /more/i })).toBeNull();
  },
};

function PillTabs({ width, layout = "stretch" }: { width: number; layout?: "hug" | "stretch" }) {
  const [value, setValue] = useState("kit");
  return (
    <div style={{ width }}>
      <Tab.Group aria-label="Kit pages" value={value} onValueChange={setValue} variant="pill" size="lg" layout={layout}>
        <Tab value="insights">Insights</Tab>
        <Tab value="kit">Kit</Tab>
        <Tab
          value="pitches"
          end={
            <Badge size="xs" emphasis="outline" mono>
              Pro
            </Badge>
          }
        >
          Pitches
        </Tab>
      </Tab.Group>
    </div>
  );
}

export const PillStretchEqualAt358: Story = {
  name: "Tab — pill, stretched across a 390px phone: 44px track, three equal tabs, arrow keys",
  render: () => <PillTabs width={358} />,
  play: async ({ canvas }) => {
    const tablist = canvas.getByRole("tablist", { name: "Kit pages" });
    await document.fonts.ready;
    await new Promise((resolve) => setTimeout(resolve, 300));
    const track = tablist.parentElement as HTMLElement;
    expect(Math.round(track.getBoundingClientRect().height)).toBe(44);
    expect(Math.round(track.getBoundingClientRect().width)).toBe(358);
    const tabs = within(tablist).getAllByRole("tab");
    expect(tabs).toHaveLength(3);
    const widths = tabs.map((tab) => tab.getBoundingClientRect().width);
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);
    expect(canvas.queryByRole("button", { name: /more/i })).toBeNull();
    expect(within(tablist).getByRole("tab", { name: "Pitches, Pro" })).toBeInTheDocument();

    const kit = within(tablist).getByRole("tab", { name: "Kit" });
    expect(kit).toHaveAttribute("aria-selected", "true");
    kit.focus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => {
      const pitches = within(tablist).getByRole("tab", { name: "Pitches, Pro" });
      expect(pitches).toHaveAttribute("aria-selected", "true");
      expect(pitches).toHaveFocus();
    });
  },
};

export const PillFitsAt288: Story = {
  name: "Tab — pill, stretched at 288px (a 320px phone): all three fit, no More",
  render: () => <PillTabs width={288} />,
  play: async ({ canvas }) => {
    const tablist = canvas.getByRole("tablist", { name: "Kit pages" });
    await document.fonts.ready;
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(within(tablist).getAllByRole("tab")).toHaveLength(3);
    expect(canvas.queryByRole("button", { name: /more/i })).toBeNull();
    expect((tablist.parentElement as HTMLElement).scrollWidth).toBeLessThanOrEqual(288);
  },
};

export const PillMoreInsideTrack: Story = {
  name: "Tab — pill with too many tabs: More sits inside the track and nothing spills out",
  render: function PillMoreInsideTrackExample() {
    const [value, setValue] = useState("profile");
    return (
      <div className="w-[320px]">
        <Tab.Group aria-label="Settings pages" value={value} onValueChange={setValue} variant="pill">
          <Tab value="profile">Profile</Tab>
          <Tab value="notifications">Notifications</Tab>
          <Tab value="security">Security</Tab>
          <Tab value="general">General</Tab>
          <Tab value="billing">Billing</Tab>
        </Tab.Group>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const tablist = canvas.getByRole("tablist", { name: "Settings pages" });
    const more = await canvas.findByRole("button", { name: /more/i });
    const track = tablist.parentElement as HTMLElement;
    expect(more.parentElement).toBe(track);
    await document.fonts.ready;
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(track.getBoundingClientRect().right).toBeLessThanOrEqual(
      (track.parentElement as HTMLElement).getBoundingClientRect().right + 0.5,
    );
    await userEvent.click(more);
    await userEvent.click(canvas.getByRole("menuitem", { name: "Billing" }));
    await waitFor(() => expect(within(tablist).getByRole("tab", { name: "Billing" })).toHaveAttribute("aria-selected", "true"));
  },
};

/** The tabs in a top bar's middle `auto` column — the column is as wide as the group asks to be. */
function TopBarTabs({ variant }: { variant: "pill" | "underline" }) {
  const [value, setValue] = useState("kit");
  return (
    <div data-testid="frame" style={{ width: 1440 }}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center">
        <span>Logo</span>
        <div className="min-w-0">
          <Tab.Group
            aria-label="Kit pages"
            value={value}
            onValueChange={setValue}
            variant={variant}
            size="lg"
            layout="stretch-mobile"
            className="justify-center"
          >
            <Tab value="insights">Insights</Tab>
            <Tab value="kit">Kit</Tab>
            <Tab
              value="pitches"
              end={
                <Badge size="xs" emphasis="outline" mono>
                  Pro
                </Badge>
              }
            >
              Pitches
            </Tab>
          </Tab.Group>
        </div>
        <span />
      </div>
    </div>
  );
}

async function resizeAndCheck(canvas: ReturnType<typeof within>, widths: readonly number[]) {
  const frame = canvas.getByTestId("frame");
  const tablist = canvas.getByRole("tablist", { name: "Kit pages" });
  for (const width of widths) {
    frame.style.width = `${width}px`;
    if (width < 300) {
      // Narrower than the three tabs: More takes the overflow, the only width where it may show.
      await waitFor(() => expect(canvas.getByRole("button", { name: /more/i })).toBeInTheDocument());
      continue;
    }
    await waitFor(() => {
      expect(within(tablist).getAllByRole("tab")).toHaveLength(3);
      expect(canvas.queryByRole("button", { name: /more/i })).toBeNull();
    });
    // Moving to another page (a client-side navigation) keeps all three.
    await userEvent.click(within(tablist).getByRole("tab", { name: width % 2 === 0 ? "Insights" : "Kit" }));
    await waitFor(() => expect(canvas.queryByRole("button", { name: /more/i })).toBeNull());
    expect(within(tablist).getAllByRole("tab")).toHaveLength(3);
  }
}

const resizeWidths = [1440, 320, 1440, 390, 768, 1024, 1440, 220, 1440, 220, 320, 390, 768, 1024, 1440, 1024, 768, 390, 320] as const;

export const PillTopBarResize: Story = {
  name: "Tab — pill in an auto column: after folding into More, growing back shows all three (320 → 1440 and back)",
  render: () => <TopBarTabs variant="pill" />,
  play: async ({ canvas }) => {
    await document.fonts.ready;
    await resizeAndCheck(canvas, resizeWidths);
  },
};

export const UnderlineTopBarResize: Story = {
  name: "Tab — underline in an auto column: after folding into More, growing back shows all three",
  render: () => <TopBarTabs variant="underline" />,
  play: async ({ canvas }) => {
    await document.fonts.ready;
    await resizeAndCheck(canvas, resizeWidths);
  },
};

/** The reduced-motion rule some apps (and Storybook) have: every property of every element eases for 0.01ms. */
function reducedMotionRule() {
  const rule = document.createElement("style");
  rule.textContent = "*, *::before, *::after { transition-duration: 0.01ms !important; }";
  document.head.append(rule);
  return () => rule.remove();
}

/** A row whose width doesn't follow its tabs, so a wrong count isn't put right by a second measure. */
function FixedRowTabs() {
  const [value, setValue] = useState("kit");
  return (
    <div style={{ width: 400 }}>
      <Tab.Group aria-label="Kit pages" value={value} onValueChange={setValue}>
        <Tab value="insights">Insights</Tab>
        <Tab value="kit">Kit</Tab>
        <Tab value="pitches">Pitches</Tab>
        <Tab value="settings">Settings</Tab>
      </Tab.Group>
    </div>
  );
}

function nextFrame() {
  return new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}

async function withTextSizes(run: (setTextSize: (px: number) => void) => Promise<void>) {
  await document.fonts.ready;
  const root = document.documentElement;
  const before = root.style.fontSize;
  try {
    await run((px) => {
      root.style.fontSize = `${px}px`;
    });
  } finally {
    root.style.fontSize = before;
  }
}

/** Text at 200% and back: the tabs are measured at the new size, not at the one they ease from. */
async function changeTextSizeAndCheck(canvas: ReturnType<typeof within>) {
  const tablist = canvas.getByRole("tablist", { name: /kit pages/i });
  await withTextSizes(async (setTextSize) => {
    for (let round = 0; round < 3; round += 1) {
      setTextSize(32);
      await waitFor(() => expect(canvas.getByRole("button", { name: /more/i })).toBeInTheDocument());
      setTextSize(16);
      await waitFor(() => {
        expect(within(tablist).getAllByRole("tab")).toHaveLength(4);
        expect(canvas.queryByRole("button", { name: /more/i })).toBeNull();
      });
    }
  });
}

/** Larger text in an auto column with room to spare: More is not drawn on any frame, nor between two. */
async function growAndCheck(canvas: ReturnType<typeof within>) {
  const frame = canvas.getByTestId("frame");
  const more = () => canvas.queryByRole("button", { name: /more/i }) !== null;
  await withTextSizes(async (setTextSize) => {
    for (let i = 0; i < 10; i += 1) await nextFrame();
    expect(more()).toBe(false);

    let shown = 0;
    const count = () => {
      if (more()) shown += 1;
    };
    const observer = new MutationObserver(count);
    observer.observe(frame, { childList: true, subtree: true });
    setTextSize(32);
    for (let i = 0; i < 20; i += 1) {
      await nextFrame();
      count();
    }
    observer.disconnect();
    expect(shown).toBe(0);
    expect(canvas.getAllByRole("tab")).toHaveLength(3);
  });
}

export const TextSizeChange: Story = {
  name: "Tab — text to 200% and back: More comes and goes with the room",
  render: () => <FixedRowTabs />,
  play: async ({ canvas }) => {
    await changeTextSizeAndCheck(canvas);
  },
};

export const TextSizeChangeReducedMotion: Story = {
  name: "Tab — text to 200% and back, reduced motion: More comes and goes with the room",
  beforeEach: reducedMotionRule,
  render: () => <FixedRowTabs />,
  play: async ({ canvas }) => {
    await changeTextSizeAndCheck(canvas);
  },
};

export const LargerTextNoFlash: Story = {
  name: "Tab — larger text in an auto column: More does not flash",
  render: () => <TopBarTabs variant="pill" />,
  play: async ({ canvas }) => {
    await growAndCheck(canvas);
  },
};

export const LargerTextNoFlashReducedMotion: Story = {
  name: "Tab — larger text in an auto column, reduced motion: More does not flash",
  beforeEach: reducedMotionRule,
  render: () => <TopBarTabs variant="pill" />,
  play: async ({ canvas }) => {
    await growAndCheck(canvas);
  },
};
