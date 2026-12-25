import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Avatar } from "../components/atoms/Avatar/Avatar";
import { Input } from "../components/atoms/Input/Input";
import { Combobox, type ComboboxOption } from "../components/molecules/Combobox/Combobox";
import { Select } from "../components/molecules/Select/Select";
import { Dialog } from "../components/organisms/Dialog/Dialog";

/**
 * Browser interaction tests for **Combobox** — run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Combobox",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const fonts: ComboboxOption[] = ["Inter", "Inter Tight", "Lato", "Manrope", "Open Sans", "Roboto", "Roboto Mono", "Work Sans"].map(
  (label) => ({ value: label, label }),
);

const manyFonts: ComboboxOption[] = Array.from({ length: 1800 }, (_, index) => ({
  value: `font-${index}`,
  label: `Family ${String(index).padStart(4, "0")}`,
}));

function FontPicker({
  options = fonts,
  initial = "Inter",
  pickExactMatchOnBlur,
}: {
  options?: ComboboxOption[];
  initial?: string;
  pickExactMatchOnBlur?: boolean;
}) {
  const [family, setFamily] = useState(initial);
  const [weight, setWeight] = useState("400");
  return (
    <div className="flex w-80 flex-col gap-4">
      <Combobox
        label="Headings font"
        options={options}
        value={family}
        onValueChange={setFamily}
        emptyText="No fonts match"
        pickExactMatchOnBlur={pickExactMatchOnBlur}
      />
      <Select
        label="Weight"
        options={["400", "600", "700"].map((value) => ({ value, label: value }))}
        value={weight}
        onValueChange={setWeight}
      />
      <p data-testid="picked">{`${family} ${weight}`}</p>
    </div>
  );
}

export const KeyboardPath: Story = {
  name: "typing narrows, arrows move, Enter picks, focus stays in the field",
  render: () => <FontPicker />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "Headings font" });
    expect(field).toHaveValue("Inter");
    expect(field).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(field);
    await userEvent.clear(field);
    await userEvent.type(field, "rob");
    const list = await waitFor(() => within(document.body).getByRole("listbox", { name: "Headings font" }));
    expect(field).toHaveAttribute("aria-expanded", "true");
    expect(field).toHaveAttribute("aria-controls", list.id);
    expect(within(list).getAllByRole("option").map((option) => option.textContent)).toEqual(["Roboto", "Roboto Mono"]);

    // The first result is active; ↓ moves to the next, and the field names it.
    await userEvent.keyboard("{ArrowDown}");
    const mono = within(list).getByRole("option", { name: "Roboto Mono" });
    expect(field).toHaveAttribute("aria-activedescendant", mono.id);
    expect(field).toHaveFocus();

    // Space types a space; it doesn't pick.
    await userEvent.keyboard(" ");
    expect(field).toHaveValue("rob ");
    await userEvent.keyboard("{Backspace}{ArrowDown}{Enter}");
    expect(field).toHaveValue("Roboto Mono");
    expect(field).toHaveAttribute("aria-expanded", "false");
    expect(field).toHaveFocus();
    // A family pick leaves the weight alone.
    expect(canvas.getByTestId("picked")).toHaveTextContent("Roboto Mono 400");
  },
};

export const EmptyAndEscape: Story = {
  name: "no match says so; Escape closes, a second Escape clears, leaving restores the pick",
  render: () => <FontPicker />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "Headings font" });
    await userEvent.click(field);
    await userEvent.clear(field);
    await userEvent.type(field, "zzz");
    await waitFor(() => expect(within(document.body).getByText("No fonts match", { selector: "p" })).toBeVisible());
    expect(within(document.body).queryByRole("listbox")).toBeNull();
    expect(field).not.toHaveAttribute("aria-activedescendant");
    const status = canvas.getByRole("status");
    expect(status).toHaveTextContent("No fonts match");
    expect(field.getAttribute("aria-describedby")).toContain(status.id);

    await userEvent.keyboard("{Escape}");
    expect(field).toHaveAttribute("aria-expanded", "false");
    expect(field).toHaveValue("zzz");
    await userEvent.keyboard("{Escape}");
    expect(field).toHaveValue("");

    // Typed text that matches nothing isn't a value: leaving puts the pick back.
    await userEvent.type(field, "zz");
    await userEvent.tab();
    expect(field).toHaveValue("Inter");
    expect(canvas.getByTestId("picked")).toHaveTextContent("Inter 400");
  },
};

export const PointerPick: Story = {
  name: "a click on a row picks it",
  render: () => <FontPicker />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "Headings font" });
    await userEvent.click(field);
    const list = await waitFor(() => within(document.body).getByRole("listbox"));
    // Opening shows the whole list with the current pick marked.
    expect(within(list).getAllByRole("option")).toHaveLength(fonts.length);
    expect(within(list).getByRole("option", { name: "Inter" })).toHaveAttribute("aria-selected", "true");
    await userEvent.click(within(list).getByRole("option", { name: "Lato" }));
    expect(field).toHaveValue("Lato");
    expect(field).toHaveFocus();
    expect(canvas.getByTestId("picked")).toHaveTextContent("Lato 400");
  },
};

export const LongList: Story = {
  name: "1,800 options render 50 rows and say how many more",
  render: () => <FontPicker options={manyFonts} />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "Headings font" });
    await userEvent.click(field);
    const list = await waitFor(() => within(document.body).getByRole("listbox"));
    expect(within(list).getAllByRole("option")).toHaveLength(50);
    expect(canvas.getByRole("status")).toHaveTextContent("1,800 results, first 50 shown");
    expect(within(document.body).getByText("1,750 more. Keep typing to narrow.")).toBeVisible();

    await userEvent.clear(field);
    await userEvent.type(field, "1799");
    await waitFor(() => expect(within(list).getAllByRole("option").map((option) => option.textContent)).toEqual(["Family 1799"]));
    await userEvent.keyboard("{Enter}");
    expect(field).toHaveValue("Family 1799");
  },
};

const cities: ComboboxOption[] = [
  ["4671654", "Austin", "Texas"],
  ["5024719", "Austin", "Minnesota"],
  ["4250542", "Springfield", "Illinois"],
  ["4409896", "Springfield", "Missouri"],
  ["4951788", "Springfield", "Massachusetts"],
  ["5392171", "San Jose", "California"],
  ["5391811", "San Diego", "California"],
  ["5391959", "San Francisco", "California"],
  ["5392900", "Santa Ana", "California"],
  ["5393052", "Santa Clara", "California"],
  ["5393015", "Santa Barbara", "California"],
].map(([value, label, description]) => ({ value, label, description }));

/** A server search with a fixed wait; "zzz" fails, so the failed line can be checked. */
function ServerCityPicker({ wait = 500 }: { wait?: number }) {
  const [city, setCity] = useState("4671654");
  const [result, setResult] = useState<{ options: ComboboxOption[]; total: number }>({ options: [], total: 0 });
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  return (
    <div className="flex w-80 flex-col gap-4">
      <Combobox
        label="City"
        options={result.options}
        totalResults={result.total}
        filter={false}
        minQueryLength={2}
        descriptionPlacement="end"
        loading={loading}
        errorText={failed ? "Couldn’t search cities. Try again." : undefined}
        emptyText="No city matches"
        emptyDescription="Check the spelling, or pick the nearest larger city."
        moreText={(shown, total) => `Showing ${shown} of ${total}. Keep typing to narrow it down.`}
        resultsText={(shown, total) => `${shown} cities, ${total} in all`}
        clearable
        clearLabel="Clear city"
        value={city}
        valueLabel="Austin"
        onValueChange={setCity}
        onInputChange={(text) => {
          window.clearTimeout(timer.current);
          setFailed(false);
          const query = text.trim().toLowerCase();
          if (query.length < 2) {
            setResult({ options: [], total: 0 });
            setLoading(false);
            return;
          }
          setLoading(true);
          timer.current = window.setTimeout(() => {
            setLoading(false);
            if (query === "zzz") {
              setFailed(true);
              setResult({ options: [], total: 0 });
              return;
            }
            const found = cities.filter((option) => option.label.toLowerCase().startsWith(query));
            setResult({ options: found.slice(0, 5), total: found.length });
          }, wait);
        }}
      />
      <Combobox label="Region" options={[]} disabled disabledReason="Choose a country first" placeholder="Search regions" />
      <p data-testid="city">{city}</p>
    </div>
  );
}

export const ServerSearch: Story = {
  name: "server results: Searching… after 300ms, a first page with a total, two-part names, clear",
  render: () => <ServerCityPicker />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "City" });
    // The saved pick shows by `valueLabel` before any search has run.
    expect(field).toHaveValue("Austin");

    await userEvent.click(field);
    await userEvent.clear(field);
    await userEvent.type(field, "sa");
    expect(field).toHaveAttribute("aria-busy", "true");
    // Nothing for the first 300ms, then one line.
    expect(within(document.body).queryByText("Searching…", { selector: "p" })).toBeNull();
    await waitFor(() => expect(within(document.body).getByText("Searching…", { selector: "p" })).toBeVisible());

    const list = await waitFor(() => within(document.body).getByRole("listbox", { name: "City" }), { timeout: 2000 });
    expect(within(list).getAllByRole("option")).toHaveLength(5);
    // The description is part of the option's name, after the label.
    expect(within(list).getByRole("option", { name: "San Jose, California" })).toBeVisible();
    expect(within(document.body).getByText("Showing 5 of 6. Keep typing to narrow it down.")).toBeVisible();
    await waitFor(() => expect(canvas.getAllByRole("status").some((node) => node.textContent === "5 cities, 6 in all")).toBe(true));

    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(field).toHaveValue("San Diego");
    expect(canvas.getByTestId("city")).toHaveTextContent("5391811");

    // The clear control empties the field and the value; focus stays in the field.
    await userEvent.click(canvas.getByRole("button", { name: "Clear city" }));
    expect(field).toHaveValue("");
    expect(field).toHaveFocus();
    expect(canvas.getByTestId("city")).toHaveTextContent(/^$/);
    expect(canvas.queryByRole("button", { name: "Clear city" })).toBeNull();
  },
};

export const ServerSearchStates: Story = {
  name: "server results: no match with a second line, a failed search, ambiguous text isn't a pick",
  render: () => <ServerCityPicker wait={50} />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "City" });
    await userEvent.click(field);
    await userEvent.clear(field);
    await userEvent.type(field, "qq");
    await waitFor(() => expect(within(document.body).getByText("No city matches", { selector: "p" })).toBeVisible());
    expect(within(document.body).getByText("Check the spelling, or pick the nearest larger city.")).toBeVisible();
    await waitFor(() =>
      expect(canvas.getAllByRole("status").some((node) => node.textContent?.startsWith("No city matches. Check the spelling"))).toBe(true),
    );

    await userEvent.clear(field);
    await userEvent.type(field, "zzz");
    await waitFor(() => expect(within(document.body).getByText("Couldn’t search cities. Try again.", { selector: "p" })).toBeVisible());
    expect(field).toHaveValue("zzz");

    // "Springfield" names three options: leaving keeps the last pick rather than guessing.
    await userEvent.clear(field);
    await userEvent.type(field, "Springfield");
    await waitFor(() => expect(within(document.body).getAllByRole("option")).toHaveLength(3));
    await userEvent.tab();
    expect(field).toHaveValue("Austin");
    expect(canvas.getByTestId("city")).toHaveTextContent("4671654");

    // A disabled field says why: the placeholder, and its description.
    const region = canvas.getByRole("combobox", { name: "Region" });
    expect(region).toBeDisabled();
    expect(region).toHaveAttribute("placeholder", "Choose a country first");
    expect(region).toHaveAccessibleDescription(/^\s*Choose a country first\s*$/);
  },
};

export const StalePick: Story = {
  name: "server results: typing clears the active row, so Enter never picks a row from the text before",
  render: () => <ServerCityPicker wait={800} />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "City" });
    await userEvent.click(field);
    await userEvent.clear(field);
    await userEvent.type(field, "spring");
    const list = await waitFor(() => within(document.body).getByRole("listbox", { name: "City" }), { timeout: 3000 });
    await waitFor(() => expect(list).not.toHaveAttribute("aria-busy"));
    await userEvent.keyboard("{ArrowDown}");
    expect(field).toHaveAttribute("aria-activedescendant", within(list).getAllByRole("option")[1].id);

    // A keystroke starts a new search: the old rows stay, busy, and none of them is active.
    await userEvent.type(field, "x");
    expect(within(list).getAllByRole("option")).toHaveLength(3);
    expect(list).toHaveAttribute("aria-busy", "true");
    expect(field).not.toHaveAttribute("aria-activedescendant");
    await userEvent.keyboard("{Enter}");
    expect(field).toHaveValue("springx");
    expect(canvas.getByTestId("city")).toHaveTextContent("4671654");

    // The search ends with no match; the busy flag goes with it.
    const empty = await waitFor(() => within(document.body).getByText("No city matches", { selector: "p" }), { timeout: 3000 });
    expect(empty.parentElement).not.toHaveAttribute("aria-busy");
  },
};

export const ArrowDuringSearch: Story = {
  name: "server results: ↓ during a search chooses a row on purpose; it stays chosen when the results keep it",
  render: () => <ServerCityPicker wait={800} />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "City" });
    await userEvent.click(field);
    await userEvent.clear(field);
    await userEvent.type(field, "spr");
    const list = await waitFor(() => within(document.body).getByRole("listbox", { name: "City" }), { timeout: 3000 });
    await waitFor(() => expect(list).not.toHaveAttribute("aria-busy"));
    // The results came after the last keystroke: the first row is active, as with a local filter.
    expect(field).toHaveAttribute("aria-activedescendant", within(list).getAllByRole("option")[0].id);

    await userEvent.type(field, "i");
    expect(field).not.toHaveAttribute("aria-activedescendant");
    // ↓ after the keystroke is a choice, even while the search runs.
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    const missouri = within(list).getByRole("option", { name: "Springfield, Missouri" });
    expect(field).toHaveAttribute("aria-activedescendant", missouri.id);
    await waitFor(() => expect(list).not.toHaveAttribute("aria-busy"), { timeout: 3000 });
    expect(field).toHaveAttribute("aria-activedescendant", within(list).getByRole("option", { name: "Springfield, Missouri" }).id);
    await userEvent.keyboard("{Enter}");
    expect(canvas.getByTestId("city")).toHaveTextContent("4409896");
  },
};

export const EnterWhileLoading: Story = {
  name: "server results: Enter while the search runs picks nothing and keeps the typed text",
  render: () => <ServerCityPicker wait={800} />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "City" });
    await userEvent.click(field);
    await userEvent.clear(field);
    // No rows yet: the first search is still running.
    await userEvent.type(field, "york");
    expect(field).toHaveAttribute("aria-busy", "true");
    expect(within(document.body).queryByRole("option")).toBeNull();
    await userEvent.keyboard("{Enter}");
    expect(field).toHaveValue("york");
    expect(field).toHaveFocus();
    expect(canvas.getByTestId("city")).toHaveTextContent("4671654");
    // The search ends; the text is still there to keep editing.
    await waitFor(() => expect(within(document.body).getByText("No city matches", { selector: "p" })).toBeVisible(), {
      timeout: 3000,
    });
    expect(field).toHaveValue("york");

    // Again over the rows of the search before: Enter during the next search picks nothing either.
    await userEvent.clear(field);
    await userEvent.type(field, "spring");
    const list = await waitFor(() => within(document.body).getByRole("listbox", { name: "City" }), { timeout: 3000 });
    await waitFor(() => expect(list).not.toHaveAttribute("aria-busy"));
    await userEvent.type(field, "f");
    expect(list).toHaveAttribute("aria-busy", "true");
    await userEvent.keyboard("{Enter}");
    expect(field).toHaveValue("springf");
    expect(canvas.getByTestId("city")).toHaveTextContent("4671654");
  },
};

/** The one row drawn with the active fill — it must be the row Enter picks (`aria-activedescendant`). */
async function expectFilledRowIsActive(field: HTMLElement, label: string) {
  const list = within(document.body).getByRole("listbox");
  const rows = within(list).getAllByRole("option");
  const filled = rows.filter((row) => row.hasAttribute("data-active"));
  expect(filled).toHaveLength(1);
  expect(filled[0]).toHaveAccessibleName(label);
  expect(field).toHaveAttribute("aria-activedescendant", filled[0].id);
  // Drawn, not only marked: the fill (it fades in on the fast tier) differs from a resting row's.
  const rest = rows.find((row) => !row.hasAttribute("data-active"));
  if (rest != null) {
    await waitFor(() => expect(getComputedStyle(filled[0]).backgroundColor).not.toBe(getComputedStyle(rest).backgroundColor));
  }
}

export const EnterPicksTheFilledRow: Story = {
  name: "the row Enter picks is the filled row: after typing, when results arrive, and when they change",
  render: () => (
    <div className="flex flex-col gap-8">
      <FontPicker />
      <ServerCityPicker wait={400} />
    </div>
  ),
  play: async ({ canvas }) => {
    // A local filter: every keystroke narrows, and the first result is filled.
    const font = canvas.getByRole("combobox", { name: "Headings font" });
    await userEvent.click(font);
    await userEvent.clear(font);
    await userEvent.type(font, "o");
    await waitFor(() => expectFilledRowIsActive(font, "Open Sans"));
    await userEvent.type(font, "b");
    // "ob" is inside "Roboto" and "Roboto Mono" only; the fill moves to the new first row.
    await waitFor(() => expectFilledRowIsActive(font, "Roboto"));
    await userEvent.keyboard("{Enter}");
    expect(font).toHaveValue("Roboto");

    // Server results: none filled while the search runs, the first row filled once they arrive.
    const city = canvas.getByRole("combobox", { name: "City" });
    await userEvent.click(city);
    await userEvent.clear(city);
    await userEvent.type(city, "sa");
    const list = await waitFor(() => within(document.body).getByRole("listbox", { name: "City" }), { timeout: 3000 });
    await waitFor(() => expect(list).not.toHaveAttribute("aria-busy"));
    await expectFilledRowIsActive(city, "San Jose, California");

    // The results change while typing: during the search nothing is filled, then the new first row is.
    await userEvent.type(city, "nta");
    expect(within(list).getAllByRole("option").filter((row) => row.hasAttribute("data-active"))).toHaveLength(0);
    expect(city).not.toHaveAttribute("aria-activedescendant");
    await waitFor(() => expect(list).not.toHaveAttribute("aria-busy"), { timeout: 3000 });
    await expectFilledRowIsActive(city, "Santa Ana, California");
    // ↓ moves the fill and the pick together.
    await userEvent.keyboard("{ArrowDown}");
    await expectFilledRowIsActive(city, "Santa Clara, California");
    await userEvent.keyboard("{Enter}");
    expect(city).toHaveValue("Santa Clara");
    expect(canvas.getByTestId("city")).toHaveTextContent("5393052");
  },
};

function FieldAt({ place }: { place: "top" | "bottom" }) {
  return (
    <div className={place === "bottom" ? "flex h-[calc(100vh-2rem)] w-80 flex-col justify-end" : "w-80"}>
      <Combobox label="Headings font" options={fonts} defaultValue="Inter" />
    </div>
  );
}

export const OpensUpward: Story = {
  name: "near the bottom of the screen the list opens above the field",
  render: () => <FieldAt place="bottom" />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "Headings font" });
    await userEvent.click(field);
    const list = await waitFor(() => within(document.body).getByRole("listbox"));
    const panel = list.closest<HTMLElement>("[data-dropdown-panel]")!;
    await waitFor(() => expect(panel).toHaveAttribute("data-side", "top"));
    const fieldBox = field.getBoundingClientRect();
    const panelBox = panel.getBoundingClientRect();
    expect(panelBox.bottom).toBeLessThanOrEqual(fieldBox.top);
    expect(panelBox.top).toBeGreaterThanOrEqual(0);
    // Every row fits: nothing is cut off at the screen's edge.
    expect(panelBox.bottom).toBeGreaterThan(fieldBox.top - 12);
    await userEvent.keyboard("{Escape}");
  },
};

export const OpensDownward: Story = {
  name: "with room below the list opens under the field",
  render: () => <FieldAt place="top" />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "Headings font" });
    await userEvent.click(field);
    const list = await waitFor(() => within(document.body).getByRole("listbox"));
    const panel = list.closest<HTMLElement>("[data-dropdown-panel]")!;
    expect(panel).toHaveAttribute("data-side", "bottom");
    expect(panel.getBoundingClientRect().top).toBeGreaterThanOrEqual(field.getBoundingClientRect().bottom);
    await userEvent.keyboard("{Escape}");
  },
};

export const PointerMovesActive: Story = {
  name: "the pointer moves the one active row; a list scrolling under a still pointer doesn't take it back",
  render: () => <FontPicker options={manyFonts} />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "Headings font" });
    await userEvent.click(field);
    await userEvent.clear(field);
    const list = await waitFor(() => within(document.body).getByRole("listbox"));
    const options = () => within(list).getAllByRole("option");
    const activeRows = () => options().filter((option) => option.hasAttribute("data-active"));

    // ↓ to row 2, then the pointer to row 5: one active row, and it is row 5.
    await userEvent.keyboard("{ArrowDown}");
    expect(field).toHaveAttribute("aria-activedescendant", options()[1].id);
    await userEvent.hover(options()[4]);
    expect(activeRows()).toEqual([options()[4]]);
    expect(field).toHaveAttribute("aria-activedescendant", options()[4].id);
    // No row draws a fill of its own under the pointer: only the active row is filled.
    for (const option of options()) {
      if (option !== options()[4]) expect(option.className).toContain("hover:bg-transparent");
    }

    // ↓ moves on from row 5.
    await userEvent.keyboard("{ArrowDown}");
    expect(activeRows()).toEqual([options()[5]]);
    expect(field).toHaveAttribute("aria-activedescendant", options()[5].id);

    // ↓ scrolls the list; rows passing under the still pointer get enter events, not pointermove.
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    for (const type of ["pointerover", "pointerenter", "mouseover", "mouseenter"]) {
      options()[3].dispatchEvent(new MouseEvent(type, { bubbles: type.endsWith("over") }));
    }
    expect(activeRows()).toEqual([options()[8]]);
    expect(field).toHaveAttribute("aria-activedescendant", options()[8].id);

    // WebKit also fires pointermove when the list scrolls under a still pointer: same position, so ignored.
    const moveAt = (row: HTMLElement, x: number, y: number) =>
      row.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: x, clientY: y, pointerType: "mouse" }));
    moveAt(options()[2], 40, 40);
    // pointermove updates at continuous priority, so the row changes on the next frame.
    await waitFor(() => expect(activeRows()).toEqual([options()[2]]));
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    moveAt(options()[6], 40, 40);
    await new Promise((resolve) => window.setTimeout(resolve, 100));
    expect(activeRows()).toEqual([options()[4]]);
    // A real move (a new position) still moves the active row.
    moveAt(options()[6], 40, 48);
    await waitFor(() => expect(activeRows()).toEqual([options()[6]]));
    await userEvent.keyboard("{Escape}");
  },
};

export const BlurPicksExactByDefault: Story = {
  name: "by default, leaving with an exact label picks it",
  render: () => <FontPicker />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "Headings font" });
    await userEvent.click(field);
    await userEvent.clear(field);
    await userEvent.type(field, "roboto");
    await userEvent.tab();
    expect(field).toHaveValue("Roboto");
    expect(canvas.getByTestId("picked")).toHaveTextContent("Roboto 400");
  },
};

export const BlurNeverPicks: Story = {
  name: "pickExactMatchOnBlur={false}: leaving puts the last pick back; Enter and a click still pick",
  render: () => <FontPicker pickExactMatchOnBlur={false} />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "Headings font" });
    // An exact label, then Tab: nothing is picked and the earlier pick comes back.
    await userEvent.click(field);
    await userEvent.clear(field);
    await userEvent.type(field, "Roboto");
    await userEvent.tab();
    expect(field).toHaveValue("Inter");
    expect(canvas.getByTestId("picked")).toHaveTextContent("Inter 400");

    // Enter picks.
    await userEvent.click(field);
    await userEvent.clear(field);
    await userEvent.type(field, "Roboto");
    await userEvent.keyboard("{Enter}");
    expect(field).toHaveValue("Roboto");
    expect(canvas.getByTestId("picked")).toHaveTextContent("Roboto 400");

    // A later exact label and Tab: the pick made with Enter comes back.
    await userEvent.clear(field);
    await userEvent.type(field, "Lato");
    await userEvent.tab();
    expect(field).toHaveValue("Roboto");
    expect(canvas.getByTestId("picked")).toHaveTextContent("Roboto 400");

    // A click picks.
    await userEvent.click(field);
    await userEvent.clear(field);
    await userEvent.type(field, "Lato");
    await userEvent.click(within(document.body).getByRole("option", { name: "Lato" }));
    expect(field).toHaveValue("Lato");
    expect(canvas.getByTestId("picked")).toHaveTextContent("Lato 400");
  },
};

export const BlurNeverPicksFromEmpty: Story = {
  name: "pickExactMatchOnBlur={false} with no pick yet: leaving empties the field",
  render: () => <FontPicker initial="" pickExactMatchOnBlur={false} />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "Headings font" });
    await userEvent.click(field);
    await userEvent.type(field, "Roboto");
    await userEvent.tab();
    expect(field).toHaveValue("");
    expect(canvas.getByTestId("picked")).toHaveTextContent(/^400$/);
  },
};

export const DefaultEnterAndClickPick: Story = {
  name: "by default, Enter and a click pick too",
  render: () => <FontPicker />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "Headings font" });
    await userEvent.click(field);
    await userEvent.clear(field);
    await userEvent.type(field, "Roboto");
    await userEvent.keyboard("{Enter}");
    expect(canvas.getByTestId("picked")).toHaveTextContent("Roboto 400");
    await userEvent.click(field);
    await userEvent.clear(field);
    await userEvent.type(field, "Lato");
    await userEvent.click(within(document.body).getByRole("option", { name: "Lato" }));
    expect(canvas.getByTestId("picked")).toHaveTextContent("Lato 400");
  },
};

const pinnedLogos: ComboboxOption[] = [
  { value: "first-letter", label: "First letter", pinned: true },
  ...["Sephora", "Chase", "Nike", "Glossier", "Patagonia", "Spotify", "Sweetgreen", "Allbirds"].map((label) => ({
    value: label.toLowerCase(),
    label,
  })),
];

function LogoPicker({ maxResults }: { maxResults?: number }) {
  const [logo, setLogo] = useState("first-letter");
  return (
    <div className="w-80">
      <Combobox label="Logo" options={pinnedLogos} value={logo} onValueChange={setLogo} maxResults={maxResults} emptyText="No logo matches" />
      <p data-testid="logo">{logo}</p>
    </div>
  );
}

const activeOption = (field: HTMLElement) => document.getElementById(field.getAttribute("aria-activedescendant") ?? "");

export const PinnedOption: Story = {
  name: "pinned: stays first, not counted; typing makes the first match active, no match the pinned row",
  render: () => <LogoPicker />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "Logo" });
    const status = canvas.getByRole("status");
    // Nothing typed: the picked row is active, as in any list.
    await userEvent.click(field);
    const list = await waitFor(() => within(document.body).getByRole("listbox", { name: "Logo" }));
    expect(within(list).getAllByRole("option")).toHaveLength(9);
    await waitFor(() => expect(activeOption(field)).toHaveTextContent("First letter"));
    // The count leaves the pinned row out.
    await waitFor(() => expect(status).toHaveTextContent(/^8 results$/));

    await userEvent.clear(field);
    await userEvent.type(field, "se");
    const options = () => within(document.body).getAllByRole("option");
    await waitFor(() => expect(options().map((option) => option.textContent)).toEqual(["First letter", "Sephora", "Chase"]));
    expect(activeOption(field)).toHaveTextContent("Sephora");
    await waitFor(() => expect(status).toHaveTextContent(/^2 results$/));
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvas.getByTestId("logo")).toHaveTextContent("sephora"));
    expect(field).toHaveValue("Sephora");

    // No match: only the pinned row, and it is active; the live region says there is no match.
    await userEvent.clear(field);
    await userEvent.type(field, "zzz");
    await waitFor(() => expect(options().map((option) => option.textContent)).toEqual(["First letter"]));
    expect(activeOption(field)).toHaveTextContent("First letter");
    await waitFor(() => expect(status).toHaveTextContent(/^No logo matches$/));
    expect(within(document.body).queryByText("No logo matches", { selector: "p" })).toBeNull();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvas.getByTestId("logo")).toHaveTextContent("first-letter"));

    // Emptied by typing: the picked row is active again.
    await userEvent.clear(field);
    await userEvent.type(field, "n");
    await waitFor(() => expect(activeOption(field)).toHaveTextContent("Nike"));
    await userEvent.keyboard("{Backspace}");
    await waitFor(() => expect(activeOption(field)).toHaveTextContent("First letter"));
    await userEvent.keyboard("{Escape}");
  },
};

export const PinnedNotInMore: Story = {
  name: "pinned: \"N more\" and the count leave the pinned row out; maxResults counts results only",
  render: () => <LogoPicker maxResults={3} />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "Logo" });
    await userEvent.click(field);
    await userEvent.clear(field);
    const options = () => within(document.body).getAllByRole("option");
    await waitFor(() => expect(options()).toHaveLength(4));
    expect(options()[0]).toHaveTextContent("First letter");
    expect(within(document.body).getByText("5 more. Keep typing to narrow.")).toBeInTheDocument();
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("8 results, first 3 shown. Keep typing to narrow."));
    // ↓ from the first match moves through the results; ↑ reaches the pinned row.
    await userEvent.type(field, "s");
    await waitFor(() => expect(activeOption(field)).toHaveTextContent("Sephora"));
    await userEvent.keyboard("{ArrowUp}");
    expect(activeOption(field)).toHaveTextContent("First letter");
    await userEvent.keyboard("{Escape}");
  },
};

const tagRows: { value: string; label: string; group: string }[] = [
  ["Food", "Food & drink"],
  ["Recipes", "Food & drink"],
  ["Baking", "Food & drink"],
  ["Restaurants", "Food & drink"],
  ["Coffee", "Food & drink"],
  ["Fashion", "Fashion"],
  ["Menswear", "Fashion"],
  ["Sneakers", "Fashion"],
  ["Thrift & vintage", "Fashion"],
  ["Travel", "Travel"],
  ["Hotels", "Travel"],
  ["Road trips", "Travel"],
  ["Fitness", "Health"],
  ["Running", "Health"],
].map(([label, group]) => ({ value: label.toLowerCase(), label, group }));

function TagField({ initial = ["food", "recipes"] }: { initial?: string[] }) {
  const [tags, setTags] = useState(initial);
  const [typed, setTyped] = useState("");
  const [suggested, setSuggested] = useState("");
  const query = typed.trim().toLowerCase();
  const matches = tagRows.filter((tag) => tag.label.toLowerCase().includes(query));
  const options: ComboboxOption[] = matches.map((tag) => ({
    value: tag.value,
    label: tag.label,
    end: tags.includes(tag.value) ? "Added" : tag.group,
    unavailable: tags.includes(tag.value),
  }));
  if (query !== "" && matches.length === 0) {
    options.push({ value: `suggest:${typed.trim()}`, label: `Suggest “${typed.trim()}”`, action: true });
  }
  return (
    <div className="flex w-80 flex-col gap-3">
      <Combobox
        label="Tags"
        labelEnd={`${tags.length} of 5`}
        placeholder="Search tags"
        options={options}
        filter={false}
        inputValue={typed}
        onInputChange={setTyped}
        value=""
        onValueChange={(next) => {
          if (next.startsWith("suggest:")) setSuggested(next.slice(8));
          else if (next !== "") setTags([...tags, next]);
          setTyped("");
        }}
        emptyText={`No tag matches “${typed.trim()}”`}
        emptyDescription="Try a broader word, or suggest it as a new tag."
        closeOnSelect={false}
        listHeight="lg"
        listAppearance="floating"
      />
      <p data-testid="tags">{tags.join(", ")}</p>
      <p data-testid="suggested">{suggested}</p>
    </div>
  );
}

export const TagPickerKeyboard: Story = {
  name: "tags: Added rows are reached but not picked, a search highlights the first pickable row, the list stays open",
  render: () => <TagField />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "Tags" });
    // The count is on the label's line and in the description.
    await expect(field).toHaveAccessibleDescription(expect.stringContaining("2 of 5"));
    await userEvent.click(field);
    const list = await waitFor(() => within(document.body).getByRole("listbox", { name: "Tags" }));
    // Food and Recipes are added: the first pickable row is Baking.
    await waitFor(() => expect(activeOption(field)).toHaveTextContent("Baking"));
    const food = within(list).getByRole("option", { name: "Food, Added" });
    await expect(food).toHaveAttribute("aria-disabled", "true");
    await expect(getComputedStyle(food).opacity).toBe("1");
    // ↑ reaches Recipes (added); Enter picks nothing.
    await userEvent.keyboard("{ArrowUp}");
    await expect(activeOption(field)).toHaveTextContent("Recipes");
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByTestId("tags")).toHaveTextContent("food, recipes");
    // A tap on an added row picks nothing either.
    await userEvent.click(food);
    await expect(canvas.getByTestId("tags")).toHaveTextContent("food, recipes");
    // Typing a new search highlights its first pickable row; Enter picks it and the list stays open.
    await userEvent.type(field, "re");
    await waitFor(() => expect(activeOption(field)).toHaveTextContent("Restaurants"));
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvas.getByTestId("tags")).toHaveTextContent("food, recipes, restaurants"));
    await expect(field).toHaveValue("");
    await expect(field).toHaveAttribute("aria-expanded", "true");
    await expect(field).toHaveFocus();
    await expect(field).toHaveAccessibleDescription(expect.stringContaining("3 of 5"));
    await userEvent.keyboard("{Escape}");
  },
};

export const TagPickerSuggest: Story = {
  name: "tags: no match keeps the empty text at full strength above a pickable action row",
  render: () => <TagField />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "Tags" });
    await userEvent.click(field);
    await userEvent.type(field, "Beekeeping");
    const action = await waitFor(() => within(document.body).getByRole("option", { name: "Suggest “Beekeeping”" }));
    await waitFor(() => expect(activeOption(field)).toBe(action));
    const line = within(document.body).getByText("No tag matches “Beekeeping”");
    // Above the row, in the text colour.
    await expect(line.compareDocumentPosition(action) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await expect(getComputedStyle(line).color).toBe(getComputedStyle(field).color);
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvas.getByTestId("suggested")).toHaveTextContent("Beekeeping"));
    await userEvent.keyboard("{Escape}");
  },
};

export const TagPickerHeight: Story = {
  name: "tags: a tall list ends halfway through a row, 8px under the field, and stays above a dialog's footer",
  render: function TagPickerHeightRender() {
    return (
      <Dialog open onOpenChange={() => undefined}>
        <Dialog.Content size="sm" title="Edit profile">
          <Dialog.Body>
            <TagField initial={[]} />
            {["Country", "State", "City", "Website"].map((label) => (
              <Input key={label} label={label} />
            ))}
          </Dialog.Body>
          <Dialog.Footer cancel primary={{ label: "Save" }} />
        </Dialog.Content>
      </Dialog>
    );
  },
  play: async () => {
    const page = within(document.body);
    const dialog = await page.findByRole("dialog", { name: "Edit profile" });
    await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"), { timeout: 3000 });
    const field = within(dialog).getByRole("combobox", { name: "Tags" });
    await userEvent.click(field);
    const list = await waitFor(() => page.getByRole("listbox", { name: "Tags" }));
    const panel = list.closest<HTMLElement>("[data-dropdown-panel]")!;
    await waitFor(() => expect(panel.getBoundingClientRect().height).toBeGreaterThan(100));
    // The press can scroll the dialog's body; the list follows its field a frame later.
    await waitFor(() =>
      expect(Math.round(panel.getBoundingClientRect().top - field.parentElement!.getBoundingClientRect().bottom)).toBe(8),
    );
    const box = panel.getBoundingClientRect();
    const footer = dialog.querySelector<HTMLElement>("[data-dialog-footer]")!.getBoundingClientRect();
    await expect(box.bottom).toBeLessThanOrEqual(footer.top);
    await expect(box.height).toBeLessThanOrEqual(310);
    // The bottom edge cuts a row in half: some row straddles it.
    const rows = within(list).getAllByRole("option").map((row) => row.getBoundingClientRect());
    const cut = rows.find((row) => row.top < box.bottom - 1 && row.bottom > box.bottom + 1);
    await expect(cut).toBeDefined();
    await userEvent.keyboard("{Escape}");
  },
};

function PinnedClearField() {
  const [value, setValue] = useState("nike");
  const options: ComboboxOption[] = [
    { value: "first-letter", label: "First letter", pinned: true },
    ...["Sephora", "Chase", "Nike", "Glossier"].map((name) => ({ value: name.toLowerCase(), label: name })),
  ];
  return (
    <div className="flex flex-col gap-4">
      <Combobox label="Logo" options={options} value={value} onValueChange={setValue} />
      <output data-testid="value">{value}</output>
      <button type="button">After</button>
    </div>
  );
}

export const PinnedClearKeys: Story = {
  name: "pinned row: clear the text and Enter does what leaving does; open and Enter without typing keeps the pick",
  render: () => <PinnedClearField />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "Logo" });
    const value = canvas.getByTestId("value");
    // What leaving does with the text emptied (Tab).
    await userEvent.click(field);
    await userEvent.clear(field);
    await userEvent.tab();
    const afterTab = value.textContent;
    await expect(afterTab).not.toBe("nike");

    // Pick Nike again, then clear and press Enter: the same as Tab, not the old pick.
    await userEvent.click(field);
    await userEvent.keyboard("Nike{Enter}");
    await waitFor(() => expect(value.textContent).toBe("nike"));
    await userEvent.clear(field);
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(value.textContent).toBe(afterTab));

    // Pick Nike again; open the list and press Enter without typing: the pick stays.
    await userEvent.click(canvas.getByRole("button", { name: "After" }));
    await userEvent.click(field);
    await userEvent.keyboard("Nike{Enter}");
    await waitFor(() => expect(value.textContent).toBe("nike"));
    await userEvent.click(canvas.getByRole("button", { name: "After" }));
    await userEvent.click(field);
    if (field.getAttribute("aria-expanded") !== "true") await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await waitFor(() => expect(field).toHaveAttribute("aria-expanded", "true"));
    await userEvent.keyboard("{Enter}");
    await expect(value.textContent).toBe("nike");
    await expect(field).toHaveValue("Nike");
  },
};

const avatarBrands = [
  "Aesop", "Bobbi Brown", "Clinique", "Dior", "Estée Lauder", "Fenty", "Glossier", "Hourglass", "Ilia", "Jo Malone",
  "Kiehl's", "Laneige", "MAC", "Nars", "Ouai",
];

function StartRowsField({ starts, listHeight }: { starts: boolean; listHeight: "md" | "lg" }) {
  const [value, setValue] = useState<string | undefined>(undefined);
  const options: ComboboxOption[] = avatarBrands.map((name) => ({
    value: name,
    label: name,
    start: starts ? <Avatar name={name} size="sm" appearance="filled" decorative /> : undefined,
  }));
  return (
    <Combobox
      label={starts ? "Brand with logo" : "Brand"}
      options={options}
      value={value}
      onValueChange={setValue}
      listHeight={listHeight}
    />
  );
}

export const StartRows: Story = {
  name: "rows with a 24px start item: 38px row to row with a mouse; md shows six rows; lg ends halfway through a row",
  render: () => (
    <div className="flex flex-col gap-6" style={{ paddingBottom: 420 }}>
      <StartRowsField starts listHeight="md" />
    </div>
  ),
  play: async ({ canvas }) => {
    const page = within(document.body);
    await userEvent.click(canvas.getByRole("combobox", { name: "Brand with logo" }));
    const list = await waitFor(() => page.getByRole("listbox", { name: "Brand with logo" }));
    const rows = within(list).getAllByRole("option").map((row) => row.getBoundingClientRect());
    await expect(Math.round(rows[0]!.height)).toBe(36);
    await expect(Math.round(rows[1]!.top - rows[0]!.top)).toBe(38);
    const panel = list.closest<HTMLElement>("[data-dropdown-panel]")!.getBoundingClientRect();
    // Six whole rows inside the 240px list.
    await expect(rows.filter((row) => row.bottom <= panel.bottom).length).toBeGreaterThanOrEqual(6);
    await expect(panel.height).toBeLessThanOrEqual(240);
    await userEvent.keyboard("{Escape}");
  },
};

export const StartRowsPeek: Story = {
  name: "lg list with and without start items ends halfway through a row",
  render: () => (
    <div className="flex flex-col gap-6" style={{ paddingBottom: 420 }}>
      <StartRowsField starts listHeight="lg" />
      <StartRowsField starts={false} listHeight="lg" />
    </div>
  ),
  play: async ({ canvas }) => {
    const page = within(document.body);
    for (const name of ["Brand with logo", "Brand"]) {
      await userEvent.click(canvas.getByRole("combobox", { name }));
      const list = await waitFor(() => page.getByRole("listbox", { name }));
      const panel = list.closest<HTMLElement>("[data-dropdown-panel]")!;
      await waitFor(() => expect(panel.getBoundingClientRect().height).toBeGreaterThan(100));
      const box = panel.getBoundingClientRect();
      await expect(box.height).toBeLessThanOrEqual(310);
      const rows = within(list).getAllByRole("option").map((row) => row.getBoundingClientRect());
      await expect(Math.round(rows[1]!.top - rows[0]!.top)).toBe(38);
      const cut = rows.find((row) => row.top < box.bottom - 1 && row.bottom > box.bottom + 1);
      await expect(cut).toBeDefined();
      // About halfway: the edge is within 6px of the cut row's middle.
      await expect(Math.abs((cut!.top + cut!.bottom) / 2 - box.bottom)).toBeLessThanOrEqual(6);
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(page.queryByRole("listbox", { name })).toBeNull());
    }
  },
};

const phone = {
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: {
    viewport: { options: { phone390: { name: "Phone 390", styles: { width: "390px", height: "844px" }, type: "mobile" as const } } },
  },
};

/** How far down its row the list's visible end cuts (0.5: the middle), and that row's place; `null` at the content's end. */
function phoneCut(name: string) {
  const list = within(document.body).getByRole("listbox", { name });
  const scroller = list.closest<HTMLElement>("[data-dropdown-panel]")!.firstElementChild as HTMLElement;
  if (scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 1) return null;
  const end = scroller.querySelector("p[aria-hidden]")?.getBoundingClientRect().top ?? scroller.getBoundingClientRect().bottom;
  const rows = within(list).getAllByRole("option").map((row) => row.getBoundingClientRect());
  const index = rows.findIndex((row) => row.bottom > end + 1);
  return { row: index, part: (end - rows[index]!.top) / rows[index]!.height };
}

async function expectHalfRow(name: string, row?: number) {
  await waitFor(() => {
    const cut = phoneCut(name);
    expect(cut).not.toBeNull();
    expect(cut!.part, JSON.stringify(cut)).toBeGreaterThan(0.4);
    expect(cut!.part, JSON.stringify(cut)).toBeLessThan(0.6);
    if (row != null) expect(cut!.row).toBe(row);
  });
}

export const PhoneHalfRow: Story = {
  name: "390: six and a half rows show; the arrow keys and a picked row far down also leave half a row",
  ...phone,
  render: () => (
    <div style={{ paddingBottom: 420 }}>
      <FontPicker options={manyFonts.slice(0, 40)} initial="" />
    </div>
  ),
  play: async ({ canvas }) => {
    const name = "Headings font";
    const field = canvas.getByRole("combobox", { name });
    await userEvent.click(field);
    await expectHalfRow(name, 6);
    await userEvent.keyboard("{ArrowDown>12/}");
    await expectHalfRow(name);
    await userEvent.keyboard("{Enter}");
    await userEvent.click(field);
    await expectHalfRow(name);
    await userEvent.keyboard("{Escape}");
  },
};

export const PhoneMoreLine: Story = {
  name: "390: the half row shows above the \"N more\" line",
  ...phone,
  render: () => (
    <div style={{ paddingBottom: 420 }}>
      <FontPicker options={manyFonts} initial="" />
    </div>
  ),
  play: async ({ canvas }) => {
    const name = "Headings font";
    await userEvent.click(canvas.getByRole("combobox", { name }));
    await expectHalfRow(name, 6);
    await userEvent.keyboard("{ArrowDown>12/}");
    await expectHalfRow(name);
    await userEvent.keyboard("{Escape}");
  },
};

/** Stands in for `window.visualViewport`: a phone keyboard or Safari's bar changes its height. */
function fakeViewportHeight() {
  const fake = Object.assign(new EventTarget(), {
    height: window.innerHeight,
    width: window.innerWidth,
    offsetTop: 0,
    offsetLeft: 0,
    scale: 1,
  });
  Object.defineProperty(window, "visualViewport", { configurable: true, get: () => fake });
  return {
    set(height: number) {
      fake.height = height;
      fake.dispatchEvent(new Event("resize"));
    },
    restore() {
      delete (window as { visualViewport?: unknown }).visualViewport;
    },
  };
}

export const PhoneScrolledByHand: Story = {
  name: "390: a list scrolled by hand stays there when the visible screen changes; an arrow key and a new search bring the active row back",
  ...phone,
  render: () => (
    <div style={{ paddingBottom: 420 }}>
      <FontPicker options={manyFonts.slice(0, 40)} initial={manyFonts[30]!.value} />
    </div>
  ),
  play: async ({ canvas }) => {
    const viewport = fakeViewportHeight();
    const full = window.innerHeight;
    try {
      const field = canvas.getByRole("combobox", { name: "Headings font" });
      await userEvent.click(field);
      const list = await waitFor(() => within(document.body).getByRole("listbox", { name: "Headings font" }));
      const scroller = list.closest<HTMLElement>("[data-dropdown-panel]")!.firstElementChild as HTMLElement;
      const frames = async () => {
        for (let i = 0; i < 5; i += 1) await new Promise((resolve) => requestAnimationFrame(resolve));
      };
      const activeInView = () => {
        const row = list.querySelector("[data-active]")!.getBoundingClientRect();
        const box = scroller.getBoundingClientRect();
        expect(row.top).toBeGreaterThanOrEqual(box.top - 1);
        expect(row.bottom).toBeLessThanOrEqual(box.bottom + 1);
      };
      const byHand = async (press: "wheel" | "pointerdown", to: number) => {
        scroller.dispatchEvent(press === "wheel" ? new WheelEvent("wheel", { bubbles: true }) : new PointerEvent("pointerdown", { bubbles: true }));
        // The list knows it moved from its `scroll` event, which the browser sends with the next frame it draws. Nothing on
        // a phone changes the visible screen between the two, so wait for the event itself, however late the frame is.
        const told = new Promise((resolve) => scroller.addEventListener("scroll", resolve, { once: true }));
        scroller.scrollTop = to;
        await told;
      };
      await frames();
      activeInView();
      const tall = scroller.clientHeight;

      // Not touched: the picked row stays in view at every height.
      viewport.set(300);
      await waitFor(() => expect(scroller.clientHeight).toBeLessThan(tall));
      activeInView();
      viewport.set(full);
      await waitFor(() => expect(scroller.clientHeight).toBe(tall));

      for (const press of ["wheel", "pointerdown"] as const) {
        await byHand(press, 200);
        viewport.set(300);
        await waitFor(() => expect(scroller.clientHeight).toBeLessThan(tall));
        await frames();
        expect(scroller.scrollTop, `${press}: a smaller screen`).toBe(200);
        viewport.set(full);
        await waitFor(() => expect(scroller.clientHeight).toBe(tall));
        await frames();
        expect(scroller.scrollTop, `${press}: the full screen again`).toBe(200);

        await userEvent.keyboard("{ArrowDown}");
        await frames();
        activeInView();
        viewport.set(300);
        await waitFor(() => expect(scroller.clientHeight).toBeLessThan(tall));
        activeInView();
        viewport.set(full);
        await waitFor(() => expect(scroller.clientHeight).toBe(tall));
      }

      // Every row matches "f", then "fa": the active row stays the first, so only the search can bring it back.
      await userEvent.clear(field);
      await userEvent.keyboard("f");
      await byHand("wheel", 300);
      await userEvent.keyboard("a");
      await frames();
      expect(list.querySelectorAll("[role=option]").length).toBe(40);
      activeInView();
      await userEvent.keyboard("{Escape}");
    } finally {
      viewport.restore();
    }
  },
};

export const PhoneAllFit: Story = {
  name: "390: when every row fits the list shows them all",
  ...phone,
  render: () => (
    <div style={{ paddingBottom: 420 }}>
      <FontPicker options={fonts.slice(0, 6)} initial="" />
    </div>
  ),
  play: async ({ canvas }) => {
    const name = "Headings font";
    await userEvent.click(canvas.getByRole("combobox", { name }));
    const list = await waitFor(() => within(document.body).getByRole("listbox", { name }));
    await expect(within(list).getAllByRole("option")).toHaveLength(6);
    await expect(phoneCut(name)).toBeNull();
    await userEvent.keyboard("{Escape}");
  },
};

const grouped: ComboboxOption[] = [
  { value: "baking", label: "Baking", end: "Food & drink" },
  { value: "restaurants", label: "Restaurants", end: "Food & drink" },
  { value: "san-francisco", label: "San Francisco", end: "Travel" },
];

/** Every word of every option's name is drawn on one line, and the end text is under the name or clear of it. */
function expectNamesWhole() {
  for (const row of document.querySelectorAll<HTMLElement>("[data-dropdown-panel] [role=option]")) {
    const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
    const name = walker.nextNode() as Text;
    const range = document.createRange();
    for (const match of name.data.matchAll(/\S+/g)) {
      range.setStart(name, match.index);
      range.setEnd(name, match.index + match[0].length);
      expect(range.getClientRects(), `${match[0]} is on one line`).toHaveLength(1);
    }
    range.selectNodeContents(name);
    const label = range.getBoundingClientRect();
    range.selectNodeContents(walker.nextNode()!);
    const end = range.getBoundingClientRect();
    expect(end.top >= label.bottom - 1 || end.left >= label.right, `${name.data}: the end text is clear of the name`).toBe(true);
    expect(end.right).toBeLessThanOrEqual(row.getBoundingClientRect().right);
  }
}

export const LargeTextGroupNames: Story = {
  name: "320 at 200% text: a group name goes under the option's name; at 100% it stays beside it",
  ...phone,
  render: () => (
    <div className="flex flex-col gap-4 pb-96" style={{ width: 224 }}>
      <Combobox label="Tags" options={grouped} value="" onValueChange={() => {}} />
      <Combobox
        label="City"
        descriptionPlacement="end"
        options={grouped.map(({ value, label, end }) => ({ value, label, description: String(end) }))}
        value=""
        onValueChange={() => {}}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    try {
      for (const size of ["200%", "100%"]) {
        root.style.fontSize = size;
        for (const name of ["Tags", "City"]) {
          const box = canvas.getByRole("combobox", { name });
          await userEvent.click(box);
          await waitFor(() => expect(document.querySelectorAll("[data-dropdown-panel] [role=option]")).toHaveLength(3));
          expectNamesWhole();
          if (size === "100%") {
            const row = document.querySelector<HTMLElement>("[data-dropdown-panel] [role=option]")!;
            expect(row.getBoundingClientRect().height).toBeLessThan(48);
          }
          await userEvent.keyboard("{Escape}");
        }
      }
    } finally {
      root.style.fontSize = before;
    }
  },
};

const manyCities: ComboboxOption[] = Array.from({ length: 24 }, (_, index) => ({
  value: `city-${index}`,
  label: `Springfield ${index + 1}`,
  description: "Illinois",
}));

export const LargeTextMoreLine: Story = {
  name: "320 at 200% text: the \"Showing 10 of 24\" line stands after the last row and covers none",
  ...phone,
  render: () => (
    <div className="pb-96" style={{ width: 256 }}>
      <Combobox
        label="City"
        options={manyCities}
        maxResults={10}
        moreText={(shown, total) => `Showing ${shown} of ${total}`}
        value=""
        onValueChange={() => {}}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    const viewport = fakeViewportHeight();
    const line = () => document.querySelector<HTMLElement>("[data-combobox-more]")!;
    const place = () => getComputedStyle(line()).position;
    /** The box people see rows in: the list, less a line drawn over its end. */
    const seen = (row: Element) => {
      const list = [...document.querySelectorAll<HTMLElement>("[data-dropdown-panel], [data-dropdown-panel] *")].find(
        (node) => node.contains(line()) && /auto|scroll/.test(getComputedStyle(node).overflowY),
      )!;
      const box = list.getBoundingClientRect();
      const bottom = place() === "sticky" ? line().getBoundingClientRect().top : box.bottom;
      const rect = row.getBoundingClientRect();
      return rect.top >= box.top - 1 && rect.bottom <= bottom + 1;
    };
    const rows = () => [...document.querySelectorAll("[data-dropdown-panel] [role=option]")];
    try {
      root.style.fontSize = "200%";
      const field = canvas.getByRole("combobox", { name: "City" });
      const roomBelow = (room: number) => viewport.set(Math.ceil(field.parentElement!.getBoundingClientRect().bottom) + room);
      roomBelow(190);
      await userEvent.click(field);
      await waitFor(() => expect(rows()).toHaveLength(10));
      await waitFor(() => expect(place()).toBe("static"));
      expect(seen(rows()[0]!), "a whole city shows").toBe(true);
      expect(line().getBoundingClientRect().top).toBeGreaterThanOrEqual(rows()[9]!.getBoundingClientRect().bottom - 1);

      // The arrow keys bring each row fully into view, down and up, and the line stays where it is.
      for (const key of [...Array<string>(9).fill("{ArrowDown}"), ...Array<string>(9).fill("{ArrowUp}")]) {
        await userEvent.keyboard(key);
        await waitFor(() => expect(seen(document.querySelector("[data-dropdown-panel] [data-active]")!), key).toBe(true));
        expect(place()).toBe("static");
      }

      // One switch as the room grows, and one as it shrinks: never back and forth.
      const places: string[] = [];
      const sizes = [190, 230, 270, 310, 350, 390, 430];
      for (const room of [...sizes, ...sizes.slice().reverse()]) {
        roomBelow(room);
        await new Promise((resolve) => setTimeout(resolve, 60));
        places.push(place());
      }
      expect(places.filter((value, index) => index > 0 && value !== places[index - 1])).toEqual(["sticky", "static"]);
      await userEvent.keyboard("{Escape}");

      // At normal text the same list has room: the line stays over its end.
      root.style.fontSize = "100%";
      roomBelow(430);
      await userEvent.click(field);
      await waitFor(() => expect(place()).toBe("sticky"));
      await userEvent.keyboard("{Escape}");
    } finally {
      root.style.fontSize = before;
      viewport.restore();
    }
  },
};

/** Long enough for two lines or more at the field's width. */
const wrappedCities: ComboboxOption[] = manyCities.map((option, index) =>
  index % 3 === 2 ? { ...option, label: `${option.label} by the old river` } : option,
);

/** Every active row whole between the list's top and the line, down to the last row and back up. */
const activeRowInView = (width: 1280 | 390 | 320): Story => ({
  globals: { viewport: { value: "active", isRotated: false } },
  parameters: { viewport: { options: { active: { name: String(width), styles: { width: `${width}px`, height: "844px" }, type: "mobile" as const } } } },
  render: () => (
    <div className="pb-96" style={{ width: 256 }}>
      <Combobox label="City" options={wrappedCities} maxResults={12} value="city-10" onValueChange={() => {}} />
    </div>
  ),
  play: async ({ canvas }) => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    const active = () => document.querySelector<HTMLElement>("[data-dropdown-panel] [role=option][data-active]")!;
    const line = () => document.querySelector<HTMLElement>("[data-combobox-more]")!;
    const whole = (step: string) => {
      let list: HTMLElement = active();
      while (!/auto|scroll/.test(getComputedStyle(list).overflowY)) list = list.parentElement!;
      const [row, box] = [active().getBoundingClientRect(), list.getBoundingClientRect()];
      const end = getComputedStyle(line()).position === "sticky" ? line().getBoundingClientRect().top : box.bottom;
      expect(row.top, `${step}: top`).toBeGreaterThanOrEqual(box.top - 1);
      expect(row.bottom, `${step}: bottom`).toBeLessThanOrEqual(end + 1);
    };
    try {
      for (const size of ["100%", "200%"]) {
        root.style.fontSize = size;
        const field = canvas.getByRole("combobox", { name: "City" });
        await userEvent.click(field);
        await waitFor(() => expect(active()).not.toBeNull());
        // Opened on the picked row, near the end.
        await waitFor(() => whole(`${size}, opened`));
        await userEvent.keyboard("{Escape}");
        // Every city matches: the first row is active.
        await userEvent.clear(field);
        await userEvent.type(field, "s");
        await waitFor(() => expect(active()).toHaveTextContent("Springfield 1"));
        for (const key of ["ArrowDown", "ArrowUp"]) {
          for (let step = 1; step < 12; step += 1) {
            await userEvent.keyboard(`{${key}}`);
            await waitFor(() => whole(`${size}, ${key} ${step}`));
          }
          expect(active().textContent).toContain(key === "ArrowDown" ? "Springfield 12" : "Springfield 1");
        }
        await userEvent.keyboard("{Escape}");
        // Left without a pick, the field takes its city back.
        await userEvent.click(document.body);
        await waitFor(() => expect(field).toHaveValue("Springfield 11"));
      }
    } finally {
      root.style.fontSize = before;
    }
  },
});

export const ActiveRowDesktop: Story = { name: "1280: the arrow keys keep the active row clear of the \"N more\" line, wrapped rows and 200% text too", ...activeRowInView(1280) };
export const ActiveRowPhone: Story = { name: "390: the arrow keys keep the active row clear of the \"N more\" line, wrapped rows and 200% text too", ...activeRowInView(390) };
export const ActiveRowSmall: Story = { name: "320: the arrow keys keep the active row clear of the \"N more\" line, wrapped rows and 200% text too", ...activeRowInView(320) };
