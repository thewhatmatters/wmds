import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { DescriptionList } from "../components/molecules/DescriptionList/DescriptionList";
import { AlertDialog } from "../components/organisms/Dialog/AlertDialog";
import { Dialog } from "../components/organisms/Dialog/Dialog";

/**
 * **Dialog** scroll rules: the header's hairline shows while content sits under it, the footer's while
 * content sits below it, both `border-emphasized`; neither shows without a scroll. Rows inside keep
 * `border`. **AlertDialog** follows the same rules. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Dialog scroll rules",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "centered",
    viewport: {
      options: {
        phone320: { name: "Phone 320", styles: { width: "320px", height: "640px" }, type: "mobile" as const },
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

function GrowingRates() {
  const [rows, setRows] = useState(40);
  return (
    <>
      <RatesDialog rows={rows} />
      <button type="button" data-rows="60" onClick={() => setRows(60)} />
    </>
  );
}

export const RuleFollowsAddedContent: Story = {
  name: "1440: rows added under a body at its end bring the footer rule back",
  globals: at1440,
  render: () => <GrowingRates />,
  play: async () => {
    const { footer, body } = await parts();
    toEnd(body);
    await waitFor(() => expect(footer).not.toHaveAttribute("data-ruled"));
    setRows(60);
    await waitFor(() => expect(footer).toHaveAttribute("data-ruled"));
  },
};

/* ── AlertDialog ── */

const ALERT = "Delete your account?";

function DeleteAlert({ rows, placement, title = ALERT }: { rows: number; placement?: "center" | "sheet-on-mobile"; title?: string }) {
  const [count, setCount] = useState(rows);
  return (
    <>
      <AlertDialog
        open
        onOpenChange={() => undefined}
        title={title}
        description="Every kit stops working right away. This can't be undone."
        confirmLabel="Delete"
        confirmRole="destructive"
        placement={placement}
        onConfirm={() => undefined}
        showClose
      >
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {Array.from({ length: count }, (_, index) => (
            <li key={index}>@account.{index + 1}</li>
          ))}
        </ul>
      </AlertDialog>
      <button type="button" data-rows="40" onClick={() => setCount(40)} />
      <button type="button" data-rows="60" onClick={() => setCount(60)} />
      <button type="button" data-rows="2" onClick={() => setCount(2)} />
    </>
  );
}

async function alertParts(name = ALERT) {
  const dialog = await within(document.body).findByRole("alertdialog", { name });
  await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"), { timeout: 3000 });
  await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
  const body = dialog.querySelector<HTMLElement>("[data-alert-dialog-body]")!;
  const footer = dialog.querySelector<HTMLElement>("footer")!;
  const panel = dialog.querySelector<HTMLElement>("[data-dialog-scroll]")!.parentElement!;
  const header = body.previousElementSibling as HTMLElement;
  // It scales in: its place counts once it stands at its own size.
  await waitFor(() => expect(panel.getBoundingClientRect().width).toBe(panel.offsetWidth));
  let before = "";
  await waitFor(() => {
    const now = JSON.stringify(boxes(panel));
    const still = now === before;
    before = now;
    expect(still).toBe(true);
  });
  return { header, body, footer, panel };
}

/** The line's colour, or `null` with no line. */
function alertRule(footer: HTMLElement) {
  const line = getComputedStyle(footer, "::before");
  return line.content === "none" || line.borderTopWidth !== "1px" ? null : line.borderTopColor;
}

/** The same for the line under the header. */
function alertHeaderRule(header: HTMLElement) {
  const line = getComputedStyle(header, "::after");
  return line.content === "none" || line.borderBottomWidth !== "1px" ? null : line.borderBottomColor;
}

const setRows = (rows: number) => document.querySelector<HTMLElement>(`[data-rows="${rows}"]`)!.click();
const toEnd = (body: HTMLElement) => {
  body.scrollTop = body.scrollHeight;
};

/** Every box in the panel: the line must not move one of them. */
const boxes = (panel: HTMLElement) =>
  [panel, ...panel.querySelectorAll<HTMLElement>("[data-dialog-scroll] > *, footer button")].map((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return [x, y, width, height];
  });

async function checkAlertScrolls(title?: string) {
  const { header, body, footer, panel } = await alertParts(title);
  const emphasized = tokenColor("border-border-emphasized");
  /** Which lines show: under the header, above the footer. */
  const lines = () => [alertHeaderRule(header), alertRule(footer)];
  await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight + 40);
  await waitFor(() => expect(lines()).toEqual([null, emphasized]));

  // Where the text is cut, from one edge of the panel to the other.
  const line = getComputedStyle(footer, "::before");
  const footerBox = footer.getBoundingClientRect();
  const panelBox = panel.getBoundingClientRect();
  await expect(footerBox.top + parseFloat(line.top)).toBeCloseTo(body.getBoundingClientRect().bottom, 0);
  await expect(footerBox.left + parseFloat(line.left)).toBeCloseTo(panelBox.left, 0);
  await expect(parseFloat(line.width)).toBeCloseTo(panelBox.width, 0);
  // Nothing in the panel can be scrolled sideways or down for it.
  await expect(panel.scrollWidth).toBe(panel.clientWidth);
  const ruled = boxes(panel);

  body.scrollTop = Math.round((body.scrollHeight - body.clientHeight) / 2);
  await waitFor(() => expect(lines()).toEqual([emphasized, emphasized]));
  await expect(boxes(panel)).toEqual(ruled);
  // The upper line ends where the text is cut, and is as wide as the panel. With the strip it is placed in the panel.
  const upper = getComputedStyle(header, "::after");
  const from = (panel.hasAttribute("data-close-strip") ? panel : header).getBoundingClientRect();
  await expect(from.top + parseFloat(upper.top) + parseFloat(upper.height)).toBeCloseTo(body.getBoundingClientRect().top, 0);
  await expect(from.left + parseFloat(upper.left)).toBeCloseTo(panelBox.left, 0);
  await expect(parseFloat(upper.width)).toBeCloseTo(panelBox.width, 0);
  await expect(panel.scrollWidth).toBe(panel.clientWidth);

  toEnd(body);
  await waitFor(() => expect(lines()).toEqual([emphasized, null]));
  await expect(boxes(panel)).toEqual(ruled);

  body.scrollTop = 0;
  await waitFor(() => expect(lines()).toEqual([null, emphasized]));
  await expect(boxes(panel)).toEqual(ruled);
}

async function checkAlertFits() {
  const { header, body, footer } = await alertParts();
  await expect(body.scrollHeight).toBeLessThanOrEqual(body.clientHeight + 1);
  await expect(footer).not.toHaveAttribute("data-ruled");
  await expect(alertRule(footer)).toBeNull();
  await expect(alertHeaderRule(header)).toBeNull();
}

export const AlertRuleAt320: Story = {
  name: "alert dialog, 320: the lines follow the scroll",
  globals: { viewport: { value: "phone320", isRotated: false } },
  render: () => <DeleteAlert rows={40} />,
  play: () => checkAlertScrolls(),
};

export const AlertRuleSheetAt390Dark: Story = {
  name: "alert dialog as a sheet, 390 dark: the lines follow the scroll",
  globals: { ...at390, theme: "dark" },
  render: () => <DeleteAlert rows={40} placement="sheet-on-mobile" />,
  play: () => checkAlertScrolls(),
};

export const AlertRuleAt1440: Story = {
  name: "alert dialog, 1440: the lines follow the scroll",
  globals: at1440,
  render: () => <DeleteAlert rows={40} />,
  play: () => checkAlertScrolls(),
};

const LONG_WORD = "Delete @mmmmmmmmmmmmm?";

export const AlertRuleUnderStrip: Story = {
  name: "alert dialog, 320, the close in its strip over a long word: the same lines, and the close stays",
  globals: { viewport: { value: "phone320", isRotated: false } },
  render: () => <DeleteAlert rows={40} title={LONG_WORD} />,
  play: async () => {
    const { body, panel } = await alertParts(LONG_WORD);
    await expect(panel).toHaveAttribute("data-close-strip");
    const close = within(panel).getByRole("button", { name: "Close" });
    const place = close.getBoundingClientRect().top;
    toEnd(body);
    await waitFor(() => expect(alertHeaderRule(body.previousElementSibling as HTMLElement)).not.toBeNull());
    await expect(close.getBoundingClientRect().top).toBe(place);
    body.scrollTop = 0;
    await checkAlertScrolls(LONG_WORD);
  },
};

export const AlertScrollsAsOne: Story = {
  name: "alert dialog that scrolls as one: no lines",
  globals: { viewport: { value: "phone320", isRotated: false } },
  render: () => <DeleteAlert rows={40} title={`${"Delete your account and every kit in it? ".repeat(9)}`.trim()} />,
  play: async () => {
    const { header, footer, panel } = await alertParts(`${"Delete your account and every kit in it? ".repeat(9)}`.trim());
    const scroller = panel.querySelector<HTMLElement>("[data-dialog-scroll='panel']")!;
    toEnd(scroller);
    await waitFor(() => expect(scroller.scrollTop).toBeGreaterThan(40));
    await expect([alertHeaderRule(header), alertRule(footer)]).toEqual([null, null]);
  },
};

export const AlertFitsAt390: Story = {
  name: "alert dialog, 390: no line when the text fits",
  globals: at390,
  render: () => <DeleteAlert rows={2} />,
  play: checkAlertFits,
};

export const AlertRuleFollowsContent: Story = {
  name: "alert dialog: the line follows changed content and a resize",
  globals: at1440,
  render: () => <DeleteAlert rows={2} />,
  play: async () => {
    await checkAlertFits();
    const { body, footer, panel } = await alertParts();
    setRows(40);
    await waitFor(() => expect(alertRule(footer)).not.toBeNull());

    // More text under a list a person has read to its end.
    toEnd(body);
    await waitFor(() => expect(alertRule(footer)).toBeNull());
    setRows(60);
    await waitFor(() => expect(alertRule(footer)).not.toBeNull());

    // A lower panel, as in a lower window, at the end of the list.
    toEnd(body);
    await waitFor(() => expect(alertRule(footer)).toBeNull());
    panel.style.maxHeight = "420px";
    await waitFor(() => expect(alertRule(footer)).not.toBeNull());
    panel.style.maxHeight = "";

    setRows(2);
    await waitFor(() => expect(alertRule(footer)).toBeNull());
  },
};

export const AlertRuleForcedColors: Story = {
  name: "alert dialog, forced colours: the lines show in the text colour",
  globals: at390,
  render: () => <DeleteAlert rows={40} />,
  play: async () => {
    const { header, body, footer } = await alertParts();
    await waitFor(() => expect(footer).toHaveAttribute("data-ruled"));
    // Only the test run can switch forced colours, and only Chromium has them.
    const emulate = (globalThis as { __wmdsEmulateForcedColors?: (value: "active" | "none") => Promise<void> })
      .__wmdsEmulateForcedColors;
    if (emulate == null || !CSS.supports("forced-color-adjust", "none")) return;
    await emulate("active");
    try {
      await waitFor(() => expect(matchMedia("(forced-colors: active)").matches).toBe(true));
      await expect(alertRule(footer)).toBe(getComputedStyle(footer).color);
      await expect(alertHeaderRule(header)).toBeNull();
      toEnd(body);
      await waitFor(() => expect(alertRule(footer)).toBeNull());
      await expect(alertHeaderRule(header)).toBe(getComputedStyle(header).color);
    } finally {
      await emulate("none");
    }
  },
};
