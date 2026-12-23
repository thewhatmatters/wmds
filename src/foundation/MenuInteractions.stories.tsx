import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Sparkles } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Breadcrumb } from "../components/molecules/Breadcrumb/Breadcrumb";
import { Combobox } from "../components/molecules/Combobox/Combobox";
import { Dropdown } from "../components/molecules/Dropdown/Dropdown";
import { measureDropdownMenuStyle } from "../components/molecules/Dropdown/dropdownMenuPosition";
import { useDropdownMenu } from "../components/molecules/Dropdown/useDropdownMenu";
import { Select } from "../components/molecules/Select/Select";
import { Dialog } from "../components/organisms/Dialog/Dialog";
import { MoreMenu } from "../components/organisms/MoreMenu/MoreMenu";
import { Sheet } from "../components/organisms/Sheet/Sheet";
import { SiteNav } from "../components/organisms/SiteNav/SiteNav";
import { Tab } from "../components/organisms/Tab/Tab";

/**
 * Browser interaction tests for **useDropdownMenu** (Dropdown folder), the behaviour every WMDS menu
 * shares, and for each menu through it: Select, MoreMenu, Breadcrumb, Tab More, SiteNav More.
 * Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Menus",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const body = () => within(document.body);
const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "blueberry", label: "Blueberry" },
  { value: "cherry", label: "Cherry" },
  { value: "date", label: "Date" },
];

/** A bare action menu on the shared behaviour: rows, one disabled, roving focus. */
function BareMenu({ onChoose }: { onChoose: (label: string) => void }) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const rows = [{ label: "Rename" }, { label: "Archive", disabled: true }, { label: "Delete" }, { label: "Duplicate" }];
  const menu = useDropdownMenu({
    rows,
    triggerRef,
    focus: "items",
    measure: () =>
      triggerRef.current == null ? null : measureDropdownMenuStyle(triggerRef.current, rows, { widthMode: "content" }),
  });
  return (
    <div {...menu.rootProps} className="inline-flex">
      <Button ref={triggerRef} role="secondary" aria-haspopup="menu" {...menu.triggerProps} onClick={menu.toggle}>
        Actions
      </Button>
      {menu.open && menu.menuStyle != null ? (
        <Dropdown.Menu {...menu.menuProps} role="menu" aria-label="Actions">
          {rows.map((row, index) => (
            <li key={row.label} role="presentation">
              <Dropdown.Item
                {...menu.rowProps(index)}
                role="menuitem"
                disabled={row.disabled}
                onClick={() => {
                  menu.close({ returnFocus: true });
                  onChoose(row.label);
                }}
              >
                {row.label}
              </Dropdown.Item>
            </li>
          ))}
        </Dropdown.Menu>
      ) : null}
    </div>
  );
}

function ChoiceLog() {
  const [chosen, setChosen] = useState("none");
  return (
    <div className="flex flex-col items-start gap-4">
      <BareMenu onChoose={setChosen} />
      <p data-testid="chosen">{chosen}</p>
      <a href="#after">After</a>
    </div>
  );
}

export const ModuleKeyboard: Story = {
  name: "module — arrows skip disabled rows, Home/End, type-ahead, Space chooses",
  render: () => <ChoiceLog />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Actions" });
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    const menu = await waitFor(() => canvas.getByRole("menu", { name: "Actions" }));
    await waitFor(() => expect(within(menu).getByRole("menuitem", { name: "Rename" })).toHaveFocus());

    await userEvent.keyboard("{ArrowDown}");
    expect(within(menu).getByRole("menuitem", { name: "Delete" })).toHaveFocus();
    await userEvent.keyboard("{End}");
    expect(within(menu).getByRole("menuitem", { name: "Duplicate" })).toHaveFocus();
    await userEvent.keyboard("{Home}");
    expect(within(menu).getByRole("menuitem", { name: "Rename" })).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    expect(within(menu).getByRole("menuitem", { name: "Duplicate" })).toHaveFocus();
    await userEvent.keyboard("de");
    expect(within(menu).getByRole("menuitem", { name: "Delete" })).toHaveFocus();

    await userEvent.keyboard(" ");
    await waitFor(() => expect(canvas.getByTestId("chosen")).toHaveTextContent("Delete"));
    expect(canvas.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  },
};

export const ModuleDismissal: Story = {
  name: "module — Escape returns focus; Tab and an outside press close",
  render: () => <ChoiceLog />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Actions" });
    await userEvent.click(trigger);
    await waitFor(() => expect(canvas.getByRole("menuitem", { name: "Rename" })).toHaveFocus());
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Escape}");
    expect(canvas.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(trigger);
    await waitFor(() => expect(canvas.getByRole("menuitem", { name: "Rename" })).toHaveFocus());
    await userEvent.tab();
    await waitFor(() => expect(canvas.queryByRole("menu")).not.toBeInTheDocument());

    await userEvent.click(trigger);
    await waitFor(() => expect(canvas.getByRole("menu")).toBeInTheDocument());
    await userEvent.click(canvas.getByTestId("chosen"));
    await waitFor(() => expect(canvas.queryByRole("menu")).not.toBeInTheDocument());
    expect(canvas.getByTestId("chosen")).toHaveTextContent("none");
  },
};

function FruitSelect() {
  const [value, setValue] = useState("banana");
  return (
    <div className="flex w-64 flex-col gap-4">
      <Select label="Fruit" options={fruits} value={value} onValueChange={setValue} />
      <a href="#after-select">After select</a>
    </div>
  );
}

export const SelectCombobox: Story = {
  name: "Select — combobox names the active option; Home/End, type-ahead, Tab closes",
  render: () => <FruitSelect />,
  play: async ({ canvas }) => {
    const combobox = canvas.getByRole("combobox", { name: "Fruit" });
    expect(combobox).toHaveTextContent("Banana");
    combobox.focus();

    await userEvent.keyboard("{ArrowDown}");
    const listbox = await waitFor(() => canvas.getByRole("listbox"));
    const active = () => document.getElementById(combobox.getAttribute("aria-activedescendant") ?? "");
    expect(combobox).toHaveAttribute("aria-expanded", "true");
    expect(active()).toHaveTextContent("Banana");
    expect(listbox).toContainElement(active());
    expect(combobox).toHaveFocus();

    await userEvent.keyboard("{End}");
    expect(active()).toHaveTextContent("Date");
    await userEvent.keyboard("{Home}");
    expect(active()).toHaveTextContent("Apple");
    await userEvent.keyboard("bl");
    expect(active()).toHaveTextContent("Blueberry");
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(combobox).toHaveTextContent("Blueberry"));
    expect(canvas.queryByRole("listbox")).not.toBeInTheDocument();
    expect(combobox).not.toHaveAttribute("aria-activedescendant");

    // Type-ahead on the closed trigger opens on the match.
    await userEvent.keyboard("c");
    await waitFor(() => expect(active()).toHaveTextContent("Cherry"));

    await userEvent.tab();
    await waitFor(() => expect(canvas.queryByRole("listbox")).not.toBeInTheDocument());
    expect(canvas.getByRole("link", { name: "After select" })).toHaveFocus();
    expect(combobox).toHaveTextContent("Blueberry");
  },
};

function DialogWithSelect() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("apple");
  return (
    <>
      <Button role="primary" onClick={() => setOpen(true)}>
        Open settings
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Content title="Settings" description="Pick a fruit.">
          <Select label="Fruit" options={fruits} value={value} onValueChange={setValue} />
          <MoreMenu aria-label="More settings" items={[{ id: "reset", label: "Reset" }]} />
        </Dialog.Content>
      </Dialog>
    </>
  );
}

export const MenuInsideDialog: Story = {
  name: "inside a Dialog — Escape closes the menu only, then the Dialog",
  render: () => <DialogWithSelect />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open settings" }));
    const dialog = await waitFor(() => body().getByRole("dialog", { name: "Settings" }));

    const combobox = within(dialog).getByRole("combobox", { name: "Fruit" });
    await userEvent.click(combobox);
    await waitFor(() => expect(within(dialog).getByRole("listbox")).toBeInTheDocument());
    await userEvent.keyboard("{Escape}");
    expect(within(dialog).queryByRole("listbox")).not.toBeInTheDocument();
    expect(body().getByRole("dialog", { name: "Settings" })).toBeInTheDocument();
    expect(combobox).toHaveFocus();

    const more = within(dialog).getByRole("button", { name: "More settings" });
    await userEvent.click(more);
    await waitFor(() => expect(within(dialog).getByRole("menuitem", { name: "Reset" })).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    expect(within(dialog).queryByRole("menu")).not.toBeInTheDocument();
    expect(body().getByRole("dialog", { name: "Settings" })).toBeInTheDocument();
    expect(more).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("dialog", { name: "Settings" })).not.toBeInTheDocument());
  },
};

function DialogWithActions() {
  const [open, setOpen] = useState(true);
  const [value, setValue] = useState("apple");
  const [chosen, setChosen] = useState("none");
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Dialog.Content title="Brands" description="Edit or remove one.">
        <Select label="Fruit" options={fruits} value={value} onValueChange={setValue} />
        <MoreMenu
          aria-label="Manage Nike"
          items={[
            { id: "edit", label: "Edit" },
            { id: "remove", label: "Remove" },
          ]}
          onAction={setChosen}
        />
        <p>Chosen: {chosen}</p>
      </Dialog.Content>
    </Dialog>
  );
}

/** What a mouse or a finger would press in the middle of the element: `click()` in a test skips `pointer-events`. */
function expectPressable(element: HTMLElement) {
  const box = element.getBoundingClientRect();
  const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
  expect(element.contains(hit), `${element.textContent} takes its own press`).toBe(true);
}

export const PressInsideDialog: Story = {
  name: "inside a Dialog — a press lands on the menu's rows, not on what is behind them",
  render: () => <DialogWithActions />,
  play: async () => {
    const dialog = await waitFor(() => body().getByRole("dialog", { name: "Brands" }));
    // The colour check runs after the play: wait until the dialog's fade-in is over.
    await waitFor(
      () => {
        for (let node: Element | null = dialog; node != null; node = node.parentElement) expect(getComputedStyle(node).opacity).toBe("1");
      },
      { timeout: 3000 },
    );
    for (const [row, id] of [["Edit", "edit"], ["Remove", "remove"]] as const) {
      await userEvent.click(within(dialog).getByRole("button", { name: "Manage Nike" }));
      await waitFor(() => expect(within(dialog).getByRole("menu")).toBeVisible());
      for (const item of within(dialog).getAllByRole("menuitem")) expectPressable(item);
      await userEvent.click(within(dialog).getByRole("menuitem", { name: row }));
      expect(within(dialog).getByText(`Chosen: ${id}`)).toBeInTheDocument();
      expect(within(dialog).queryByRole("menu")).not.toBeInTheDocument();
    }
    await userEvent.click(within(dialog).getByRole("combobox", { name: "Fruit" }));
    // The first one: a low test window clips the rest of the list.
    expectPressable(within(await within(dialog).findByRole("listbox")).getAllByRole("option")[0]!);
  },
};

function SheetWithBreadcrumb() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button role="primary" onClick={() => setOpen(true)}>
        Open path
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <Sheet.Content side="end" title="Path" description="Where this lives.">
          <Breadcrumb
            items={[
              { label: "Home", href: "#home" },
              { label: "Work", href: "#work" },
              { label: "Northwind", href: "#northwind" },
              { label: "Design", href: "#design" },
              { label: "Components", href: "#components" },
              { label: "Breadcrumb" },
            ]}
          />
        </Sheet.Content>
      </Sheet>
    </>
  );
}

export const BreadcrumbInsideSheet: Story = {
  name: "Breadcrumb inside a Sheet — Escape closes the menu only; Tab closes it",
  render: () => <SheetWithBreadcrumb />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open path" }));
    const sheet = await waitFor(() => body().getByRole("dialog", { name: "Path" }));
    const more = within(sheet).getByRole("button", { name: /show 3 more pages/i });

    more.focus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(within(sheet).getByRole("link", { name: "Work" })).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    expect(within(sheet).queryByRole("link", { name: "Work" })).not.toBeInTheDocument();
    expect(body().getByRole("dialog", { name: "Path" })).toBeInTheDocument();
    expect(more).toHaveFocus();

    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(within(sheet).getByRole("link", { name: "Work" })).toHaveFocus());
    await userEvent.tab();
    await waitFor(() => expect(within(sheet).queryByRole("link", { name: "Work" })).not.toBeInTheDocument());

    // With the menu closed, Escape reaches the Sheet.
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("dialog", { name: "Path" })).not.toBeInTheDocument());
  },
};

function NarrowTabs() {
  const [value, setValue] = useState("profile");
  return (
    <div className="w-[360px]">
      <Tab.Group aria-label="Settings pages" value={value} onValueChange={setValue}>
        <Tab value="profile">Profile</Tab>
        <Tab value="notifications">Notifications</Tab>
        <Tab value="security">Security</Tab>
        <Tab value="general">General</Tab>
        <Tab value="members" count={8}>
          Members
        </Tab>
        <Tab value="billing">Billing</Tab>
        <Tab value="connected">Connected apps</Tab>
        <Tab value="api">API keys</Tab>
      </Tab.Group>
    </div>
  );
}

export const TabMore: Story = {
  name: "Tab More — roving focus, type-ahead, choosing focuses the promoted tab",
  render: () => <NarrowTabs />,
  play: async ({ canvas }) => {
    const more = await waitFor(() => canvas.getByRole("button", { name: "More" }));
    more.focus();
    await userEvent.keyboard("{ArrowDown}");
    const menu = await waitFor(() => canvas.getByRole("menu", { name: "Settings pages overflow" }));
    const items = within(menu).getAllByRole("menuitem");
    await waitFor(() => expect(items[0]).toHaveFocus());

    await userEvent.keyboard("a");
    expect(within(menu).getByRole("menuitem", { name: "API keys" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvas.getByRole("tab", { name: "API keys" })).toHaveFocus());
    expect(canvas.getByRole("tab", { name: "API keys" })).toHaveAttribute("aria-selected", "true");
    expect(canvas.queryByRole("menu")).not.toBeInTheDocument();
  },
};

export const SiteNavMore: Story = {
  name: "SiteNav More — rows are links; Escape returns focus to More",
  render: () => (
    <div className="w-[420px]">
      <SiteNav
        placement="inline"
        state="expanded"
        start={<SiteNav.Brand href="#home" aria-label="WhatMatters" icon={<Sparkles />} />}
        middle={
          <SiteNav.Links>
            <SiteNav.Link href="#product" current>
              Product
            </SiteNav.Link>
            <SiteNav.Link href="#pricing">Pricing</SiteNav.Link>
            <SiteNav.Link href="#customers">Customers</SiteNav.Link>
            <SiteNav.Link href="#changelog">Changelog</SiteNav.Link>
            <SiteNav.Link href="#careers">Careers</SiteNav.Link>
            <SiteNav.Link href="#documentation">Documentation</SiteNav.Link>
          </SiteNav.Links>
        }
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const more = await waitFor(() => canvas.getByRole("button", { name: "More" }));
    await userEvent.click(more);
    const menu = await waitFor(() => body().getByRole("menu", { name: "Primary overflow" }));
    const first = within(menu).getAllByRole("menuitem")[0];
    await waitFor(() => expect(first).toHaveFocus());
    expect(first.tagName).toBe("A");
    expect(first).toHaveAttribute("href");

    await userEvent.keyboard("{Escape}");
    expect(body().queryByRole("menu", { name: "Primary overflow" })).not.toBeInTheDocument();
    expect(more).toHaveFocus();
  },
};

function AccountMenuFixture({ name, handle }: { name: string; handle: string }) {
  const [last, setLast] = useState("none");
  return (
    <div className="flex flex-col items-end gap-3">
      <MoreMenu
        aria-label="Account menu"
        avatar={{ name }}
        header={{ title: name, description: handle }}
        items={[
          { id: "account", label: "Account", href: "#account" },
          { id: "open-kit", label: "Open kit", href: "#kit", newTab: true },
          { id: "sign-out", label: "Sign out" },
        ]}
        onAction={setLast}
      />
      <p data-testid="last">{last}</p>
    </div>
  );
}

export const AccountMenu: Story = {
  name: "MoreMenu — avatar trigger, header, link rows: menu keys, Escape back to the trigger",
  render: () => <AccountMenuFixture name="Noor Haddad" handle="@noor.eats" />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Account menu" });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    expect(Math.round(trigger.getBoundingClientRect().height)).toBe(44);
    // The picture fills the button.
    expect(trigger.querySelector("[data-size]")!.getBoundingClientRect().width).toBe(44);

    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const menu = await body().findByRole("menu", { name: "Account menu" });
    // The header describes the menu; it is not a row and never takes focus.
    expect(menu).toHaveAccessibleDescription("Noor Haddad @noor.eats");
    const rows = within(menu).getAllByRole("menuitem");
    expect(rows.map((row) => row.textContent)).toEqual(["Account", "Open kit (opens in a new tab)", "Sign out"]);
    await waitFor(() => expect(rows[0]).toHaveFocus());

    const account = within(menu).getByRole("menuitem", { name: "Account" });
    expect(account.tagName).toBe("A");
    expect(account).toHaveAttribute("href", "#account");
    const kit = within(menu).getByRole("menuitem", { name: "Open kit (opens in a new tab)" });
    expect(kit).toHaveAttribute("target", "_blank");
    expect(kit).toHaveAttribute("rel", "noopener noreferrer");

    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(kit).toHaveFocus());
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    await waitFor(() => expect(within(menu).getByRole("menuitem", { name: "Sign out" })).toHaveFocus());
    // Type-ahead: "a" jumps to Account.
    await userEvent.keyboard("a");
    await waitFor(() => expect(account).toHaveFocus());

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("menu")).toBeNull());
    expect(trigger).toHaveFocus();

    // An action row runs onAction and returns focus to the trigger.
    await userEvent.keyboard("{ArrowUp}");
    const signOut = await body().findByRole("menuitem", { name: "Sign out" });
    await waitFor(() => expect(signOut).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvas.getByTestId("last")).toHaveTextContent("sign-out"));
    expect(trigger).toHaveFocus();

    // Leave it open for the accessibility scan.
    await userEvent.click(trigger);
    await body().findByRole("menu", { name: "Account menu" });
  },
};

export const AccountMenuLongName: Story = {
  name: "MoreMenu — a long name and handle truncate in a menu at most 288px wide",
  render: () => (
    <AccountMenuFixture
      name="Maria Fernanda Gutiérrez-Castellanos de la Vega"
      handle="@mariafernanda.cooks.everything.in.oaxaca"
    />
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Account menu" }));
    const menu = await body().findByRole("menu", { name: "Account menu" });
    expect(menu.getBoundingClientRect().width).toBeLessThanOrEqual(288);
    const title = within(menu).getByText("Maria Fernanda Gutiérrez-Castellanos de la Vega");
    expect(title.scrollWidth).toBeGreaterThan(title.clientWidth);
    expect(getComputedStyle(title).textOverflow).toBe("ellipsis");
    expect(menu.scrollWidth).toBeLessThanOrEqual(menu.clientWidth);
  },
};

function SortMenuFixture() {
  const [sort, setSort] = useState("reach");
  const options = [
    { id: "reach", label: "Reach" },
    { id: "likes", label: "Likes" },
    { id: "newest", label: "Newest" },
  ];
  return (
    <div className="flex flex-col items-end gap-3">
      <MoreMenu
        aria-label="Sort posts"
        trigger="text"
        label={`Sorted by ${options.find((option) => option.id === sort)?.label}`}
        items={options.map((option) => ({ ...option, selected: option.id === sort }))}
        onAction={setSort}
      />
      <p data-testid="sort">{sort}</p>
    </div>
  );
}

export const SortMenuTextTrigger: Story = {
  name: "MoreMenu — text trigger: named by its words, 44px, focus ring, menu keys, Escape back",
  render: () => <SortMenuFixture />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Sorted by Reach" });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    // The visible words are the name: no aria-label over them.
    expect(trigger).not.toHaveAttribute("aria-label");
    expect(Math.round(trigger.getBoundingClientRect().height)).toBe(44);
    expect(trigger.querySelector("svg")).toHaveAttribute("aria-hidden", "true");

    // Keyboard focus draws the ring.
    await userEvent.tab();
    expect(trigger).toHaveFocus();
    await waitFor(() => expect(getComputedStyle(trigger).boxShadow).not.toBe("none"));

    await userEvent.keyboard("{Enter}");
    const menu = await body().findByRole("menu", { name: "Sort posts" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAttribute("aria-controls", menu.id);
    // A single choice: the rows are menuitemradio and the current sort is checked.
    expect(within(menu).queryAllByRole("menuitem")).toHaveLength(0);
    const rows = within(menu).getAllByRole("menuitemradio");
    expect(rows.map((row) => row.textContent)).toEqual(["Reach", "Likes", "Newest"]);
    expect(rows.map((row) => row.getAttribute("aria-checked"))).toEqual(["true", "false", "false"]);
    // The check has its own room: it does not overlap the label.
    const label = within(rows[0]!).getByText("Reach").getBoundingClientRect();
    const check = rows[0]!.querySelector("svg")!.getBoundingClientRect();
    expect(check.left).toBeGreaterThanOrEqual(label.right);
    await waitFor(() => expect(rows[0]).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(rows[1]).toHaveFocus());

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("menu")).toBeNull());
    expect(trigger).toHaveFocus();

    // Choosing a row runs onAction, the label follows, focus comes back to the trigger.
    await userEvent.keyboard("{Enter}");
    await body().findByRole("menu", { name: "Sort posts" });
    await userEvent.keyboard("n");
    await waitFor(() => expect(body().getByRole("menuitemradio", { name: "Newest" })).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvas.getByTestId("sort")).toHaveTextContent("newest"));
    const renamed = canvas.getByRole("button", { name: "Sorted by Newest" });
    expect(renamed).toHaveFocus();

    // Leave it open for the accessibility scan, with Newest now the checked row.
    await userEvent.click(renamed);
    const reopened = await body().findByRole("menu", { name: "Sort posts" });
    expect(within(reopened).getByRole("menuitemradio", { name: "Newest" })).toHaveAttribute("aria-checked", "true");
  },
};

function SortLinkFixture() {
  const [sort, setSort] = useState("reach");
  const options = [
    { id: "reach", label: "Reach" },
    { id: "likes", label: "Likes" },
  ];
  return (
    <MoreMenu
      aria-label="Sort posts"
      trigger="text"
      triggerAppearance="link"
      label={`Sorted by ${options.find((option) => option.id === sort)?.label}`}
      items={options.map((option) => ({ ...option, selected: option.id === sort }))}
      onAction={setSort}
    />
  );
}

export const SortMenuLinkTrigger: Story = {
  name: "MoreMenu — link text trigger: underlined words, no fill or chevron, 44px, focus ring, same menu",
  render: () => <SortLinkFixture />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Sorted by Reach" });
    const style = getComputedStyle(trigger);
    // Plain underlined words: no fill, no chevron, no edge.
    expect(style.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(style.textDecorationLine).toContain("underline");
    expect(style.borderTopWidth).toBe("0px");
    expect(trigger.querySelector("svg")).toBeNull();
    // A 44px-tall tap target.
    expect(Math.round(trigger.getBoundingClientRect().height)).toBe(44);
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    expect(trigger).not.toHaveAttribute("aria-label");

    // Keyboard focus draws one ring: a 2px outline 2px out, and no box-shadow layers (an offset
    // shadow left a faint line at the rounded corners inside the ring).
    expect(style.outlineStyle).toBe("none");
    expect(style.boxShadow).toBe("none");
    await userEvent.tab();
    expect(trigger).toHaveFocus();
    await waitFor(() => {
      const focused = getComputedStyle(trigger);
      expect(focused.outlineStyle).toBe("solid");
      expect(focused.outlineWidth).toBe("2px");
      expect(focused.outlineOffset).toBe("2px");
      expect(focused.boxShadow).toBe("none");
    });

    // The same menu: menuitemradio rows, arrows, Escape back to the trigger.
    await userEvent.keyboard("{Enter}");
    const menu = await body().findByRole("menu", { name: "Sort posts" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const rows = within(menu).getAllByRole("menuitemradio");
    expect(rows.map((row) => row.getAttribute("aria-checked"))).toEqual(["true", "false"]);
    await waitFor(() => expect(rows[0]).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await waitFor(() => expect(canvas.getByRole("button", { name: "Sorted by Likes" })).toHaveFocus());

    // Leave it open for the accessibility scan.
    await userEvent.click(canvas.getByRole("button", { name: "Sorted by Likes" }));
    await body().findByRole("menu", { name: "Sort posts" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("menu")).toBeNull());
    expect(canvas.getByRole("button", { name: "Sorted by Likes" })).toHaveFocus();
    await userEvent.click(canvas.getByRole("button", { name: "Sorted by Likes" }));
    await body().findByRole("menu", { name: "Sort posts" });
  },
};

const manyOptions = Array.from({ length: 40 }, (_, index) => ({
  value: `option-${index + 1}`,
  label: `Option ${index + 1}`,
}));

/**
 * The rounded panel clips and the list inside it scrolls, so a classic (always shown) scrollbar is cut by
 * the panel's corners instead of drawn square past them.
 */
async function expectScrollerInsideClippedPanel(list: HTMLElement) {
  const panel = list.closest<HTMLElement>("[data-dropdown-panel]");
  expect(panel).not.toBeNull();
  expect(panel).not.toBe(list);
  const panelStyle = getComputedStyle(panel!);
  expect(panelStyle.overflowX).toBe("hidden");
  expect(panelStyle.overflowY).toBe("hidden");
  expect(parseFloat(panelStyle.borderTopRightRadius)).toBeGreaterThan(0);
  expect(panelStyle.boxShadow).not.toBe("none");
  // The panel is not a scroller; the element between it and the rows is.
  expect(panel!.scrollHeight).toBeLessThanOrEqual(panel!.clientHeight + 1);
  // Select: the listbox scrolls. Combobox: a box around the listbox (and its "more" line) scrolls.
  const scroller = getComputedStyle(list).overflowY === "auto" ? list : list.parentElement!;
  expect(panel!.contains(scroller)).toBe(true);
  expect(getComputedStyle(scroller).overflowY).toBe("auto");
  expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
  // Inside the panel's border: the scroller's box (and its scrollbar) sits within the clip.
  const outer = panel!.getBoundingClientRect();
  const inner = scroller.getBoundingClientRect();
  expect(inner.top).toBeGreaterThanOrEqual(outer.top);
  expect(inner.right).toBeLessThanOrEqual(outer.right);
  expect(inner.bottom).toBeLessThanOrEqual(outer.bottom);
  expect(inner.left).toBeGreaterThanOrEqual(outer.left);
  // Same height cap as before the split: the panel, border included, is at most 240px.
  expect(Math.round(outer.height)).toBeLessThanOrEqual(240);
}

export const ScrollerInsideClippedPanel: Story = {
  name: "a long list scrolls inside the rounded panel (Select, Combobox), a press on its edge keeps it open",
  render: () => (
    <div className="flex w-80 flex-col gap-6">
      <Select label="Long select" options={manyOptions} defaultValue="option-1" />
      <Combobox label="Long combobox" options={manyOptions} />
    </div>
  ),
  play: async ({ canvas }) => {
    const select = canvas.getByRole("combobox", { name: "Long select" });
    await userEvent.click(select);
    const selectList = await body().findByRole("listbox", { name: "Long select" });
    await expectScrollerInsideClippedPanel(selectList);
    // ↓ scrolls the active row into view inside the scroller.
    await userEvent.keyboard("{End}");
    const last = within(selectList).getByRole("option", { name: "Option 40" });
    await waitFor(() => expect(select).toHaveAttribute("aria-activedescendant", last.id));
    await waitFor(() => expect(selectList.scrollTop).toBeGreaterThan(0));
    const lastBox = last.getBoundingClientRect();
    const listBox = selectList.getBoundingClientRect();
    expect(lastBox.bottom).toBeLessThanOrEqual(listBox.bottom + 1);
    // A press on the panel's border is inside the menu.
    const panel = selectList.closest<HTMLElement>("[data-dropdown-panel]")!;
    panel.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    expect(body().getByRole("listbox", { name: "Long select" })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("listbox")).toBeNull());
    expect(select).toHaveFocus();

    const combobox = canvas.getByRole("combobox", { name: "Long combobox" });
    await userEvent.click(combobox);
    const comboList = await body().findByRole("listbox", { name: "Long combobox" });
    await expectScrollerInsideClippedPanel(comboList);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("listbox")).toBeNull());
  },
};
