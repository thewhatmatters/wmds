import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Tooltip } from "../components/atoms/Tooltip/Tooltip";
import { HoverCard } from "../components/organisms/HoverCard/HoverCard";
import { Popover } from "../components/organisms/Popover/Popover";
import { Toaster, toast } from "../components/organisms/Toast/Toast";

/**
 * What floats beside something stays beside it while that moves, on every frame, also under the reduced-motion rule of an
 * app. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Floating surfaces stay in place",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, layout: "fullscreen", wmdsLayout: "padded" },
  globals: { viewport: { value: "desktop", isRotated: false } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The rule an app's reduced-motion CSS has (`global.css` here): no element names a property, so each one eases all of
 * them for 0.01ms, and a box is drawn one frame where it was.
 */
function reducedMotionRule() {
  const style = document.createElement("style");
  style.textContent = "*, *::before, *::after { transition-duration: 0.01ms !important; }";
  document.head.append(style);
  return () => style.remove();
}

/** The thing in the middle of a box that scrolls: the floating part is outside the box, so it must follow. */
const Scroller = ({ children }: { children: ReactNode }) => (
  <div data-scroller="" className="h-96 w-full overflow-y-auto">
    <div className="flex justify-center py-80">{children}</div>
  </div>
);

const TooltipPage = () => (
  <Scroller>
    <Tooltip open>
      <Tooltip.Trigger render={<Button data-by="">Reach</Button>} />
      <Tooltip.Content>Accounts reached</Tooltip.Content>
    </Tooltip>
  </Scroller>
);
const PopoverPage = () => (
  <Scroller>
    <Popover defaultOpen>
      <Popover.Trigger render={<Button data-by="">Share</Button>} />
      <Popover.Content title="Share">Your kit link.</Popover.Content>
    </Popover>
  </Scroller>
);
const HoverCardPage = () => (
  <Scroller>
    <HoverCard defaultOpen>
      <HoverCard.Trigger render={<Button data-by="">Top post</Button>} />
      <HoverCard.Content aria-label="Top post">One pot, four dinners.</HoverCard.Content>
    </HoverCard>
  </Scroller>
);
function ToastPage() {
  const [bar, setBar] = useState<HTMLElement | null>(null);
  return (
    <>
      <Scroller>
        <div ref={setBar} data-by="" className="h-16 w-80 rounded-lg border border-border bg-surface" />
      </Scroller>
      <Toaster shape="pill" above={bar} />
    </>
  );
}

const nextFrame = () => new Promise(requestAnimationFrame);

/** From the thing to the floating part, and to the tooltip's arrow. */
function between(selector: string) {
  const by = document.querySelector("[data-by]")!.getBoundingClientRect();
  return [...document.querySelectorAll(selector)].map((part) => {
    const box = part.getBoundingClientRect();
    return [box.left - by.left, box.top - by.top];
  });
}

/** Scrolls in steps, and after each frame that is drawn measures how far the part is from where it was beside the thing. */
async function staysBeside(selector: string) {
  await waitFor(() => expect(document.querySelector(selector)).not.toBeNull());
  // It has come in and stands still.
  let last = "";
  await waitFor(async () => {
    const now = JSON.stringify(between(selector));
    const same = now === last;
    last = now;
    await nextFrame();
    expect(same).toBe(true);
  });
  for (let frame = 0; frame < 30; frame += 1) await nextFrame();
  const rest = between(selector);
  const scroller = document.querySelector("[data-scroller]")!;
  const off: number[] = [];
  for (const top of [40, 90, 60, 130, 100]) {
    scroller.scrollTop = 160 + top;
    let furthest = 0;
    for (let frame = 0; frame < 4; frame += 1) {
      await nextFrame();
      await new Promise((resolve) => setTimeout(resolve));
      between(selector).forEach(([x, y], part) => {
        furthest = Math.max(furthest, Math.abs(x - rest[part][0]), Math.abs(y - rest[part][1]));
      });
    }
    off.push(Math.round(furthest * 10) / 10);
  }
  await expect(Math.max(...off), `px off its place, per move: ${off.join(", ")}`).toBeLessThanOrEqual(1);
}

const check = (selector: string): Story["play"] => async () => {
  document.querySelector("[data-scroller]")!.scrollTop = 160;
  await staysBeside(selector);
};
const reduced = (story: Story): Story => ({ ...story, beforeEach: reducedMotionRule });

export const TooltipMoves: Story = { render: () => <TooltipPage />, play: check("[role=tooltip], [role=tooltip] > :first-child") };
export const TooltipMovesReduced: Story = reduced(TooltipMoves);
export const PopoverMoves: Story = { render: () => <PopoverPage />, play: check("[role=dialog]") };
export const PopoverMovesReduced: Story = reduced(PopoverMoves);
export const HoverCardMoves: Story = { render: () => <HoverCardPage />, play: check("[role=dialog]") };
export const HoverCardMovesReduced: Story = reduced(HoverCardMoves);
export const ToastMoves: Story = {
  render: () => <ToastPage />,
  play: async (context) => {
    document.querySelector("[data-scroller]")!.scrollTop = 160;
    const id = toast.add({ title: "Kit saved", duration: null });
    try {
      await waitFor(() => expect(document.querySelector("section[data-place=shown] li")).not.toBeNull());
      await check("section[data-place=shown] li")!(context);
    } finally {
      toast.dismiss(id);
    }
  },
};
export const ToastMovesReduced: Story = reduced(ToastMoves);
