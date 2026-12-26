import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withStoryCopySource } from "../../../lib/storyCopySource";
import { Plus } from "lucide-react";
import { Avatar } from "../../atoms/Avatar/Avatar";
import { Chip } from "../Chip/Chip";
import { Combobox, filterComboboxOptions, type ComboboxOption } from "./Combobox";

const fontOptions: ComboboxOption[] = [
  ["Inter", "Sans"],
  ["Inter Tight", "Sans"],
  ["IBM Plex Sans", "Sans"],
  ["IBM Plex Mono", "Mono"],
  ["Instrument Serif", "Serif"],
  ["JetBrains Mono", "Mono"],
  ["Libre Baskerville", "Serif"],
  ["Manrope", "Sans"],
  ["Merriweather", "Serif"],
  ["Open Sans", "Sans"],
  ["Playfair Display", "Serif"],
  ["Roboto", "Sans"],
  ["Roboto Mono", "Mono"],
  ["Source Serif 4", "Serif"],
  ["Space Grotesk", "Sans"],
  ["Space Mono", "Mono"],
  ["Work Sans", "Sans"],
].map(([label, category]) => ({
  value: label,
  label,
  end: category,
  keywords: [category.toLowerCase()],
}));

const syllables = ["Ar", "Bel", "Cor", "Dun", "El", "Fen", "Gal", "Hav", "Ir", "Jun", "Kel", "Lum"];
const kinds = ["Sans", "Serif", "Mono", "Display", "Grotesk"];

/** 1,800 made-up family names, about the size of the Google Fonts list. */
const longFontOptions: ComboboxOption[] = Array.from({ length: 1800 }, (_, index) => {
  const label = `${syllables[index % 12]}${syllables[Math.floor(index / 12) % 12].toLowerCase()} ${kinds[Math.floor(index / 144) % 5]} ${Math.floor(index / 720) + 1}`;
  return { value: `${label}-${index}`, label };
});

const meta = {
  title: "Components/Combobox",
  component: Combobox,
  tags: ["autodocs"],
  argTypes: {
    options: { control: false },
    onValueChange: { control: false },
    value: { control: false },
    filter: { control: false },
  },
  args: {
    label: "Headings font",
    options: fontOptions,
    placeholder: "Search fonts",
    emptyText: "No fonts match",
  },
  parameters: {
    wmdsLayout: "centered",
    docs: {
      description: {
        component: `
## Usage

A **searchable select**: the **Input** pill with a search icon over a **Dropdown** listbox that narrows as people type. Use it for lists of 16 or more (Dropdowns C7); under that, use **Select**.

| Pattern | Props |
|---------|--------|
| **Controlled** | \`value\` + \`onValueChange\` (the option's \`value\`) |
| **Rich rows** | \`options[].start\` / \`end\` (**Dropdown.Item** slots); \`keywords\` match without showing |
| **Long lists** | \`maxResults\` (default 50) rows render; the rest are a keystroke away |
| **Free text** | \`allowCustom\` keeps typed text that matches no option |
| **Pick only on purpose** | \`pickExactMatchOnBlur={false}\` — leaving never picks; only Enter or a click does |
| **Forms** | \`name\` (hidden input), \`required\`, \`status\` + \`message\` as on **Input** |
| **Server search** | \`filter={false}\` + \`onInputChange\` (the app fetches) + \`loading\`; \`emptyQueryText\` / \`minQueryLength\` before a search; \`valueLabel\` for a saved pick |
| **Two-line rows** | \`options[].description\` — a muted second line ("Texas, United States"), or at the row's end with \`descriptionPlacement="end"\` |
| **List lines** | \`loadingText\` (after 300ms), \`errorText\` (search failed), \`emptyText\` + \`emptyDescription\` (no match), \`emptyQueryText\` (before typing); \`totalResults\` + \`moreText\` / \`resultsText\` for "Showing 5 of 41" |
| **Disabled** | \`disabled\` + \`disabledReason\` ("Choose a country first": the placeholder and the description) |
| **Unavailable** | \`unavailableReason\` ("Remove a tag to add another"): the field's text and description; still focusable (\`aria-disabled\`, read-only), opens no list |
| **Clear** | \`clearable\` — a clear control at the end of the field while it has text |
| **Pinned row** | \`options[].pinned\` — one row stays first whatever is typed (a fallback such as "First letter"); not counted in the results or "N more"; typing makes the first match under it active, no match makes it active |

## Anatomy

The field is the **Input** pill (search glyph, optional spinner while \`loading\`, optional clear **IconButton** \`inset\`). The list is the **Dropdown** panel with **Dropdown.Item** rows (44px on a touch screen), or one muted line instead of rows: \`loadingText\` while results are on the way, \`emptyQueryText\` before enough is typed, \`emptyText\` when nothing matches.

## Best practices

- A long fixed list (about 250 countries) can stay on **Select**, which has type-ahead; reach for **Combobox** when people would rather type than scroll, and always for results from a server.
- Server search: set \`loading\` the moment the text changes, before any debounce, so "No matches" never flashes between keystrokes.
- Keep \`label\` short and the picked text in the field (\`label\` of the option); put what tells two alike apart (the state of a city) in \`description\`.
- Leaving the field with text that wasn't picked puts the last pick back (unless \`allowCustom\`); by default, leaving with a typed label that names exactly one option picks it.
- With server results, pass \`pickExactMatchOnBlur={false}\`: whether exactly one row matches depends on which rows the search returned, so a pick on leaving is a guess the person never saw. Leaving then always puts the last pick back (or empties the field when there was none); only Enter or a click picks.

## Keyboard

↓ / ↑ open the list and move; Enter picks the active row; Escape closes, a second Escape clears; Tab leaves. Focus stays in the field the whole time, and a polite live region says how many results there are. Home and End move the caret in the text (the field is editable). With server results (\`filter={false}\`) a keystroke leaves no row active — the rows on screen belong to the text before — until the new results arrive (the first row is active again) or ↓ / ↑ choose one; ↓ / ↑ during a search choose a row on purpose, and it stays chosen if the new results still hold it. Enter with no active row picks nothing. While \`loading\`, the list carries \`aria-busy\` and Enter picks nothing, even a row chosen with ↓ / ↑: the typed text stays, so typing can go on. The row Enter picks is always the filled row. The list opens below the field, or above it when it doesn't fit below and there is more room above. The clear control is for pointers and stays out of the tab order: Escape twice clears from the keyboard. On a touch screen its tap area is 44 × 44px around the small circle; it stops where the text ends, so a tap on the text never clears it (at \`size="sm"\` it passes the 32px field by 6px above and below and 8px at its end).
        `,
      },
    },
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value ?? "Inter");
    return (
      <div className="w-80">
        <Combobox {...args} value={value} onValueChange={setValue} />
      </div>
    );
  },
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LongList: Story = {
  name: "Long list (1,800 options)",
  args: { options: longFontOptions, label: "Body font", value: "" },
};

export const Validation: Story = {
  args: {
    label: "Industry",
    placeholder: "Search industries",
    value: "",
    required: true,
    status: "error",
    message: "Pick an industry",
    options: ["Food and drink", "Finance", "Health", "Hospitality", "Legal", "Real estate", "Retail", "Software"].map(
      (label) => ({ value: label, label }),
    ),
  },
};


const cityRows: ComboboxOption[] = [
  { value: "4671654", label: "Austin", description: "Texas, United States" },
  { value: "5024719", label: "Austin", description: "Minnesota, United States" },
  { value: "4250542", label: "Springfield", description: "Illinois, United States" },
  { value: "4409896", label: "Springfield", description: "Missouri, United States" },
  { value: "2643743", label: "London", description: "England, United Kingdom" },
  { value: "6058560", label: "London", description: "Ontario, Canada" },
];

export const TwoLineRows: Story = {
  name: "Rows with a description",
  args: {
    label: "City",
    placeholder: "Search cities",
    emptyText: "No cities match",
    clearable: true,
    options: cityRows,
  },
  render: function TwoLineRowsRender(args) {
    const [below, setBelow] = useState("");
    const [end, setEnd] = useState("4250542");
    return (
      <div className="grid w-80 max-w-full gap-6">
        <Combobox {...args} value={below} onValueChange={setBelow} />
        <Combobox {...args} label="City (description at the end)" descriptionPlacement="end" value={end} onValueChange={setEnd} />
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "`description` tells two alike apart. Below the label by default; `descriptionPlacement=\"end\"` puts it at the row's end, muted, and keeps it on the picked row beside the check. Screen readers hear \"Springfield, Illinois, United States\".",
      },
    },
  },
};

export const States: Story = {
  name: "Reference — list states",
  render: function StatesRender() {
    return (
      <div className="grid w-80 max-w-full gap-6">
        <Combobox label="Before typing" options={[]} filter={false} emptyQueryText="Type a city name" placeholder="Search cities" />
        <Combobox label="Searching" options={[]} filter={false} loading placeholder="Search cities" />
        <Combobox
          label="Search failed"
          options={[]}
          filter={false}
          minQueryLength={0}
          errorText="Couldn’t search cities. Try again."
          placeholder="Search cities"
        />
        <Combobox
          label="No match"
          options={[]}
          filter={false}
          minQueryLength={0}
          emptyText="No city in Texas matches"
          emptyDescription="Check the spelling, or pick the nearest larger city."
          placeholder="Search cities"
        />
        <Combobox label="Clearable" options={fontOptions} defaultValue="Inter" clearable />
        <Combobox label="City" options={[]} disabled disabledReason="Choose a country first" placeholder="Search cities" />
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "Click a field to open its list: the prompt before typing, \"Searching…\" once a search has taken 300ms, a failed search, and no match with a second line. A clear control shows while the field has text, never on a disabled field; a disabled field says why in its placeholder and its description.",
      },
    },
  },
};

type City = { id: string; name: string; region: string };

/** A stand-in for the app's server: some GeoNames cities, answered after a short wait. */
const cityFixture: City[] = [
  ["4671654", "Austin", "Texas"],
  ["5024719", "Austin", "Minnesota"],
  ["4180439", "Atlanta", "Georgia"],
  ["4347778", "Baltimore", "Maryland"],
  ["4930956", "Boston", "Massachusetts"],
  ["4887398", "Chicago", "Illinois"],
  ["4684888", "Dallas", "Texas"],
  ["5419384", "Denver", "Colorado"],
  ["4699066", "Houston", "Texas"],
  ["5368361", "Los Angeles", "California"],
  ["4164138", "Miami", "Florida"],
  ["5128581", "New York City", "New York"],
  ["5746545", "Portland", "Oregon"],
  ["4975802", "Portland", "Maine"],
  ["4726206", "San Antonio", "Texas"],
  ["5391959", "San Francisco", "California"],
  ["5392171", "San Jose", "California"],
  ["5391811", "San Diego", "California"],
  ["5392900", "Santa Ana", "California"],
  ["5393052", "Santa Clara", "California"],
  ["5393015", "Santa Barbara", "California"],
  ["5809844", "Seattle", "Washington"],
  ["4250542", "Springfield", "Illinois"],
  ["4409896", "Springfield", "Missouri"],
  ["4951788", "Springfield", "Massachusetts"],
].map(([id, name, region]) => ({ id, name, region }));

async function searchCitiesFixture(query: string, signal: AbortSignal, wait = 500): Promise<CitySearchResult> {
  await new Promise((resolve) => window.setTimeout(resolve, wait));
  if (signal.aborted) throw new DOMException("Aborted", "AbortError");
  const needle = query.toLowerCase();
  const found = cityFixture.filter((city) => city.name.toLowerCase().startsWith(needle));
  return {
    total: found.length,
    options: found.slice(0, 5).map((city) => ({ value: city.id, label: city.name, description: city.region })),
  };
}

type CitySearchResult = {
  /** The first page of cities, each `{ value: id, label: name, description: state }`. */
  options: ComboboxOption[];
  /** How many cities match in all. */
  total: number;
};

interface CityFieldProps {
  /** The app's server search: cities whose name starts with the text. Reject when it fails. */
  searchCities: (query: string, signal: AbortSignal) => Promise<CitySearchResult>;
  /** The chosen city's id. */
  value: string;
  /** The saved city's name, shown before any search has run. */
  valueLabel?: string;
  onValueChange: (value: string) => void;
}

function CityField({ searchCities, value, valueLabel, onValueChange }: CityFieldProps) {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<CitySearchResult>({ options: [], total: 0 });
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const pending = useRef<{ timer?: number; controller?: AbortController }>({});

  useEffect(() => {
    const current = pending.current;
    return () => {
      window.clearTimeout(current.timer);
      current.controller?.abort();
    };
  }, []);

  function handleInputChange(text: string) {
    const current = pending.current;
    window.clearTimeout(current.timer);
    current.controller?.abort();
    setFailed(false);
    const trimmed = text.trim();
    setQuery(trimmed);
    if (trimmed.length < 2) {
      setResult({ options: [], total: 0 });
      setLoading(false);
      return;
    }
    // Loading from the first keystroke, so the list never says "No city matches" while a search waits.
    setLoading(true);
    const controller = new AbortController();
    current.controller = controller;
    current.timer = window.setTimeout(() => {
      searchCities(trimmed, controller.signal).then(
        (next) => {
          if (controller.signal.aborted) return;
          setResult(next);
          setLoading(false);
        },
        () => {
          if (controller.signal.aborted) return;
          setResult({ options: [], total: 0 });
          setLoading(false);
          setFailed(true);
        },
      );
    }, 200);
  }

  return (
    <Combobox
      label="City"
      size="lg"
      placeholder="Search cities"
      name="city"
      options={result.options}
      totalResults={result.total}
      filter={false}
      minQueryLength={2}
      descriptionPlacement="end"
      loading={loading}
      errorText={failed ? "Couldn’t search cities. Try again." : undefined}
      emptyText={`No city matches “${query}”`}
      emptyDescription="Check the spelling, or pick the nearest larger city."
      resultsText={(shown, total) => (shown < total ? `${shown} cities, ${total} in all` : `${total} ${total === 1 ? "city" : "cities"}`)}
      moreText={(shown, total) => `Showing ${shown} of ${total}. Keep typing to narrow it down.`}
      clearable
      clearLabel="Clear city"
      pickExactMatchOnBlur={false}
      value={value}
      valueLabel={valueLabel}
      onValueChange={onValueChange}
      onInputChange={handleInputChange}
    />
  );
}

export const ServerSearch: Story = {
  name: "Pattern — city search",
  render: function ServerSearchRender() {
    const [city, setCity] = useState("");
    return (
      <div className="w-[22rem] max-w-full">
        <CityField searchCities={searchCitiesFixture} value={city} onValueChange={setCity} />
      </div>
    );
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Results come from the app's server. `filter={false}` shows the options as given; `onInputChange` starts a search after 2 letters, 200ms after the last keystroke, cancelling the one before. `loading` is set from the first keystroke: the results already shown stay, and \"Searching…\" shows only once a search takes 300ms, so neither \"No city matches\" nor an empty list flashes between keystrokes. A failed search says so in the list and keeps the text. The server sends the first 5 with the total (`totalResults`). Each row has the state at its end, so two Springfields can be told apart. Pass `valueLabel` with a saved city so the field shows its name before any search. `pickExactMatchOnBlur={false}`: leaving the field never picks a city the person didn't choose; Enter or a click does. The server here is a stand-in: try \"spr\", \"san\" or \"aus\".",
        },
      },
    },
    `
"use client";

import { useEffect, useRef, useState } from "react";
import { Combobox, type ComboboxOption } from "@thewhatmatters/wmds";

export type CitySearchResult = {
  /** The first page of cities, each \`{ value: id, label: name, description: state }\`. */
  options: ComboboxOption[];
  /** How many cities match in all. */
  total: number;
};

export interface CityFieldProps {
  /** The app's server search: cities whose name starts with the text. Reject when it fails. */
  searchCities: (query: string, signal: AbortSignal) => Promise<CitySearchResult>;
  /** The chosen city's id. */
  value: string;
  /** The saved city's name, shown before any search has run. */
  valueLabel?: string;
  onValueChange: (value: string) => void;
}

export function CityField({ searchCities, value, valueLabel, onValueChange }: CityFieldProps) {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<CitySearchResult>({ options: [], total: 0 });
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const pending = useRef<{ timer?: number; controller?: AbortController }>({});

  useEffect(() => {
    const current = pending.current;
    return () => {
      window.clearTimeout(current.timer);
      current.controller?.abort();
    };
  }, []);

  function handleInputChange(text: string) {
    const current = pending.current;
    window.clearTimeout(current.timer);
    current.controller?.abort();
    setFailed(false);
    const trimmed = text.trim();
    setQuery(trimmed);
    if (trimmed.length < 2) {
      setResult({ options: [], total: 0 });
      setLoading(false);
      return;
    }
    // Loading from the first keystroke, so the list never says "No city matches" while a search waits.
    setLoading(true);
    const controller = new AbortController();
    current.controller = controller;
    current.timer = window.setTimeout(() => {
      searchCities(trimmed, controller.signal).then(
        (next) => {
          if (controller.signal.aborted) return;
          setResult(next);
          setLoading(false);
        },
        () => {
          if (controller.signal.aborted) return;
          setResult({ options: [], total: 0 });
          setLoading(false);
          setFailed(true);
        },
      );
    }, 200);
  }

  return (
    <Combobox
      label="City"
      size="lg"
      placeholder="Search cities"
      name="city"
      options={result.options}
      totalResults={result.total}
      filter={false}
      minQueryLength={2}
      descriptionPlacement="end"
      loading={loading}
      errorText={failed ? "Couldn’t search cities. Try again." : undefined}
      emptyText={\`No city matches “\${query}”\`}
      emptyDescription="Check the spelling, or pick the nearest larger city."
      resultsText={(shown, total) => (shown < total ? \`\${shown} cities, \${total} in all\` : \`\${total} \${total === 1 ? "city" : "cities"}\`)}
      moreText={(shown, total) => \`Showing \${shown} of \${total}. Keep typing to narrow it down.\`}
      clearable
      clearLabel="Clear city"
      pickExactMatchOnBlur={false}
      value={value}
      valueLabel={valueLabel}
      onValueChange={onValueChange}
      onInputChange={handleInputChange}
    />
  );
}
`,
  ),
};

export const SlowSearch: Story = {
  name: "Slow search",
  render: function SlowSearchRender() {
    const [city, setCity] = useState("");
    return (
      <div className="w-[22rem] max-w-full">
        <CityField
          searchCities={(query, signal) => searchCitiesFixture(query, signal, 2500)}
          value={city}
          onValueChange={setCity}
        />
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "The city search pattern with a server that takes 2.5s. Type \"spr\", wait, press ↓, then type \"i\": the rows stay while the next search runs (the list is `aria-busy`), no row is active, and Enter picks nothing until the results arrive (press it while the search runs: the text stays).",
      },
    },
  },
};

export const OpensUpward: Story = {
  name: "Reference — near the bottom",
  render: function OpensUpwardRender() {
    const [city, setCity] = useState("");
    return (
      <div className="flex h-[calc(100dvh-4rem)] w-[22rem] max-w-full flex-col justify-end">
        <CityField searchCities={searchCitiesFixture} value={city} onValueChange={setCity} />
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "A field at the bottom of the screen (the last field of a dialog): when the list doesn't fit below and there is more room above, it opens above the field, held against it. Type \"san\".",
      },
    },
  },
};

export const PickOnlyOnPurpose: Story = {
  name: "Pick only on Enter or a click",
  render: function PickOnlyOnPurposeRender() {
    const [byDefault, setByDefault] = useState("");
    const [onPurpose, setOnPurpose] = useState("");
    return (
      <div className="grid w-80 max-w-full gap-6">
        <Combobox label="Default: leaving picks an exact label" options={fontOptions} value={byDefault} onValueChange={setByDefault} />
        <Combobox
          label="pickExactMatchOnBlur={false}"
          options={fontOptions}
          value={onPurpose}
          onValueChange={setOnPurpose}
          pickExactMatchOnBlur={false}
        />
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "Type \"Roboto\" in each field and press Tab. The first picks Roboto because the typed text is exactly one option's label; the second leaves nothing picked (the last pick comes back). Enter or a click picks in both.",
      },
    },
  },
};

type LogoChoice = { value: string; name: string; src?: string };

interface LogoFieldProps {
  /** The brand's name: the pinned "First letter" row shows its initials. */
  brandName: string;
  /** The logos to choose from. */
  logos: LogoChoice[];
  /** `"first-letter"` or a logo's \`value\`. */
  value: string;
  onValueChange: (value: string) => void;
}

/** Pick a logo, or keep the brand's first letter — the pinned row that never filters out. */
function LogoField({ brandName, logos, value, onValueChange }: LogoFieldProps) {
  const [typed, setTyped] = useState("");
  const query = typed.trim();
  const noMatch = query !== "" && filterComboboxOptions(logos.map((logo) => ({ label: logo.name })), query).length === 0;
  const options: ComboboxOption[] = [
    {
      value: "first-letter",
      label: "First letter",
      pinned: true,
      description: noMatch ? `No logo matches “${query}”` : undefined,
      start: <Avatar name={brandName || "Brand"} size="sm" />,
    },
    ...logos.map((logo) => ({
      value: logo.value,
      label: logo.name,
      start: <Avatar name={logo.name} src={logo.src} size="sm" />,
    })),
  ];
  return (
    <Combobox
      label="Logo"
      options={options}
      value={value}
      onValueChange={onValueChange}
      onInputChange={setTyped}
      emptyText="No logo matches"
    />
  );
}

const logoFixtures: LogoChoice[] = ["Sephora", "Chase", "Nike", "Glossier", "Patagonia", "Spotify", "Sweetgreen", "Allbirds"].map(
  (name) => ({ value: name.toLowerCase(), name }),
);

const logoFieldSource = `
"use client";

import { useState } from "react";
import { Avatar, Combobox, filterComboboxOptions, type ComboboxOption } from "@thewhatmatters/wmds";

export type LogoChoice = { value: string; name: string; src?: string };

export interface LogoFieldProps {
  /** The brand's name: the pinned "First letter" row shows its initials. */
  brandName: string;
  /** The logos to choose from. */
  logos: LogoChoice[];
  /** \`"first-letter"\` or a logo's \`value\`. */
  value: string;
  onValueChange: (value: string) => void;
}

/** Pick a logo, or keep the brand's first letter — the pinned row that never filters out. */
export function LogoField({ brandName, logos, value, onValueChange }: LogoFieldProps) {
  const [typed, setTyped] = useState("");
  const query = typed.trim();
  const noMatch = query !== "" && filterComboboxOptions(logos.map((logo) => ({ label: logo.name })), query).length === 0;
  const options: ComboboxOption[] = [
    {
      value: "first-letter",
      label: "First letter",
      pinned: true,
      description: noMatch ? \`No logo matches “\${query}”\` : undefined,
      start: <Avatar name={brandName || "Brand"} size="sm" />,
    },
    ...logos.map((logo) => ({
      value: logo.value,
      label: logo.name,
      start: <Avatar name={logo.name} src={logo.src} size="sm" />,
    })),
  ];
  return (
    <Combobox
      label="Logo"
      options={options}
      value={value}
      onValueChange={onValueChange}
      onInputChange={setTyped}
      emptyText="No logo matches"
    />
  );
}
`;

export const PinnedOption: Story = {
  name: "Pattern — pinned option",
  render: function PinnedOptionRender() {
    const [logo, setLogo] = useState("first-letter");
    return (
      <div className="w-80 max-w-full">
        <LogoField brandName="Luna Bakery" logos={logoFixtures} value={logo} onValueChange={setLogo} />
      </div>
    );
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "One option with `pinned` stays first whatever is typed: here \"First letter\", the fallback when no logo fits. It isn't one of the results: the count read out and the \"N more\" line leave it out. Type \"se\": Sephora is the active row, so Enter picks it. Type \"zzz\": only the pinned row is left, it is active, and its description says why (the live region says `emptyText`). With the field empty the picked row is active, as in any list.",
        },
      },
    },
    logoFieldSource,
  ),
};

const tagOptions: ComboboxOption[] = ["Food", "Travel", "Coffee", "Design", "Fitness", "Music"].map((label) => ({
  value: label,
  label,
}));

export const UnavailableAtLimit: Story = {
  name: "Reference — unavailable at a limit",
  parameters: {
    docs: {
      description: {
        story:
          "`unavailableReason`: three tags is the limit, so with three picked the field says why it can't take another (\"Remove a tag to add another\") as its text, on the muted fill. It stays in the tab order (`aria-disabled`, read-only, the reason as its description), opens no list on a click or an arrow key, and takes no typing. Remove a tag and it is a search field again. `disabled` is unchanged: out of the tab order, with `disabledReason`.",
      },
    },
  },
  render: function UnavailableAtLimitRender() {
    const [tags, setTags] = useState(["Food", "Travel", "Coffee"]);
    const full = tags.length >= 3;
    return (
      <div className="flex w-full max-w-sm flex-col gap-3">
        <ul className="flex flex-wrap gap-2" aria-label="Tags">
          {tags.map((tag) => (
            <li key={tag}>
              <button type="button" className="underline" onClick={() => setTags(tags.filter((item) => item !== tag))}>
                Remove {tag}
              </button>
            </li>
          ))}
        </ul>
        <Combobox
          label="Add a tag"
          placeholder="Search tags"
          options={tagOptions.filter((option) => !tags.includes(option.value))}
          value=""
          onValueChange={(next) => {
            if (next !== "") setTags([...tags, next]);
          }}
          unavailableReason={full ? "Remove a tag to add another" : undefined}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Add a tag" });
    await expect(field).toHaveAttribute("aria-disabled", "true");
    await expect(field).toHaveAttribute("readonly");
    await expect(field).toHaveAttribute("placeholder", "Remove a tag to add another");
    await expect(field).toHaveAccessibleDescription(expect.stringContaining("Remove a tag to add another"));
    await userEvent.click(field);
    await expect(field).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}de");
    await expect(field).toHaveValue("");
    await expect(field).toHaveAttribute("aria-expanded", "false");
    await expect(within(document.body).queryByRole("listbox")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Remove Coffee" }));
    await waitFor(() => expect(field).not.toHaveAttribute("aria-disabled"));
    await expect(field).not.toHaveAttribute("readonly");
    await userEvent.click(field);
    await userEvent.keyboard("Des");
    await waitFor(() => expect(within(document.body).getByRole("listbox")).toBeVisible());
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(field).toHaveAttribute("placeholder", "Remove a tag to add another"));
    await expect(field).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard("{Escape}");
  },
};

type TagChoice = { value: string; label: string; group: string };

interface TagPickerProps {
  /** Every tag there is, with its group ("Food & drink"). */
  tags: TagChoice[];
  /** The tags picked, in order. */
  value: string[];
  onValueChange: (value: string[]) => void;
  /** Someone asked for a tag that isn't there. */
  onSuggest: (word: string) => void;
  /** The most tags a kit takes. */
  max?: number;
}

/** Tags picked one after another: the list stays open, added tags stay in it, and a word with no tag can be suggested. */
function TagPicker({ tags, value, onValueChange, onSuggest, max = 5 }: TagPickerProps) {
  const [typed, setTyped] = useState("");
  const query = typed.trim();
  const matches = filterComboboxOptions(tags, query);
  const options: ComboboxOption[] = matches.map((tag) => {
    const added = value.includes(tag.value);
    return { value: tag.value, label: tag.label, end: added ? "Added" : tag.group, unavailable: added };
  });
  if (query !== "" && matches.length === 0) {
    options.push({ value: `suggest:${query}`, label: `Suggest “${query}”`, action: true, start: <Plus aria-hidden /> });
  }
  const full = value.length >= max;
  return (
    <div className="flex w-full flex-col gap-3">
      <Combobox
        label="Tags"
        labelEnd={`${value.length} of ${max}`}
        description={`Pick up to ${max} that say what you make.`}
        placeholder="Search tags"
        options={options}
        filter={false}
        inputValue={typed}
        onInputChange={setTyped}
        value=""
        onValueChange={(next) => {
          if (next.startsWith("suggest:")) onSuggest(next.slice("suggest:".length));
          else if (next !== "") onValueChange([...value, next]);
          setTyped("");
        }}
        emptyText={`No tag matches “${query}”`}
        emptyDescription="Try a broader word, or suggest it as a new tag."
        closeOnSelect={false}
        listHeight="lg"
        listAppearance="floating"
        unavailableReason={full ? "Remove a tag to add another" : undefined}
      />
      {value.length > 0 ? (
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Your tags">
          {value.map((tag) => (
            <li key={tag}>
              <Chip size="xs" onRemove={() => onValueChange(value.filter((item) => item !== tag))}>
                {tags.find((item) => item.value === tag)?.label ?? tag}
              </Chip>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

const tagFixtures: TagChoice[] = [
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
  ["Yoga", "Health"],
].map(([label, group]) => ({ value: label.toLowerCase(), label, group }));

const tagPickerSource = `
"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Chip, Combobox, filterComboboxOptions, type ComboboxOption } from "@thewhatmatters/wmds";

export type TagChoice = { value: string; label: string; group: string };

export interface TagPickerProps {
  /** Every tag there is, with its group ("Food & drink"). */
  tags: TagChoice[];
  /** The tags picked, in order. */
  value: string[];
  onValueChange: (value: string[]) => void;
  /** Someone asked for a tag that isn't there. */
  onSuggest: (word: string) => void;
  /** The most tags a kit takes. */
  max?: number;
}

/** Tags picked one after another: the list stays open, added tags stay in it, and a word with no tag can be suggested. */
export function TagPicker({ tags, value, onValueChange, onSuggest, max = 5 }: TagPickerProps) {
  const [typed, setTyped] = useState("");
  const query = typed.trim();
  const matches = filterComboboxOptions(tags, query);
  const options: ComboboxOption[] = matches.map((tag) => {
    const added = value.includes(tag.value);
    return { value: tag.value, label: tag.label, end: added ? "Added" : tag.group, unavailable: added };
  });
  if (query !== "" && matches.length === 0) {
    options.push({ value: \`suggest:\${query}\`, label: \`Suggest “\${query}”\`, action: true, start: <Plus aria-hidden /> });
  }
  const full = value.length >= max;
  return (
    <div className="flex w-full flex-col gap-3">
      <Combobox
        label="Tags"
        labelEnd={\`\${value.length} of \${max}\`}
        description={\`Pick up to \${max} that say what you make.\`}
        placeholder="Search tags"
        options={options}
        filter={false}
        inputValue={typed}
        onInputChange={setTyped}
        value=""
        onValueChange={(next) => {
          if (next.startsWith("suggest:")) onSuggest(next.slice("suggest:".length));
          else if (next !== "") onValueChange([...value, next]);
          setTyped("");
        }}
        emptyText={\`No tag matches “\${query}”\`}
        emptyDescription="Try a broader word, or suggest it as a new tag."
        closeOnSelect={false}
        listHeight="lg"
        listAppearance="floating"
        unavailableReason={full ? "Remove a tag to add another" : undefined}
      />
      {value.length > 0 ? (
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Your tags">
          {value.map((tag) => (
            <li key={tag}>
              <Chip size="xs" onRemove={() => onValueChange(value.filter((item) => item !== tag))}>
                {tags.find((item) => item.value === tag)?.label ?? tag}
              </Chip>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
`;

export const TagPickerPattern: Story = {
  name: "Pattern — tag picker",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Several picks in a row: `closeOnSelect={false}` keeps the list open with the focus in the field, and the app clears the text. A tag already added stays in the list as an `unavailable` row — the muted ink, reached by ↓ / ↑, read as \"Food, Added\" (the row's `end` is part of its name), never picked and never the row a new search highlights. With no match, `emptyText` and `emptyDescription` sit above an `action` row (\"Suggest …\") at full strength, and that row is the highlighted one. `labelEnd` puts the count on the label's line and in the field's description. `listHeight=\"lg\"` lets the list run to about 310px and end halfway through a row; `listAppearance=\"floating\"` sets it 8px under the field on the **Popover** edge.",
        },
      },
    },
    tagPickerSource,
  ),
  render: function TagPickerRender() {
    const [tags, setTags] = useState(["food", "recipes", "restaurants"]);
    const [suggested, setSuggested] = useState<string | null>(null);
    return (
      <div className="flex w-full max-w-sm flex-col gap-3">
        <TagPicker tags={tagFixtures} value={tags} onValueChange={setTags} onSuggest={setSuggested} />
        <p role="status" className="m-0 text-muted">
          {suggested != null ? `Suggested “${suggested}”` : ""}
        </p>
      </div>
    );
  },
};
