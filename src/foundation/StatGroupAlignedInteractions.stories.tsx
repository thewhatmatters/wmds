import type { Meta, StoryObj } from "@storybook/react-vite";
import { Info } from "lucide-react";
import { expect, waitFor } from "storybook/test";
import { IconButton } from "../components/atoms/IconButton/IconButton";
import { Stat } from "../components/molecules/Stat/Stat";

const meta = {
  title: "Internal/Interactions/Stat group aligned",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const phoneViewports = {
  phone390: { name: "390", styles: { width: "390px", height: "844px" }, type: "mobile" as const },
  phone320: { name: "320", styles: { width: "320px", height: "640px" }, type: "mobile" as const },
};

const at = (width: 390 | 320) => ({
  globals: { viewport: { value: `phone${width}`, isRotated: false } },
  parameters: { viewport: { options: phoneViewports } },
});

function MetricInfo({ name }: { name: string }) {
  return <IconButton role="ghost" size="sm" icon={<Info strokeWidth={2} />} aria-label={`About ${name}`} />;
}

/** A small account's row: no tabs, four plain tiles. */
function Row({ actions, aligned = true }: { actions: boolean; aligned?: boolean }) {
  return (
    <div>
      <Stat.Group aria-label="Insights metrics" aligned={aligned}>
        <Stat
          label="Daily reach, 30 days"
          value="1,204"
          detail="Nov 17 to Dec 16"
          action={actions ? <MetricInfo name="daily reach" /> : undefined}
        />
        <Stat label="Followers" value="86" action={actions ? <MetricInfo name="followers" /> : undefined} />
        <Stat
          label="Typical reach across every post, story and reel"
          value="140"
          action={actions ? <MetricInfo name="typical reach" /> : undefined}
        />
        <Stat label="Engagement" value="6.1%" />
      </Stat.Group>
    </div>
  );
}

async function expectRowsLineUp(canvasElement: HTMLElement, values: [string, string][]) {
  const top = (text: string) =>
    [...canvasElement.querySelectorAll("p, span, div")]
      .find((element) => element.textContent === text && element.children.length === 0)!
      .getBoundingClientRect().top;
  await waitFor(() => {
    for (const [a, b] of values) expect(Math.abs(top(a) - top(b))).toBeLessThan(1);
  });
}

function labelOf(canvasElement: HTMLElement, text: string): HTMLElement {
  return [...canvasElement.querySelectorAll<HTMLElement>("[data-stat-label-row] > span")].find((span) =>
    span.textContent?.startsWith(text),
  )!;
}

/** The same row as tabs, for comparison: the layout an aligned row matches. */
function TabRow() {
  return (
    <Stat.Group aria-label="Insights metrics as tabs" value="reach" onValueChange={() => undefined}>
      <Stat.Tab tabValue="reach" label="Daily reach, 30 days" value="1,204" action={<MetricInfo name="daily reach tab" />} />
      <Stat.Tab tabValue="followers" label="Followers" value="86" action={<MetricInfo name="followers tab" />} />
    </Stat.Group>
  );
}

/**
 * 390 with actions: values line up per row, labels stop at two lines, and a label gets the same width as
 * in a row with tabs (the action overhangs instead of taking label room).
 */
export const At390WithActions: Story = {
  ...at(390),
  render: () => (
    <div className="flex flex-col gap-6">
      <Row actions />
      <TabRow />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(window.innerWidth).toBe(390);
    const [plain, tabs] = [...canvasElement.querySelectorAll<HTMLElement>("[role='group']")];
    await expectRowsLineUp(plain!, [["1,204", "86"], ["140", "6.1%"]]);
    const width = (root: HTMLElement) => labelOf(root, "Daily reach").getBoundingClientRect().width;
    await waitFor(() => expect(Math.abs(width(plain!) - width(tabs!))).toBeLessThan(0.5));
    await expect(getComputedStyle(labelOf(plain!, "Typical reach")).webkitLineClamp).toBe("2");
    await expect(plain!.querySelectorAll("button")).toHaveLength(3);
  },
};

/** 320 with actions: the long labels wrap, and the values still line up per row. */
export const At320WithActions: Story = {
  ...at(320),
  render: () => <Row actions />,
  play: async ({ canvasElement }) => {
    await expect(window.innerWidth).toBe(320);
    await expectRowsLineUp(canvasElement, [["1,204", "86"], ["140", "6.1%"]]);
    await expect(getComputedStyle(labelOf(canvasElement, "Typical reach")).webkitLineClamp).toBe("2");
  },
};

/** Without actions: values line up per row. */
export const At390WithoutActions: Story = {
  ...at(390),
  render: () => <Row actions={false} />,
  play: async ({ canvasElement }) => {
    await expect(window.innerWidth).toBe(390);
    await expectRowsLineUp(canvasElement, [["1,204", "86"], ["140", "6.1%"]]);
  },
};

export const At320WithoutActions: Story = {
  ...at(320),
  render: () => <Row actions={false} />,
  play: async ({ canvasElement }) => {
    await expect(window.innerWidth).toBe(320);
    await expectRowsLineUp(canvasElement, [["1,204", "86"], ["140", "6.1%"]]);
  },
};

/** Without `aligned`, a row without tabs is laid out as before (no shared label rows, no clamp). */
export const DefaultUnchanged: Story = {
  ...at(390),
  render: () => <Row actions aligned={false} />,
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("[data-stat-label-row]")).toBeNull();
  },
};
