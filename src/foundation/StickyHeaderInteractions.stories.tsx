import { useState, type CSSProperties, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { MotionConfig } from "motion/react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { KitStrip } from "../components/molecules/StickyHeader/StickyHeader.stories";
import type { StickyHeaderState } from "../components/molecules/StickyHeader/StickyHeader";

const meta = {
  title: "Internal/Interactions/StickyHeader",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function Page({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={style} className="origin-top-left">
      <div
        data-testid="scroller"
        className="h-[480px] w-[390px] max-w-full overflow-y-auto border border-border bg-surface"
      >
        {children}
        <div data-testid="below" className="flex flex-col gap-3 px-4 py-6">
          {Array.from({ length: 24 }, (_, index) => (
            <p key={index} className="type-body m-0 text-muted">
              Row {index + 1}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

function Recorded({ initial }: { initial?: StickyHeaderState }) {
  const [log, setLog] = useState<StickyHeaderState[]>([]);
  return (
    <>
      <output hidden data-testid="log">{log.join(",")}</output>
      <Page>
        <KitStrip
          name="Maya Chen"
          address="kit.example/maya"
          state={initial}
          onStateChange={(next) => setLog((previous) => [...previous, next])}
        />
      </Page>
    </>
  );
}

function header(canvas: ReturnType<typeof within>) {
  return canvas.getByRole("complementary", { name: "Your kit" });
}

async function frames(count = 4) {
  for (let index = 0; index < count; index += 1) {
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
}

/** How far the header travels before it sticks: its height less the 60px row. */
function travelOf(element: HTMLElement) {
  return element.offsetHeight - 60;
}

export const CollapsesWithoutLayoutShift: Story = {
  name: "StickyHeader — collapses on scroll; the content below never moves",
  render: () => <Recorded />,
  play: async ({ canvas }) => {
    const scroller = canvas.getByTestId("scroller");
    const below = canvas.getByTestId("below");
    const aside = header(canvas);
    await waitFor(() => expect(getComputedStyle(aside).position).toBe("sticky"));
    expect(aside).toHaveAttribute("data-state", "expanded");
    const belowTop = below.offsetTop;
    const travel = travelOf(aside);

    scroller.scrollTop = travel + 40;
    await waitFor(() => expect(aside).toHaveAttribute("data-state", "collapsed"));
    // Same layout position: nothing below the header moved.
    expect(below.offsetTop).toBe(belowTop);
    // The row is pinned at the top of the scroller.
    const row = aside.lastElementChild as HTMLElement;
    expect(Math.round(row.getBoundingClientRect().top - scroller.getBoundingClientRect().top)).toBeLessThanOrEqual(1);
    expect(row.offsetHeight).toBe(60);
    // The expanded part is out of reach; the row's controls are the only ones.
    expect(aside.firstElementChild?.nextElementSibling).toHaveAttribute("inert");
    expect(within(aside).getAllByRole("button", { name: "Copy kit link" })).toHaveLength(1);
    expect(within(aside).getByRole("button", { name: "Copy kit link" }).closest("[inert]")).toBeNull();

    scroller.scrollTop = 0;
    await waitFor(() => expect(aside).toHaveAttribute("data-state", "expanded"));
    expect(below.offsetTop).toBe(belowTop);
    await waitFor(() => expect(canvas.getByTestId("log")).toHaveTextContent("collapsed,expanded"));
  },
};

export const NoFlickerAtThreshold: Story = {
  name: "StickyHeader — resting on the threshold doesn't flicker",
  render: () => <Recorded />,
  play: async ({ canvas }) => {
    const scroller = canvas.getByTestId("scroller");
    const aside = header(canvas);
    await waitFor(() => expect(getComputedStyle(aside).position).toBe("sticky"));
    const edge = travelOf(aside) - 2;
    // Hover around the collapse point: one change per crossing, none while resting.
    for (const top of [edge - 3, edge + 3, edge + 3, edge - 3, edge - 3]) {
      scroller.scrollTop = top;
      await frames(3);
    }
    await frames(10);
    const log = canvas.getByTestId("log").textContent ?? "";
    expect(log).toBe("collapsed,expanded");
  },
};

export const FocusSurvivesTheSwap: Story = {
  name: "StickyHeader — focus moves to the same control in the other part",
  render: () => <Recorded />,
  play: async ({ canvas }) => {
    const scroller = canvas.getByTestId("scroller");
    const aside = header(canvas);
    await waitFor(() => expect(getComputedStyle(aside).position).toBe("sticky"));
    const expandedCopy = within(aside).getByRole("button", { name: "Copy kit link" });
    await userEvent.click(expandedCopy);
    expect(expandedCopy).toHaveFocus();

    scroller.scrollTop = travelOf(aside) + 40;
    await waitFor(() => expect(aside).toHaveAttribute("data-state", "collapsed"));
    await waitFor(() => {
      const active = document.activeElement as HTMLElement;
      expect(active).not.toBe(expandedCopy);
      expect(active.getAttribute("aria-label")).toBe("Copy kit link");
      expect(active.closest("[inert]")).toBeNull();
    });

    scroller.scrollTop = 0;
    await waitFor(() => expect(aside).toHaveAttribute("data-state", "expanded"));
    await waitFor(() => expect(expandedCopy).toHaveFocus());
  },
};

export const ReducedMotionSwapsAtOnce: Story = {
  name: "StickyHeader — reduced motion swaps the parts at once",
  render: () => (
    <MotionConfig reducedMotion="always">
      <Recorded />
    </MotionConfig>
  ),
  play: async ({ canvas }) => {
    const aside = header(canvas);
    const expanded = aside.children[1] as HTMLElement;
    const row = aside.children[2] as HTMLElement;
    expect(getComputedStyle(expanded).transitionDuration).toBe("0s");
    expect(getComputedStyle(row).transitionDuration).toBe("0s");
    const scroller = canvas.getByTestId("scroller");
    await waitFor(() => expect(getComputedStyle(aside).position).toBe("sticky"));
    scroller.scrollTop = travelOf(aside) + 40;
    await waitFor(() => expect(aside).toHaveAttribute("data-state", "collapsed"));
    // No transition, so the row is fully opaque the moment it collapses.
    expect(getComputedStyle(row).opacity).toBe("1");
  },
};

export const ControlledCollapsedAlone: Story = {
  name: "StickyHeader — state=collapsed at the top shows the row alone",
  render: () => <Recorded initial="collapsed" />,
  play: async ({ canvas }) => {
    const aside = header(canvas);
    expect(aside).toHaveAttribute("data-state", "collapsed");
    expect(aside.offsetHeight).toBe(60);
    expect(within(aside).queryByText(/'s kit$/)).toBeNull();
    expect(within(aside).getAllByRole("button")).toHaveLength(2);
  },
};

export const ScaledAncestor: Story = {
  name: "StickyHeader — right inside a scaled frame",
  render: () => (
    <Page style={{ transform: "scale(0.75)" }}>
      <KitStrip name="Maya Chen" address="kit.example/maya" />
    </Page>
  ),
  play: async ({ canvas }) => {
    const scroller = canvas.getByTestId("scroller");
    const aside = header(canvas);
    await waitFor(() => expect(getComputedStyle(aside).position).toBe("sticky"));
    const travel = travelOf(aside);
    // Layout pixels: the scaled box doesn't shift the collapse point.
    scroller.scrollTop = travel - 20;
    await frames(4);
    expect(aside).toHaveAttribute("data-state", "expanded");
    scroller.scrollTop = travel + 10;
    await waitFor(() => expect(aside).toHaveAttribute("data-state", "collapsed"));
  },
};

export const DarkCollapsed: Story = {
  name: "StickyHeader — dark, collapsed (axe)",
  globals: { theme: "dark" },
  render: () => <Recorded />,
  play: async ({ canvas }) => {
    const scroller = canvas.getByTestId("scroller");
    const aside = header(canvas);
    await waitFor(() => expect(getComputedStyle(aside).position).toBe("sticky"));
    scroller.scrollTop = travelOf(aside) + 40;
    await waitFor(() => expect(aside).toHaveAttribute("data-state", "collapsed"));
    await new Promise((resolve) => setTimeout(resolve, 300));
  },
};
