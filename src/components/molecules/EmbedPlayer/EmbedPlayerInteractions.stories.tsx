import type { Meta, StoryObj } from "@storybook/react-vite";
import { StrictMode, useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { LinkedVideos } from "../../../storybook/LinkedVideosExample";
import { EmbedPlayer, type EmbedPlayerProps } from "./EmbedPlayer";

/** Browser interaction tests for EmbedPlayer — run via `npm run test:interactions`, and in WebKit with `npm run check:embed-webkit`. */
const page = "/sample/embed-player.html";
const still = "/sample/still-wide.svg";

let change: (next: Partial<EmbedPlayerProps> | null) => void = () => {};
/** An address no earlier test asked for, so the browser's list of requests says something. */
let addresses = 0;
const newAddress = () => `${page}?test=${(addresses += 1)}-${Date.now()}`;

/** One player the test can give new props; `null` takes it off the page. */
function Stage({ box, ...first }: Partial<EmbedPlayerProps> & { box?: { width: number; height?: number } }) {
  const [props, setProps] = useState<Partial<EmbedPlayerProps> | null>(first);
  change = (next) => setProps((last) => (next == null ? null : { ...last, ...next }));
  return (
    <StrictMode>
      <button type="button">Next video</button>
      <div style={box ?? { width: 480 }} data-testid="place">
        {props == null ? null : <EmbedPlayer title="One pot" poster={still} {...props} />}
      </div>
      <button type="button">After</button>
    </StrictMode>
  );
}

const meta = {
  title: "Internal/Interactions/EmbedPlayer",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const later = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const iframeOf = (root: ParentNode) => root.querySelector("iframe");
const frameOf = (root: ParentNode) => root.querySelector<HTMLElement>('[data-slot="frame"]')!;
const requestsFor = (address: string) => performance.getEntriesByType("resource").filter((entry) => entry.name.endsWith(address)).length;
const playName = "Play video: One pot";
/** The stand-in page is ours, so the test can look inside. */
const arrived = (root: ParentNode) =>
  waitFor(() => expect(iframeOf(root)?.contentDocument?.querySelector("button")?.textContent).toBe("Pause"), { timeout: 5000 });

const first = newAddress();
export const NothingBeforeThePress: Story = {
  name: "asks for nothing before the press; then the player alone, with the focus",
  render: () => <Stage src={first} allow="autoplay; fullscreen" />,
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", { name: playName });
    expect(button).toHaveTextContent("Play video");
    await userEvent.hover(button);
    button.focus();
    await later(300);
    expect(iframeOf(document)).toBeNull();
    expect(requestsFor(first)).toBe(0);
    expect(document.documentElement.outerHTML).not.toContain(first);

    await userEvent.click(button);
    const iframe = iframeOf(canvasElement)!;
    expect(iframe).toHaveAttribute("src", first);
    expect(iframe).toHaveAttribute("title", "One pot");
    expect(iframe).toHaveAttribute("allow", "autoplay; fullscreen");
    expect(iframe).toHaveAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    expect(iframe).toHaveFocus();
    await arrived(canvasElement);
    expect(iframe).toHaveFocus();
    expect(iframeOf(canvasElement)).toBe(iframe);
    expect(canvasElement.querySelectorAll("iframe")).toHaveLength(1);

    // Nothing of ours is left, or over it.
    expect(frameOf(canvasElement).children).toHaveLength(1);
    const { left, top, width, height } = frameOf(canvasElement).getBoundingClientRect();
    for (const x of [0.05, 0.5, 0.95])
      for (const y of [0.1, 0.5, 0.9]) expect(document.elementFromPoint(left + width * x, top + height * y)).toBe(iframe);
    expect(iframe.getBoundingClientRect().width).toBe(width);
    expect(iframe.getBoundingClientRect().height).toBe(height);
  },
};

export const Keyboard: Story = {
  name: "Enter and Space play",
  render: () => <Stage src={newAddress()} />,
  play: async ({ canvas, canvasElement }) => {
    for (const key of ["{Enter}", " "]) {
      change({ src: newAddress() });
      const button = await canvas.findByRole("button", { name: playName });
      button.focus();
      await userEvent.keyboard(key);
      await waitFor(() => expect(iframeOf(canvasElement)).toHaveFocus());
    }
  },
};

export const NewAddress: Story = {
  name: "a new address brings the still back, and so does the old one",
  render: () => <Stage src={`${page}?a`} />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: playName }));
    await arrived(canvasElement);
    // The player had the focus: it goes to the button.
    change({ src: `${page}?b`, title: "Two pots" });
    await waitFor(() => expect(iframeOf(canvasElement)).toBeNull());
    expect(canvas.getByRole("button", { name: "Play video: Two pots" })).toHaveFocus();
    change({ src: `${page}?a`, title: "One pot" });
    await waitFor(() => expect(canvas.getByRole("button", { name: playName })).toBeVisible());
    expect(iframeOf(canvasElement)).toBeNull();

    // Someone pressed Next: the focus stays there.
    await userEvent.click(canvas.getByRole("button", { name: playName }));
    const next = canvas.getByRole("button", { name: "Next video" });
    next.focus();
    change({ src: `${page}?b` });
    await waitFor(() => expect(iframeOf(canvasElement)).toBeNull());
    expect(next).toHaveFocus();

    // Other props don't start the player again.
    await userEvent.click(canvas.getByRole("button", { name: playName }));
    const iframe = iframeOf(canvasElement);
    change({ poster: "/sample/media-room.svg", title: "Three pots" });
    await waitFor(() => expect(iframe).toHaveAttribute("title", "Three pots"));
    expect(iframeOf(canvasElement)).toBe(iframe);

    // No address any more, then gone.
    iframe!.focus();
    change({ src: undefined });
    await waitFor(() => expect(iframeOf(canvasElement)).toBeNull());
    expect(frameOf(canvasElement)).toHaveFocus();
    change({ src: `${page}?c` });
    await userEvent.click(await canvas.findByRole("button", { name: /^Play video/ }));
    change(null);
    await waitFor(() => expect(iframeOf(document)).toBeNull());
  },
};

export const NoAddress: Story = {
  name: "without an address: the whole still, and nothing on it",
  render: () => <Stage ratio={9 / 16} />,
  play: async ({ canvas, canvasElement }) => {
    // A wide still in an upright frame: whole all the same.
    const image = canvas.getByRole("img", { name: "One pot" });
    expect(getComputedStyle(image).objectFit).toBe("contain");
    expect(frameOf(canvasElement).children).toHaveLength(1);
    expect(within(canvas.getByTestId("place")).queryByRole("button")).toBeNull();
    canvas.getByRole("button", { name: "Next video" }).focus();
    await userEvent.tab();
    expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();
    change({ src: newAddress() });
    await canvas.findByRole("button", { name: playName });
  },
};

const sizes = [
  // place, ratio, fit, the still, the player
  [{ width: 496, height: 594 }, 9 / 16, "box", [334.1, 594], [334.1, 594]],
  [{ width: 358, height: 523 }, 9 / 16, "box", [294.2, 523], [294.2, 523]],
  [{ width: 288, height: 352 }, 9 / 16, "box", [198, 352], [200, 352]],
  [{ width: 325, height: 242 }, 9 / 16, "box", [136.1, 242], [200, 242]],
  [{ width: 325, height: 312 }, 9 / 16, "box", [175.5, 312], [200, 312]],
  [{ width: 180, height: 300 }, 9 / 16, "box", [168.8, 300], [180, 300]],
  [{ width: 496, height: 594 }, 16 / 9, "box", [496, 279], [496, 279]],
  [{ width: 288, height: 352 }, 16 / 9, "box", [288, 162], [288, 200]],
  [{ width: 496 }, 16 / 9, "width", [496, 279], [496, 279]],
  [{ width: 358 }, 16 / 9, "width", [358, 201.4], [358, 201.4]],
  [{ width: 288 }, 16 / 9, "width", [288, 162], [288, 200]],
] as const;

export const Sizes: Story = {
  name: "whole in its place, and a player with a side under 200px grows to 200px, in the middle, or to the room there is",
  render: () => (
    <div className="grid gap-4">
      {sizes.map(([place, ratio, fit], index) => (
        <div key={index} style={place} data-testid="place">
          <EmbedPlayer title={String(index)} src={page} poster={still} ratio={ratio} fit={fit} />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const places = canvas.getAllByTestId("place");
    for (const [index, [, , , stillSize, playerSize]] of sizes.entries()) {
      const place = places[index];
      const is = ([width, height]: readonly [number, number], what: string) => {
        const box = frameOf(place).getBoundingClientRect();
        expect(Math.abs(box.width - width), `${what} ${index} is ${box.width} wide`).toBeLessThan(0.6);
        expect(Math.abs(box.height - height), `${what} ${index} is ${box.height} high`).toBeLessThan(0.6);
        const around = place.getBoundingClientRect();
        expect(Math.abs(box.left + box.right - around.left - around.right)).toBeLessThan(1);
        expect(Math.abs(box.top + box.bottom - around.top - around.bottom)).toBeLessThan(1);
      };
      is(stillSize, "still");
      await userEvent.click(within(place).getByRole("button"));
      is(playerSize, "player");
    }
  },
};

export const NoStill: Story = {
  name: "no still, or one that fails: the frame and the button, no broken picture",
  render: () => <Stage src={page} poster="/sample/not-there.jpg" />,
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector("img")).toBeNull());
    expect(frameOf(canvasElement).getBoundingClientRect().height).toBe(270);
    expect(canvas.getByRole("button", { name: playName })).toBeVisible();
    change({ src: undefined });
    expect(await canvas.findByRole("img", { name: "One pot" })).toBeInTheDocument();
    change({ poster: still });
    await waitFor(() => expect(canvasElement.querySelector("img")).not.toBeNull());
  },
};

const grounds = [
  // fit, ratio, still
  ["box", 9 / 16, "/sample/still-upright.svg"],
  ["box", 9 / 16, still],
  ["box", 9 / 16, undefined],
  ["width", 16 / 9, "/sample/still-upright.svg"],
  ["width", 16 / 9, still],
  ["width", 16 / 9, undefined],
] as const;

export const OneGrey: Story = {
  name: "ground={false} in a box with its own grey: one grey everywhere; by default the frame has the grey",
  render: () => (
    <div className="flex flex-wrap gap-4">
      {[false, undefined].map((ground) =>
        grounds.map(([fit, ratio, poster], index) => (
          <div key={`${ground}-${index}`} className="grid h-[300px] w-[240px] items-center bg-neutral" data-testid="place">
            <EmbedPlayer title={String(index)} src={page} poster={poster} ratio={ratio} fit={fit} ground={ground} />
          </div>
        )),
      )}
    </div>
  ),
  play: async ({ canvas }) => {
    const grey = (element: Element) => getComputedStyle(element).backgroundColor;
    for (const [index, place] of canvas.getAllByTestId("place").entries()) {
      place.scrollIntoView({ block: "center" });
      const box = place.getBoundingClientRect();
      const frame = frameOf(place).getBoundingClientRect();
      /** Every ground of ours at a point, one on top of the other. */
      const at = (x: number, y: number) =>
        document
          .elementsFromPoint(x, y)
          .filter((element) => place.contains(element) && grey(element) !== "rgba(0, 0, 0, 0)")
          .map(grey);
      const middle = box.left + box.width / 2;
      const inFrame = at(middle, frame.top + 6);
      const beside = at(frame.left + 6, frame.top + frame.height / 2);
      const outside = [at(box.left + 2, box.top + 2), at(box.right - 2, box.bottom - 2)];
      const own = index < grounds.length ? [] : [grey(place)];
      for (const point of outside) expect(point).toEqual([grey(place)]);
      expect(inFrame, `in frame ${index}`).toEqual([grey(place), ...own]);
      expect(beside, `beside the picture ${index}`).toEqual([grey(place), ...own]);
    }
  },
};

export const FocusRingAndLargeText: Story = {
  name: "the focus ring lies inside the pill; at 200% text the button stays on the still",
  render: () => (
    <div className="flex gap-4">
      {([[272, 16 / 9], [136, 9 / 16], [136, 16 / 9]] as const).map(([width, ratio], index) => (
        <div key={index} style={{ width }}>
          <EmbedPlayer title={String(index)} src={page} poster={still} ratio={ratio} />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    try {
      for (const size of ["100%", "200%"]) {
        root.style.fontSize = size;
        await later(150);
        const frames = canvasElement.querySelectorAll('[data-slot="frame"]');
        canvas.getAllByRole("button").forEach((button, index) => {
          const box = button.getBoundingClientRect();
          const frame = frames[index].getBoundingClientRect();
          expect(box.left).toBeGreaterThanOrEqual(frame.left + 9);
          expect(box.right).toBeLessThanOrEqual(frame.right - 9);
          expect(box.top).toBeGreaterThanOrEqual(frame.top + 9);
          expect(box.bottom).toBeLessThanOrEqual(frame.bottom - 9);
          expect(box.height).toBeGreaterThanOrEqual(44);
          expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth + 1);
        });
      }
    } finally {
      root.style.fontSize = before;
    }
    const [button] = canvas.getAllByRole("button");
    await userEvent.keyboard("{Shift}");
    button.focus();
    const style = getComputedStyle(button);
    expect(style.outlineStyle).toBe("solid");
    expect(style.outlineWidth).toBe("2px");
    expect(style.outlineOffset).toBe("-4px");
  },
};

const videos = [
  { id: "a", title: "Wide", picture: still, playerSrc: `${page}?dialog=a`, href: page },
  { id: "b", title: "Upright", picture: still, upright: true, playerSrc: `${page}?dialog=b`, href: page },
  { id: "c", title: "Not here", picture: still, playerSrc: null, href: page },
];

export const InADialog: Story = {
  name: "in the dialog: moving on and closing remove the player",
  render: function InADialogRender() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          Open
        </button>
        <LinkedVideos videos={videos} site="Acme" open={open} onOpenChange={setOpen} />
      </>
    );
  },
  play: async ({ canvas }) => {
    const body = within(document.body);
    await userEvent.click(canvas.getByRole("button", { name: "Open" }));
    await userEvent.click(await body.findByRole("button", { name: "Play video: Wide" }));
    await arrived(document);
    expect(iframeOf(document)).toHaveFocus();
    const next = body.getByRole("button", { name: "Next video" });
    await userEvent.click(next);
    await waitFor(() => expect(iframeOf(document)).toBeNull());
    expect(body.getByRole("button", { name: "Play video: Upright" })).toBeVisible();
    await userEvent.click(next);
    expect(await body.findByRole("link", { name: /^Watch on Acme/ })).toBeVisible();
    expect(document.querySelector('[data-embed-player] button, [data-embed-player] a')).toBeNull();
    await userEvent.click(body.getByRole("button", { name: "Previous video" }));
    await userEvent.click(await body.findByRole("button", { name: "Play video: Upright" }));
    await arrived(document);
    await userEvent.click(body.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(iframeOf(document)).toBeNull());
    await waitFor(() => expect(canvas.getByRole("button", { name: "Open" })).toHaveFocus());
  },
};
