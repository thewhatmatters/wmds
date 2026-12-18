import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Info } from "lucide-react";
import { expect, userEvent, waitFor } from "storybook/test";
import { IconButton } from "../components/atoms/IconButton/IconButton";
import { Stat } from "../components/molecules/Stat/Stat";

const meta = {
  title: "Internal/Interactions/Stat tabs",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function Info2({ name }: { name: string }) {
  return <IconButton role="ghost" size="sm" icon={<Info strokeWidth={2} />} aria-label={`About ${name}`} />;
}

/** A plain tile sits between the two tabs in the children, to prove the arrows skip it. */
function Specimen() {
  const [metric, setMetric] = useState("reach");

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <button type="button">Before</button>
      <Stat.Group aria-label="Insights metrics" value={metric} onValueChange={setMetric}>
        <Stat.Tab
          tabValue="reach"
          id="tab-reach"
          panelId="panel"
          label="Daily reach"
          value="61.4K"
          context="+38% vs previous"
          action={<Info2 name="daily reach" />}
        />
        <Stat label="Typical reach" value="11.2K" context="+9%" action={<Info2 name="typical reach" />} />
        <Stat.Tab tabValue="followers" id="tab-followers" panelId="panel" label="Followers" value="18,412" context="+612" />
        <Stat.Tab tabValue="saves" id="tab-saves" panelId="panel" label="Saves" value="1,204" disabled />
        <Stat label="Engagement rate" value="6.1%" context="−0.4 pts" action={<Info2 name="engagement rate" />} />
      </Stat.Group>
      <section id="panel" role="tabpanel" aria-labelledby={`tab-${metric}`}>
        {metric === "reach" ? "Reach chart" : "Followers chart"}
      </section>
    </div>
  );
}

export const KeyboardSkipsPlainTiles: Story = {
  name: "Stat tabs — arrows move among tabs only",
  render: () => <Specimen />,
  play: async ({ canvas }) => {
    const tablist = canvas.getByRole("tablist", { name: "Insights metrics" });
    const reach = canvas.getByRole("tab", { name: "Daily reach, 61.4K, +38% vs previous" });
    const followers = canvas.getByRole("tab", { name: "Followers, 18,412, +612" });

    // One tablist holding the tabs only — first in the row, plain tiles outside it.
    await expect(tablist.querySelectorAll("[role='tab']")).toHaveLength(3);
    await expect(tablist.querySelectorAll("article")).toHaveLength(0);
    await expect(reach).toHaveAttribute("aria-controls", "panel");
    await expect(reach).toHaveAttribute("tabindex", "0");
    await expect(followers).toHaveAttribute("tabindex", "-1");

    await userEvent.click(canvas.getByRole("button", { name: "Before" }));
    await userEvent.tab();
    await expect(reach).toHaveFocus();

    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(followers).toHaveFocus());
    await expect(followers).toHaveAttribute("aria-selected", "true");
    await expect(reach).toHaveAttribute("aria-selected", "false");
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("Followers chart");
    await expect(canvas.getByRole("tabpanel")).toHaveAccessibleName("Followers, 18,412, +612");

    // Wraps past the disabled tab and back to the first.
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(reach).toHaveFocus());
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(followers).toHaveFocus());
    await userEvent.keyboard("{Home}");
    await waitFor(() => expect(reach).toHaveFocus());
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(followers).toHaveFocus());
  },
};

export const InfoButtonsReachable: Story = {
  name: "Stat tabs — info buttons after the tablist",
  render: () => <Specimen />,
  play: async ({ canvas }) => {
    const reach = canvas.getByRole("tab", { name: /^Daily reach/ });
    const reachInfo = canvas.getByRole("button", { name: "About daily reach" });

    // Not inside the tab (no button in a button), and not inside the tablist.
    await expect(reach.contains(reachInfo)).toBe(false);
    await expect(canvas.getByRole("tablist").contains(reachInfo)).toBe(false);

    await userEvent.click(canvas.getByRole("button", { name: "Before" }));
    await userEvent.tab();
    await expect(reach).toHaveFocus();
    await userEvent.tab();
    await expect(reachInfo).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "About typical reach" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "About engagement rate" })).toHaveFocus();

    // The info button sits over the tab's top-end corner, inside its box.
    const tabBox = reach.getBoundingClientRect();
    const infoBox = reachInfo.getBoundingClientRect();
    await expect(infoBox.top).toBeGreaterThanOrEqual(tabBox.top);
    await expect(infoBox.right).toBeLessThanOrEqual(tabBox.right);
    await expect(infoBox.left).toBeGreaterThan(tabBox.left + tabBox.width / 2);

    // A press on the info button does not select the tab under it.
    await userEvent.click(canvas.getByRole("tab", { name: /^Followers/ }));
    await userEvent.click(reachInfo);
    await expect(canvas.getByRole("tab", { name: /^Followers/ })).toHaveAttribute("aria-selected", "true");
  },
};

export const ClickSelects: Story = {
  name: "Stat tabs — click selects, underline holds its place",
  render: () => <Specimen />,
  play: async ({ canvas }) => {
    const reach = canvas.getByRole("tab", { name: /^Daily reach/ });
    const followers = canvas.getByRole("tab", { name: /^Followers/ });
    const before = reach.getBoundingClientRect().height;
    await userEvent.click(followers);
    await expect(followers).toHaveAttribute("aria-selected", "true");
    const selectedBar = getComputedStyle(followers, "::after");
    const restingBar = getComputedStyle(reach, "::after");
    // Every tab has its 2px bar; the selected one is ink, the others the control border.
    await expect(selectedBar.height).toBe("2px");
    await expect(restingBar.height).toBe("2px");
    await expect(restingBar.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    await expect(restingBar.backgroundColor).not.toBe(selectedBar.backgroundColor);
    // Plain tiles have no bar.
    const plain = canvas.getByText("Typical reach").closest("article")!;
    await expect(getComputedStyle(plain, "::after").content).toBe("none");
    await expect(reach.getBoundingClientRect().height).toBe(before);
  },
};

/** Two tiles side by side, one label wrapping: the values still line up. */
export const ValuesLineUp: Story = {
  name: "Stat tabs — a wrapped label doesn't push its value down",
  render: function ValuesLineUpRender() {
    const [metric, setMetric] = useState("reach");
    return (
      <div className="w-[390px]">
        <Stat.Group aria-label="Metrics" value={metric} onValueChange={setMetric}>
          <Stat.Tab tabValue="reach" label="Daily reach across every post, story and reel you shared" value="61.4K" action={<Info2 name="daily reach" />} />
          <Stat.Tab tabValue="followers" label="Followers" value="18,412" action={<Info2 name="followers" />} />
          <Stat label="Typical reach" value="11.2K" action={<Info2 name="typical reach" />} />
          <Stat label="Engagement rate" value="6.1%" action={<Info2 name="engagement rate" />} />
        </Stat.Group>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const top = (text: string) => canvas.getByText(text).getBoundingClientRect().top;
    await waitFor(() => expect(Math.abs(top("61.4K") - top("18,412"))).toBeLessThan(1));
    await expect(Math.abs(top("11.2K") - top("6.1%"))).toBeLessThan(1);
    // The long label stops at two lines; its whole text stays in the tab's name.
    const label = canvas.getByText(/^Daily reach across/);
    await expect(getComputedStyle(label).webkitLineClamp).toBe("2");
    await expect(canvas.getByRole("tab", { name: /Daily reach across every post, story and reel you shared/ })).toBeInTheDocument();
  },
};

/** The tab skeleton holds a loaded tab's three lines (label, value, the line under it), so nothing below moves. */
export const LoadingKeepsHeight: Story = {
  render: function LoadingKeepsHeightRender() {
    const [metric, setMetric] = useState("reach");

    return (
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
        {(["sm", "md", "lg"] as const).map((size) => (
          <div key={size} className="grid grid-cols-2 gap-4">
            <Stat.Group aria-label={`Loading ${size}`} columns={2} value={metric} onValueChange={setMetric}>
              <Stat.Tab tabValue="reach" size={size} label="Daily reach" value="" loading data-loading-tab={size} />
              <Stat.Tab tabValue="followers" size={size} label="Followers" value="" loading />
            </Stat.Group>
            <Stat.Group aria-label={`Loaded ${size}`} columns={2} value={metric} onValueChange={setMetric}>
              <Stat.Tab
                tabValue="reach"
                size={size}
                label="Daily reach"
                value="61.4K"
                trend={{ value: "+38%", direction: "up" }}
                detail="Nov 17 to Dec 16"
                data-loaded-tab={size}
              />
              <Stat.Tab tabValue="followers" size={size} label="Followers" value="18,412" detail="+612 new" />
            </Stat.Group>
          </div>
        ))}
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    for (const size of ["sm", "md", "lg"]) {
      const loading = canvasElement.querySelector(`[data-loading-tab="${size}"]`);
      const loaded = canvasElement.querySelector(`[data-loaded-tab="${size}"]`);
      await expect(loading).not.toBeNull();
      await expect(loaded).not.toBeNull();
      await waitFor(() => {
        expect(loading?.getBoundingClientRect().height).toBe(loaded?.getBoundingClientRect().height);
      });
    }
  },
};
