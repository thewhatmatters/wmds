import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Plus, UserRound } from "lucide-react";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { Avatar } from "../components/atoms/Avatar/Avatar";
import { ButtonIcon } from "../components/atoms/Button/ButtonIcon";
import { Dialog } from "../components/organisms/Dialog/Dialog";
import { MoreMenu, type MoreMenuGroup, type MoreMenuItem } from "../components/organisms/MoreMenu/MoreMenu";

/**
 * **MoreMenu** with groups, choices beside actions, a second line, a dimmed row that says why, the name on the avatar
 * button, and the height of the window. Chromium in `npm run test:interactions`; WebKit with `WMDS_TEST_BROWSER=webkit`.
 */
const meta = {
  title: "Internal/Interactions/MoreMenu groups",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const body = () => within(document.body);
const reason = "5 of 5 accounts. Disconnect one to add another.";

const picture = (name: string) => <Avatar name={name} size="sm" decorative />;
const icon = (
  <ButtonIcon size="sm">
    <UserRound strokeWidth={2} />
  </ButtonIcon>
);

function accountGroups(open: string, addDisabled: boolean): MoreMenuGroup[] {
  return [
    {
      label: "Instagram accounts",
      items: [
        { id: "demo", label: "@demo", start: picture("demo"), selected: open === "demo" },
        {
          id: "supper",
          label: "@thesundaysupperclub.austin",
          description: "Stopped updating. Reconnect it in Account.",
          start: picture("supper"),
          selected: open === "supper",
        },
        {
          id: "add",
          label: "Add Instagram account",
          start: (
            <ButtonIcon size="sm">
              <Plus strokeWidth={2} />
            </ButtonIcon>
          ),
          disabled: addDisabled,
          disabledReason: reason,
        },
      ],
    },
    // An empty group draws nothing, not a second line.
    { items: [] },
    {
      items: [
        { id: "account", label: "Account", href: "#account", start: icon },
        { id: "archive", label: "Archive", start: icon, disabled: true },
        { id: "sign-out", label: "Sign out", start: icon },
      ],
    },
  ];
}

function Switcher({ addDisabled = true }: { addDisabled?: boolean }) {
  const [open, setOpen] = useState("demo");
  const [last, setLast] = useState("none");
  return (
    <div className="flex items-center justify-end gap-4">
      <p data-testid="last">{last}</p>
      <MoreMenu
        aria-label="Account menu, @demo"
        avatar={{ name: "@demo", label: "@demo" }}
        groups={accountGroups(open, addDisabled)}
        onAction={(id) => {
          setLast(id);
          if (id === "demo" || id === "supper") setOpen(id);
        }}
      />
    </div>
  );
}

async function openMenu(canvas: ReturnType<typeof within>) {
  await userEvent.click(canvas.getByRole("button", { name: "Account menu, @demo" }));
  return body().findByRole("menu", { name: "Account menu, @demo" });
}

export const GroupsAndRoles: Story = {
  name: "groups — choices beside actions, one line between groups, a second line, labels under each other",
  render: () => <Switcher />,
  play: async ({ canvas }) => {
    const menu = await openMenu(canvas);
    const group = within(menu).getByRole("group", { name: "Instagram accounts" });
    // The accounts are choices; Add in the same group, and the rows of the other, are actions.
    const choices = within(menu).getAllByRole("menuitemradio");
    expect(choices.map((row) => row.getAttribute("aria-checked"))).toEqual(["true", "false"]);
    expect(within(group).getByRole("menuitem", { name: "Add Instagram account" })).toBeVisible();
    expect(within(menu).getAllByRole("menuitem")).toHaveLength(4);
    for (const row of within(menu).getAllByRole("menuitem")) expect(row).not.toHaveAttribute("aria-checked");
    expect(within(menu).getAllByRole("separator")).toHaveLength(1);
    // The second line is spoken with its row.
    within(menu).getByRole("menuitemradio", {
      name: /^@thesundaysupperclub\.austin\s*, ?Stopped updating\. Reconnect it in Account\.$/,
    });

    // Labels start under each other, beside a picture or an icon.
    const starts = [...menu.querySelectorAll<HTMLElement>("[role^=menuitem]")].map((row) =>
      Math.round(row.children[1].getBoundingClientRect().left),
    );
    expect(new Set(starts).size).toBe(1);
    // As drawn: 296px wide, its end edge on the button's.
    const panel = menu.closest("[data-dropdown-panel]")!.getBoundingClientRect();
    expect(panel.width).toBe(296);
    expect(Math.round(panel.right)).toBe(
      Math.round(canvas.getByRole("button", { name: "Account menu, @demo" }).getBoundingClientRect().right),
    );
  },
};

export const Keyboard: Story = {
  name: "groups — arrows go through every group, stop on a row with a reason, skip one without; type-ahead; Enter",
  render: () => <Switcher />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Account menu, @demo" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const menu = await body().findByRole("menu");
    const row = (name: RegExp) => within(menu).getByRole(/^@/.test(name.source) ? "menuitemradio" : "menuitem", { name });
    await waitFor(() => expect(row(/@demo/)).toHaveFocus());

    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    const add = row(/Add/);
    await waitFor(() => expect(add).toHaveFocus());
    expect(add).toHaveAttribute("aria-disabled", "true");
    expect(add).toHaveAccessibleDescription(reason);
    await waitFor(() => expect(document.querySelector("[role=tooltip]")).toHaveTextContent(reason));

    // Enter and Space do nothing: the menu stays, the row keeps the focus.
    await userEvent.keyboard("{Enter} ");
    expect(menu).toBeInTheDocument();
    expect(add).toHaveFocus();
    expect(canvas.getByTestId("last")).toHaveTextContent("none");

    // Into the next group; Archive, disabled with no reason, is skipped; round to the first row.
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(row(/^Account/)).toHaveFocus());
    await waitFor(() => expect(document.querySelector("[role=tooltip]")).toBeNull());
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(row(/Sign out/)).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(row(/@demo/)).toHaveFocus());
    await userEvent.keyboard("s");
    await waitFor(() => expect(row(/Sign out/)).toHaveFocus());
    await userEvent.keyboard("{Home}{End}");
    await waitFor(() => expect(row(/Sign out/)).toHaveFocus());

    // One Escape closes the menu, also from the dimmed row with its tooltip open.
    await new Promise((resolve) => setTimeout(resolve, 600));
    await userEvent.keyboard("a");
    await waitFor(() => expect(add).toHaveFocus());
    await waitFor(() => expect(document.querySelector("[role=tooltip]")).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("menu")).toBeNull());
    expect(trigger).toHaveFocus();
    expect(document.querySelector("[role=tooltip]")).toBeNull();

    // A choice: chosen with Enter, checked the next time.
    await userEvent.keyboard("{Enter}");
    await body().findByRole("menu");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await waitFor(() => expect(canvas.getByTestId("last")).toHaveTextContent("supper"));
    expect(body().queryByRole("menu")).toBeNull();
    await userEvent.keyboard("{Enter}");
    const again = await body().findByRole("menu");
    expect(within(again).getByRole("menuitemradio", { checked: true })).toHaveTextContent("@thesundaysupperclub.austin");
  },
};

export const ReasonOnPress: Story = {
  name: "disabledReason — a click and a tap show the reason and leave the menu open; Tab closes it",
  render: () => <Switcher />,
  play: async ({ canvas }) => {
    const menu = await openMenu(canvas);
    const add = within(menu).getByRole("menuitem", { name: /Add/ });
    await userEvent.click(add);
    await waitFor(() => expect(document.querySelector("[role=tooltip]")).toHaveTextContent(reason));
    expect(menu).toBeInTheDocument();
    expect(canvas.getByTestId("last")).toHaveTextContent("none");
    await userEvent.tab();
    await waitFor(() => expect(body().queryByRole("menu")).toBeNull());

    const second = await openMenu(canvas);
    const tapped = within(second).getByRole("menuitem", { name: /Add/ });
    for (const type of ["pointerDown", "pointerUp"] as const) {
      fireEvent[type](tapped, { pointerType: "touch", bubbles: true });
    }
    fireEvent.click(tapped);
    await waitFor(() => expect(document.querySelector("[role=tooltip]")).toBeVisible());
    expect(second).toBeInTheDocument();
    await waitFor(() => expect(tapped).toHaveFocus());
  },
};

export const ReasonOff: Story = {
  name: "disabledReason — an enabled row says nothing and works",
  render: () => <Switcher addDisabled={false} />,
  play: async ({ canvas }) => {
    const menu = await openMenu(canvas);
    const add = within(menu).getByRole("menuitem", { name: "Add Instagram account" });
    expect(add).not.toHaveAttribute("aria-disabled");
    expect(add).not.toHaveAccessibleDescription();
    await userEvent.click(add);
    await waitFor(() => expect(canvas.getByTestId("last")).toHaveTextContent("add"));
    expect(body().queryByRole("menu")).toBeNull();
  },
};

export const EscapeInDialog: Story = {
  name: "disabledReason — Escape on the dimmed row in a Dialog closes the menu, not the Dialog",
  render: () => (
    <Dialog open onOpenChange={() => {}}>
      <Dialog.Content title="Settings" size="sm">
        <Dialog.Body>
          <Switcher />
        </Dialog.Body>
      </Dialog.Content>
    </Dialog>
  ),
  play: async () => {
    const dialog = await body().findByRole("dialog", { name: "Settings" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Account menu, @demo" }));
    await body().findByRole("menu");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await waitFor(() => expect(document.querySelector("[role=tooltip]")).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("menu")).toBeNull());
    expect(body().getByRole("dialog", { name: "Settings" })).toBeInTheDocument();
    // The accessibility scan measures contrast: not while the dialog fades in.
    await new Promise((resolve) => setTimeout(resolve, 500));
  },
};

const long = "@thesundaysupperclub.austin";

function NamedIn({ width }: { width: string }) {
  return (
    <div data-testid={width} style={{ width }} className="flex justify-end">
      <MoreMenu
        aria-label={`Account menu, ${long}`}
        avatar={{ name: "Sunday", label: long }}
        items={[{ id: "account", label: "Account" }]}
      />
    </div>
  );
}

export const NameGivesWay: Story = {
  name: "avatar.label — whole, cut with …, then the picture and the arrow; the name is always spoken whole",
  render: () => (
    <div className="flex flex-col gap-4">
      <NamedIn width="24rem" />
      <NamedIn width="12rem" />
      <NamedIn width="7rem" />
    </div>
  ),
  play: async ({ canvas }) => {
    const at = (width: string) => {
      const button = within(canvas.getByTestId(width)).getByRole("button", { name: `Account menu, ${long}` });
      const name = within(button).getByText(long);
      return { button, name, box: button.getBoundingClientRect() };
    };
    await waitFor(() => expect(at("7rem").button).toHaveAttribute("data-fit", "picture"));
    for (const width of ["24rem", "12rem", "7rem"]) {
      expect(at(width).box.height).toBe(44);
      // Never out of its place, with the arrow in it.
      const place = canvas.getByTestId(width).getBoundingClientRect();
      expect(at(width).box.left).toBeGreaterThanOrEqual(place.left - 0.5);
      expect(at(width).button.querySelector("svg.lucide-chevron-down")!.getBoundingClientRect().right).toBeLessThanOrEqual(
        place.right,
      );
    }
    expect(at("24rem").name.scrollWidth).toBeLessThanOrEqual(at("24rem").name.clientWidth);
    expect(at("12rem").name.scrollWidth).toBeGreaterThan(at("12rem").name.clientWidth);
    expect(getComputedStyle(at("12rem").name).textOverflow).toBe("ellipsis");
    expect(at("7rem").name).not.toBeVisible();
    // Room again: the name is back. The first measurements are over, so it is the new width that brings it.
    await frames(4);
    canvas.getByTestId("7rem").style.width = "24rem";
    await waitFor(() => expect(at("7rem").name).toBeVisible());
  },
};

/** Lets the measurements of a change run: each takes a frame, and a new shape may ask for one more. */
async function frames(count: number) {
  for (let frame = 0; frame < count; frame += 1) await new Promise((resolve) => requestAnimationFrame(resolve));
}

export const NameComesBack: Story = {
  name: "avatar.label — the name comes back when a box further out gets wider, or a neighbour gives way or leaves",
  render: () => (
    <div data-testid="page" style={{ width: "24rem" }}>
      <div className="flex items-center">
        <div data-testid="neighbour" className="shrink-0" style={{ width: "4rem", height: "1rem" }} />
        <div className="flex min-w-0">
          <MoreMenu
            aria-label={`Account menu, ${long}`}
            avatar={{ name: "Sunday", label: long }}
            items={[{ id: "account", label: "Account" }]}
          />
        </div>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: `Account menu, ${long}` });
    const name = within(button).getByText(long);
    const page = canvas.getByTestId("page");
    const row = page.firstElementChild!;
    const neighbour = canvas.getByTestId("neighbour");
    const hidden = async () => {
      await waitFor(() => expect(name).not.toBeVisible());
      await frames(4);
      expect(name).not.toBeVisible();
    };
    const shown = () => waitFor(() => expect(name).toBeVisible());
    await shown();

    page.style.width = "10rem";
    await hidden();
    page.style.width = "24rem";
    await shown();

    neighbour.style.width = "18rem";
    await hidden();
    neighbour.style.width = "4rem";
    await shown();

    // One that came later counts too, also when it is taken away.
    const late = document.createElement("div");
    late.style.cssText = "width:14rem;height:1rem;flex:none";
    row.append(late);
    await hidden();
    late.remove();
    await shown();
  },
};

const many = (count: number): MoreMenuItem[] =>
  Array.from({ length: count }, (_, index) => ({ id: `row-${index}`, label: `Row ${index + 1}` }));

export const Height: Story = {
  name: "height — as tall as its rows while there is room; else it scrolls and the arrows bring each row into view",
  render: () => (
    <div className="flex justify-end gap-4">
      <MoreMenu aria-label="Nine" items={many(9)} />
      <MoreMenu aria-label="Sixty" items={many(60)} />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Nine" }));
    const nine = await body().findByRole("menu", { name: "Nine" });
    expect(nine.getBoundingClientRect().height).toBeGreaterThan(240);
    expect(nine.scrollHeight).toBeLessThanOrEqual(nine.clientHeight);
    await userEvent.keyboard("{Escape}");

    await userEvent.click(canvas.getByRole("button", { name: "Sixty" }));
    const sixty = await body().findByRole("menu", { name: "Sixty" });
    const panel = sixty.closest("[data-dropdown-panel]")!.getBoundingClientRect();
    expect(panel.bottom).toBeLessThanOrEqual(window.innerHeight - 7);
    expect(sixty.scrollHeight).toBeGreaterThan(sixty.clientHeight);
    expectHalfRow();
    const inView = (name: string) => {
      const row = within(sixty).getByRole("menuitem", { name });
      expect(row).toHaveFocus();
      const box = row.getBoundingClientRect();
      const view = sixty.getBoundingClientRect();
      expect(box.top).toBeGreaterThanOrEqual(view.top - 1);
      expect(box.bottom).toBeLessThanOrEqual(view.bottom + 1);
    };
    const page = window.scrollY;
    await userEvent.keyboard("{End}");
    await waitFor(() => inView("Row 60"));
    await userEvent.keyboard("{ArrowUp}");
    await waitFor(() => inView("Row 59"));
    await userEvent.keyboard("{Home}");
    await waitFor(() => inView("Row 1"));
    expect(window.scrollY).toBe(page);
    // A wheel or a finger may leave the active row behind: measuring the menu anew does not pull it back.
    sixty.scrollTop = 600;
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(sixty.scrollTop).toBe(600);
    // Closed for the accessibility scan: axe wants a tab stop in a scroller, and a menu's rows are reached by arrows.
    await userEvent.keyboard("{Escape}");
  },
};

function Sort({ picked, rows = 60 }: { picked: number; rows?: number }) {
  const [current, setCurrent] = useState(`row-${picked}`);
  const [last, setLast] = useState("none");
  return (
    <div className="flex items-center justify-end gap-4">
      <p data-testid="last">{last}</p>
      <MoreMenu
        aria-label="Sort"
        items={many(rows).map((item, index) => ({
          ...item,
          description: index % 3 === 1 ? "Two lines" : undefined,
          selected: item.id === current,
        }))}
        onAction={(id) => {
          setLast(id);
          setCurrent(id);
        }}
      />
    </div>
  );
}

/** Two frames and a little: the menu has measured itself anew. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 120));

const parts = () => {
  const menu = document.querySelector<HTMLElement>("[role=menu]")!;
  const panel = menu.closest("[data-dropdown-panel]")!.getBoundingClientRect();
  const rows = [...menu.querySelectorAll<HTMLElement>("[role^=menuitem]")].map((row) => row.getBoundingClientRect());
  return { menu, panel, rows };
};

/** The panel's edge runs through the middle of the last row that shows. */
function expectHalfRow() {
  const { panel, rows } = parts();
  const last = rows.filter((row) => row.top < panel.bottom - 1).at(-1)!;
  expect(Math.abs(last.top + last.height / 2 - panel.bottom)).toBeLessThanOrEqual(1.5);
}

export const OpensOnTheChecked: Story = {
  name: "checked row — the menu opens on it, by Enter, Space, a click, ↓ and ↑; Enter twice changes nothing",
  render: () => <Sort picked={2} rows={5} />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Sort" });
    const checked = async () => {
      await body().findByRole("menu");
      const row = body().getByRole("menuitemradio", { checked: true });
      expect(row).toHaveTextContent("Row 3");
      await waitFor(() => expect(row).toHaveFocus());
    };
    const closed = () => waitFor(() => expect(body().queryByRole("menu")).toBeNull());
    trigger.focus();
    for (const key of ["{Enter}", " ", "{ArrowDown}", "{ArrowUp}"]) {
      await userEvent.keyboard(key);
      await checked();
      await userEvent.keyboard("{Escape}");
      await closed();
    }
    await userEvent.click(trigger);
    await checked();
    // The keys go on from there.
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(parts().menu.querySelectorAll("[role=menuitemradio]")[3]).toHaveFocus());
    await userEvent.keyboard("{Home}");
    await waitFor(() => expect(parts().menu.querySelectorAll("[role=menuitemradio]")[0]).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await closed();
    await userEvent.keyboard("{Enter}");
    await checked();
    await userEvent.keyboard("{Enter}");
    await closed();
    expect(canvas.getByTestId("last")).toHaveTextContent("row-2");
  },
};

export const OpensWithoutChecked: Story = {
  name: "no checked row — opens on the first; ↑ on the last",
  render: () => (
    <div className="flex justify-end">
      <MoreMenu aria-label="Plain" items={many(4)} />
    </div>
  ),
  play: async ({ canvas }) => {
    canvas.getByRole("button", { name: "Plain" }).focus();
    for (const [key, name] of [
      ["{Enter}", "Row 1"],
      ["{ArrowDown}", "Row 1"],
      ["{ArrowUp}", "Row 4"],
    ]) {
      await userEvent.keyboard(key);
      await waitFor(() => expect(body().getByRole("menuitem", { name })).toHaveFocus());
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(body().queryByRole("menu")).toBeNull());
    }
  },
};

export const CheckedBelowTheCut: Story = {
  name: "checked row below the cut — in view on opening, with half of the next; the pointer does not move the list",
  render: () => <Sort picked={40} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Sort" }));
    const row = await body().findByRole("menuitemradio", { checked: true });
    await waitFor(() => expect(row).toHaveFocus());
    await settle();
    const { menu, panel } = parts();
    expect(row.getBoundingClientRect().top).toBeGreaterThanOrEqual(panel.top);
    expect(row.getBoundingClientRect().bottom).toBeLessThanOrEqual(panel.bottom);
    expectHalfRow();
    // Onto the half row: it becomes the active one where it is.
    const half = menu.querySelectorAll<HTMLElement>("[role=menuitemradio]")[41];
    const before = menu.scrollTop;
    fireEvent.pointerMove(half, { pointerType: "mouse", clientX: 5, clientY: 5 });
    await waitFor(() => expect(half).toHaveFocus());
    expect(menu.scrollTop).toBe(before);
    // A key brings the next one in whole.
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(menu.querySelectorAll("[role=menuitemradio]")[42]).toHaveFocus());
    expect(menu.scrollTop).toBeGreaterThan(before);
    await userEvent.keyboard("{Escape}");
  },
};

export const CutThroughARow: Story = {
  name: "cut — the edge runs through the middle of a row: every window height, two-line rows, 200% text",
  render: () => <Sort picked={0} />,
  play: async ({ canvas }) => {
    const viewport = window.visualViewport!;
    const root = document.documentElement;
    const resize = async (height: number) => {
      Object.defineProperty(viewport, "height", { value: height, configurable: true });
      viewport.dispatchEvent(new Event("resize"));
      await settle();
    };
    const trigger = canvas.getByRole("button", { name: "Sort" });
    try {
      for (const size of ["", "200%"]) {
        root.style.fontSize = size;
        await settle();
        const under = trigger.getBoundingClientRect().bottom;
        await userEvent.click(trigger);
        await body().findByRole("menu");
        const row = parts().rows[0].height;
        // Taller and lower again while it is open.
        for (const rows of [6, 5.3, 4.1, 3.6, 7.9]) {
          await resize(under + 12 + rows * row);
          expectHalfRow();
          expect(parts().panel.bottom).toBeLessThanOrEqual(viewport.height - 7.5);
        }
        // Very low: one whole row, inside the window, whichever one has the focus.
        await resize(trigger.getBoundingClientRect().bottom + 30);
        const { panel, rows } = parts();
        expect(panel.top).toBeGreaterThanOrEqual(7.5);
        expect(panel.bottom).toBeLessThanOrEqual(viewport.height - 7.5);
        expect(rows[0].top).toBeGreaterThanOrEqual(panel.top);
        expect(rows[0].bottom).toBeLessThanOrEqual(panel.bottom);
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(body().queryByRole("menu")).toBeNull());
        delete (viewport as { height?: number }).height;
      }
    } finally {
      delete (viewport as { height?: number }).height;
      root.style.fontSize = "";
    }
  },
};
