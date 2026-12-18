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
    await expect(getComputedStyle(followers, "::after").opacity).toBe("1");
    await expect(getComputedStyle(reach, "::after").opacity).toBe("0");
    await expect(reach.getBoundingClientRect().height).toBe(before);
  },
};
