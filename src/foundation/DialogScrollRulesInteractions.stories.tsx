import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { DescriptionList } from "../components/molecules/DescriptionList/DescriptionList";
import { Dialog } from "../components/organisms/Dialog/Dialog";

/**
 * **Dialog** scroll rules: the header's hairline shows while content sits under it, the footer's while
 * content sits below it, both `border-emphasized`; neither shows without a scroll. Rows inside keep
 * `border`. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Dialog scroll rules",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "centered",
    viewport: {
      options: {
        phone390: { name: "Phone 390", styles: { width: "390px", height: "844px" }, type: "mobile" as const },
        desktop1440: { name: "Desktop 1440", styles: { width: "1440px", height: "900px" }, type: "desktop" as const },
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const TITLE = "Rates";

function RatesDialog({ rows }: { rows: number }) {
  return (
    <Dialog open onOpenChange={() => undefined}>
      <Dialog.Content title={TITLE} size="md">
        <Dialog.Body>
          <DescriptionList>
            {Array.from({ length: rows }, (_, index) => (
              <DescriptionList.Item key={index} name={`Deliverable ${index + 1}`}>
                ${(index + 1) * 150}
              </DescriptionList.Item>
            ))}
          </DescriptionList>
        </Dialog.Body>
        <Dialog.Footer cancel primary={{ label: "Save" }} />
      </Dialog.Content>
    </Dialog>
  );
}

function tokenColor(token: string) {
  const probe = document.createElement("div");
  probe.className = `border ${token}`;
  document.body.append(probe);
  const color = getComputedStyle(probe).borderTopColor;
  probe.remove();
  return color;
}

const transparent = "rgba(0, 0, 0, 0)";

async function parts() {
  const dialog = await within(document.body).findByRole("dialog", { name: TITLE });
  await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"), { timeout: 3000 });
  const header = dialog.querySelector<HTMLElement>("[data-dialog-header]")!;
  const footer = dialog.querySelector<HTMLElement>("[data-dialog-footer]")!;
  const body = dialog.querySelector<HTMLElement>("[data-dialog-body]")!;
  return { dialog, header, footer, body };
}

const headerRule = (header: HTMLElement) => getComputedStyle(header).borderBottomColor;
const footerRule = (footer: HTMLElement) => getComputedStyle(footer).borderTopColor;

async function checkScrollRules() {
  const { dialog, header, footer, body } = await parts();
  const emphasized = tokenColor("border-border-emphasized");
  // The two tokens differ in every theme, so the assertions tell them apart.
  await expect(emphasized).not.toBe(tokenColor("border-border"));
  await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight + 40);
  await expect(getComputedStyle(header).borderBottomWidth).toBe("1px");
  await expect(getComputedStyle(footer).borderTopWidth).toBe("1px");

  // Top: nothing under the header, content below the footer.
  body.scrollTop = 0;
  await waitFor(() => expect(header).not.toHaveAttribute("data-ruled"));
  await waitFor(() => expect(footer).toHaveAttribute("data-ruled"));
  await expect(headerRule(header)).toBe(transparent);
  await expect(footerRule(footer)).toBe(emphasized);

  // Middle: both rules.
  body.scrollTop = Math.round((body.scrollHeight - body.clientHeight) / 2);
  await waitFor(() => expect(header).toHaveAttribute("data-ruled"));
  await waitFor(() => expect(footer).toHaveAttribute("data-ruled"));
  await expect(headerRule(header)).toBe(emphasized);
  await expect(footerRule(footer)).toBe(emphasized);

  // Bottom: content under the header, nothing below the footer.
  body.scrollTop = body.scrollHeight;
  await waitFor(() => expect(footer).not.toHaveAttribute("data-ruled"));
  await expect(header).toHaveAttribute("data-ruled");
  await expect(headerRule(header)).toBe(emphasized);
  await expect(footerRule(footer)).toBe(transparent);

  // Back to the top: the header rule goes again.
  body.scrollTop = 0;
  await waitFor(() => expect(header).not.toHaveAttribute("data-ruled"));
  await expect(headerRule(header)).toBe(transparent);

  // Rows inside the body keep the `border` token.
  const row = dialog.querySelector<HTMLElement>("dl > div")!;
  await expect(getComputedStyle(row).borderBottomColor).toBe(tokenColor("border-border"));
}

async function checkNoScroll() {
  const { header, footer, body } = await parts();
  await expect(body.scrollHeight).toBeLessThanOrEqual(body.clientHeight + 1);
  await waitFor(() => expect(footer).not.toHaveAttribute("data-ruled"));
  await expect(header).not.toHaveAttribute("data-ruled");
  await expect(headerRule(header)).toBe(transparent);
  await expect(footerRule(footer)).toBe(transparent);
}

const at390 = { viewport: { value: "phone390", isRotated: false } };
const at1440 = { viewport: { value: "desktop1440", isRotated: false } };

export const RulesAt390Light: Story = {
  name: "390 light: header and footer rules follow the scroll, border-emphasized",
  globals: at390,
  render: () => <RatesDialog rows={40} />,
  play: checkScrollRules,
};

export const RulesAt390Dark: Story = {
  name: "390 dark: header and footer rules follow the scroll, border-emphasized",
  globals: { ...at390, theme: "dark" },
  render: () => <RatesDialog rows={40} />,
  play: checkScrollRules,
};

export const RulesAt1440Light: Story = {
  name: "1440 light: header and footer rules follow the scroll, border-emphasized",
  globals: at1440,
  render: () => <RatesDialog rows={40} />,
  play: checkScrollRules,
};

export const RulesAt1440Dark: Story = {
  name: "1440 dark: header and footer rules follow the scroll, border-emphasized",
  globals: { ...at1440, theme: "dark" },
  render: () => <RatesDialog rows={40} />,
  play: checkScrollRules,
};

export const NoScrollAt390: Story = {
  name: "390 without a scroll: no rules",
  globals: at390,
  render: () => <RatesDialog rows={3} />,
  play: checkNoScroll,
};

export const NoScrollAt1440Dark: Story = {
  name: "1440 dark without a scroll: no rules",
  globals: { ...at1440, theme: "dark" },
  render: () => <RatesDialog rows={3} />,
  play: checkNoScroll,
};
