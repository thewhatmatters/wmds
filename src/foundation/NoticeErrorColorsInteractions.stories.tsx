import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import { expect } from "storybook/test";
import { Band } from "../components/atoms/Band/Band";
import { TextLink } from "../components/atoms/TextLink/TextLink";
import { Notice } from "../components/molecules/Notice/Notice";
import { inForcedColors } from "../storybook/inForcedColors";

/** The error Notice's colours, with and without the app's variables. Run via `npm run test:interactions`. */
const meta = {
  title: "Internal/Interactions/Notice error colours",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** The fill and the copy as they were before the variables (0.11.10), beside the notice, so both read the same theme. */
const before: CSSProperties = {
  backgroundColor: "color-mix(in srgb, var(--color-error) 10%, var(--color-background-surface))",
};

/** The link is beside the copy, in the action. */
function Pair() {
  return (
    <div data-pair="">
      <Notice tone="error" title="Sync failed" action={<TextLink href="#check">Check it</TextLink>}>
        Your numbers are from yesterday.
      </Notice>
      <div data-before="" style={before}>
        <span className="text-muted">Your numbers are from yesterday.</span>
        <span className="text-fg underline decoration-solid decoration-border-emphasized underline-offset-4">Check it</span>
      </div>
    </div>
  );
}

const themes = ["light", "dark", "soft", "paper", "studio", "report", "pitchkit"];
const bands = ["default", "inverse", "field"] as const;

/** A link's underline: its colour, line, thickness and distance. */
function underline(link: Element) {
  const { textDecorationColor, textDecorationLine, textDecorationStyle, textDecorationThickness, textUnderlineOffset } = getComputedStyle(link);
  return [textDecorationColor, textDecorationLine, textDecorationStyle, textDecorationThickness, textUnderlineOffset];
}

function colors(pair: Element) {
  const notice = pair.querySelector("[data-tone='error']")!;
  const old = pair.querySelector("[data-before]")!;
  const copy = [...notice.querySelectorAll("div")].find((node) => node.childElementCount === 0 && node.textContent !== "")!;
  return {
    now: [getComputedStyle(notice).backgroundColor, getComputedStyle(copy).color],
    then: [getComputedStyle(old).backgroundColor, getComputedStyle(old.firstElementChild!).color],
  };
}

async function sameAsBefore(root: Element) {
  const pairs = root.querySelectorAll("[data-pair]");
  await expect(pairs.length).toBe(themes.length + bands.length);
  for (const pair of pairs) {
    const { now, then } = colors(pair);
    await expect(now).toEqual(then);
    await expect(underline(pair.querySelector("a")!)).toEqual(underline(pair.querySelector("[data-before] .underline")!));
  }
}

/** Without the variables: today's fill, copy and underline in every theme, on every Band tone and in forced colours. */
export const DefaultUnchanged: Story = {
  render: () => (
    <div>
      {themes.map((theme) => (
        <div key={theme} data-theme={theme}>
          <Pair />
        </div>
      ))}
      {bands.map((tone) => (
        <Band key={tone} tone={tone}>
          <Pair />
        </Band>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await sameAsBefore(canvasElement);
    const [light] = canvasElement.querySelectorAll("[data-theme='light'] [data-pair]");
    const [dark] = canvasElement.querySelectorAll("[data-theme='dark'] [data-pair]");
    // #f6e7e9 with #404040, and #3c3636 with #b3b3b3.
    await expect(colors(light).now).toEqual(["color(srgb 0.964706 0.904706 0.91451)", "rgb(64, 64, 64)"]);
    await expect(colors(dark).now).toEqual(["color(srgb 0.234118 0.211765 0.209804)", "rgb(179, 179, 179)"]);
    await inForcedColors(() => sameAsBefore(canvasElement));
  },
};

/** With them: the app's fill, copy and underline on the error tone, in each theme's own values; the title, other tones and other links stay. */
export const AppVariables: Story = {
  render: () => (
    <div>
      {(["light", "dark"] as const).map((theme) => (
        <div
          key={theme}
          data-theme={theme}
          className="bg-surface text-fg"
          style={
            {
              "--notice-error-ground": "var(--color-error-muted)",
              "--notice-error-underline": "currentColor",
              "--notice-error-body": theme === "dark" ? "var(--color-text-primary)" : undefined,
            } as CSSProperties
          }
        >
          <Pair />
          <Notice tone="warning" title="Not connected" action={<TextLink href="#connect">Connect</TextLink>}>
            Connect Instagram.
          </Notice>
          <TextLink href="#page">On the page</TextLink>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const look = (theme: string) => {
      const scope = canvasElement.querySelector(`[data-theme='${theme}']`)!;
      const warning = getComputedStyle(scope.querySelector("[data-tone='warning']")!).backgroundColor;
      return { error: colors(scope.querySelector("[data-pair]")!).now, warning };
    };
    const light = look("light");
    const dark = look("dark");
    await expect(light.error).toEqual(["rgb(250, 206, 203)", "rgb(64, 64, 64)"]);
    await expect(dark.error).toEqual(["rgba(255, 158, 151, 0.24)", "rgb(250, 250, 250)"]);
    await expect([light.error[0], dark.error[0]]).not.toContain(light.warning);
    for (const theme of ["light", "dark"]) {
      const scope = canvasElement.querySelector(`[data-theme='${theme}']`)!;
      const usual = underline(scope.querySelector("[data-before] .underline")!);
      const link = scope.querySelector("[data-tone='error'] a")!;
      await expect(underline(link)).toEqual([getComputedStyle(link).color, ...usual.slice(1)]);
      await expect(usual[0]).not.toBe(getComputedStyle(link).color);
      for (const other of scope.querySelectorAll("[data-tone='warning'] a, a[href='#page']")) await expect(underline(other)).toEqual(usual);
    }
  },
};
