import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { QrCode } from "./QrCode";
import { qrSampleLong, qrSampleShort } from "./qrCodeSamples";

/**
 * Browser interaction tests for QrCode — run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/QrCode",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const rgb = (element: Element, property: "fill") => getComputedStyle(element)[property];

export const DarkOnWhiteInEveryTheme: Story = {
  name: "the code is dark on white with its quiet zone in light, dark and scoped themes",
  render: () => (
    <div className="flex gap-4">
      {(["light", "dark", "studio", "report", "paper"] as const).map((theme) => (
        <div key={theme} data-theme={theme === "light" ? undefined : theme} className="bg-body p-4 text-fg">
          <QrCode modules={qrSampleShort} label={`Code on ${theme}`} size={132} />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const theme of ["light", "dark", "studio", "report", "paper"]) {
      const code = canvas.getByRole("img", { name: `Code on ${theme}` });
      expect(code.tagName.toLowerCase()).toBe("svg");
      const field = code.querySelector("rect")!;
      const modules = code.querySelector("path")!;
      expect(rgb(field, "fill")).toBe("rgb(255, 255, 255)");
      expect(rgb(modules, "fill")).toBe("rgb(0, 0, 0)");
      // 25 modules plus 4 on each side: the viewBox is 33 units, drawn at 132px — 4px a module.
      expect(code.getAttribute("viewBox")).toBe("0 0 33 33");
      expect(code.getBoundingClientRect().width).toBe(132);
      expect(code.getBoundingClientRect().height).toBe(132);
      // The first dark module (the finder's corner) starts after the quiet zone.
      expect(modules.getAttribute("d")?.startsWith("M4 4h7")).toBe(true);
    }
  },
};

export const SizeAndQuietZone: Story = {
  name: "size sets the drawn box, fill takes the container width, quietZone widens the margin",
  render: () => (
    <div className="flex items-start gap-4">
      <QrCode modules={qrSampleLong} label="Long code" size={180} quietZone={2} />
      <div className="w-[300px]">
        <QrCode modules={qrSampleShort} label="Filled code" size="fill" />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const long = canvas.getByRole("img", { name: "Long code" });
    expect(long.getAttribute("viewBox")).toBe("0 0 41 41");
    expect(long.getBoundingClientRect().width).toBe(180);
    const filled = canvas.getByRole("img", { name: "Filled code" });
    const box = filled.getBoundingClientRect();
    expect(box.width).toBe(300);
    expect(box.height).toBe(300);
    // Crisp module edges, and no theme or forced-colours repaint.
    expect(filled.getAttribute("shape-rendering")).toBe("crispEdges");
    // An engine without forced colours (WebKit) doesn't know the property and never repaints; the others say "none".
    const adjust = getComputedStyle(filled).getPropertyValue("forced-color-adjust");
    expect(adjust).toBe(CSS.supports("forced-color-adjust", "none") ? "none" : "");
    expect(filled.getAttribute("class")).toContain("[forced-color-adjust:none]");
  },
};
