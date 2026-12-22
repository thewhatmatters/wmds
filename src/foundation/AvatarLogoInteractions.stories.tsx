import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Avatar } from "../components/atoms/Avatar/Avatar";

/** Avatar `logo`: the mask, its box, the failed-file fallback. Run via `npm run test:interactions`. */
const meta = {
  title: "Internal/Interactions/Avatar logo",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const logo = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2 22 20H2z" fill="#e11d48"/></svg>',
)}`;

export const LogoMask: Story = {
  name: "logo: a mask in the text colour, 22px in 32px and 16px in 24px; a failed file shows the initials",
  render: () => (
    <div className="flex gap-4">
      <span data-testid="smd">
        <Avatar name="Pine Studio" logo={logo} size="smd" appearance="filled" />
      </span>
      <span data-testid="sm">
        <Avatar name="Pine Studio" logo={logo} size="sm" appearance="filled" />
      </span>
      <span data-testid="failed">
        <Avatar name="Pine Studio" logo="/logos/missing-file.svg" size="smd" appearance="filled" />
      </span>
      <span data-testid="ring">
        <Avatar name="Pine Studio" logo={logo} size="smd" />
      </span>
      <span data-testid="photo">
        <Avatar name="Pine Studio" logo={logo} src={logo} size="smd" appearance="filled" />
      </span>
    </div>
  ),
  play: async ({ canvas }) => {
    const mark = (id: string) => canvas.getByTestId(id).querySelector<HTMLElement>("[data-logo]");
    await waitFor(() => expect(mark("smd")?.dataset.logo).toBe(""));
    await waitFor(() => expect(mark("sm")?.dataset.logo).toBe(""));

    for (const [id, box] of [
      ["smd", 22],
      ["sm", 16],
    ] as const) {
      const shell = mark(id)!;
      await expect(shell).toHaveAttribute("role", "img");
      await expect(shell).toHaveAccessibleName("Pine Studio");
      const glyph = shell.firstElementChild as HTMLElement;
      const rect = glyph.getBoundingClientRect();
      await expect(rect.width).toBe(box);
      await expect(rect.height).toBe(box);
      const style = getComputedStyle(glyph);
      // The mask paints the text colour; the file's own red never shows.
      await expect(style.maskImage || style.webkitMaskImage).toContain("data:image/svg+xml");
      await expect(style.backgroundColor).toBe(getComputedStyle(glyph).color);
      await expect(style.backgroundColor).not.toBe("rgb(225, 29, 72)");
      // Centred in the circle.
      const circle = shell.getBoundingClientRect();
      await expect(rect.left - circle.left).toBeCloseTo(circle.right - rect.right, 0);
      await expect(rect.top - circle.top).toBeCloseTo(circle.bottom - rect.bottom, 0);
    }

    // A file that fails: the initials, at the filled size.
    await waitFor(() => expect(canvas.getByTestId("failed").textContent).toBe("PS"));
    await expect(canvas.getByTestId("failed").querySelector("[data-logo]")).toBeNull();
    const initials = canvas.getByTestId("failed").querySelector('[aria-hidden="true"]') as HTMLElement;
    await expect(getComputedStyle(initials).fontSize).toBe("12px");

    // Ring appearance and a photo ignore `logo`.
    await expect(canvas.getByTestId("ring").querySelector("[data-logo]")).toBeNull();
    await expect(canvas.getByTestId("ring").textContent).toBe("PS");
    await expect(canvas.getByTestId("photo").querySelector("img")).not.toBeNull();
    await expect(canvas.getByTestId("photo").querySelector("[data-logo]")).toBeNull();
  },
};

export const RingInside: Story = {
  name: "ring: the hairline is inside the named size at every size",
  render: () => (
    <div className="flex items-center gap-4" data-testid="row">
      {(["xsm", "sm", "smd", "md", "lg", "xl"] as const).map((size) => (
        <Avatar key={size} name="Ana Thomas" size={size} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const marks = canvas.getByTestId("row").querySelectorAll<HTMLElement>('[role="img"]');
    await expect(marks).toHaveLength(6);
    for (const mark of marks) {
      const shadow = getComputedStyle(mark).boxShadow;
      // The 1px ring is inset: nothing is drawn outside the named size.
      await expect(shadow).toMatch(/inset/);
      await expect(mark.getBoundingClientRect().width).toBe(mark.parentElement!.getBoundingClientRect().width);
    }
  },
};
