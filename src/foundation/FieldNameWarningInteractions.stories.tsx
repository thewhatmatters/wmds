import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { expect, spyOn, waitFor } from "storybook/test";
import { Input } from "../components/atoms/Input/Input";
import { TextArea } from "../components/atoms/TextArea/TextArea";
import { Field } from "../components/molecules/Field/Field";
import { Search } from "../components/molecules/Search/Search";
import { Select } from "../components/molecules/Select/Select";

/**
 * The console's word about a field without a name: only for a field that has none. A label of the app's own (`htmlFor`,
 * or around the field) and **Field**'s name it as well as `label` does. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Field name warning",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const options = [
  { value: "food", label: "Food" },
  { value: "travel", label: "Travel" },
];

const fields: Record<string, (id: string) => ReactNode> = {
  Input: (id) => <Input id={id} />,
  TextArea: (id) => <TextArea id={id} />,
  Search: (id) => <Search id={id} actionLabel="Search" />,
  Select: (id) => <Select id={id} options={options} />,
  "Select native": (id) => <Select id={id} options={options} native />,
};

/** The warnings about names, collected from before the first render. */
let warned: string[] = [];
function collectWarnings() {
  warned = [];
  const spy = spyOn(console, "warn").mockImplementation((...args: unknown[]) => {
    if (String(args[0]).includes("Provide `label`")) warned.push(String(args[0]));
  });
  return () => spy.mockRestore();
}

const all = (wrap: (name: string, field: (id: string) => ReactNode) => ReactNode) => (
  <div className="flex max-w-md flex-col gap-6">
    {Object.entries(fields).map(([name, field]) => (
      <div key={name}>{wrap(name, field)}</div>
    ))}
  </div>
);
const idOf = (name: string) => `name-${name.toLowerCase().replace(" ", "-")}`;

const nameless = "[WMDS TextArea] Provide `label`, `aria-label`, or `aria-labelledby`.";

/**
 * The check runs in an effect, after the story is drawn. A field without a name, last on the page, warns after the
 * others would have: once its warning is there, theirs would be too.
 */
const withNameless = (children: ReactNode) => (
  <div className="flex max-w-md flex-col gap-6">
    {children}
    <TextArea id="nameless" />
  </div>
);
async function expectNoOtherWarning() {
  await waitFor(() => expect(warned).toContain(nameless));
  await expect(warned).toEqual([nameless]);
}

/** The rest of the page is still checked for names. */
const namelessParameters = { a11y: { context: { exclude: ["#nameless"] } } };

const checkNamed: Story["play"] = async ({ canvas }) => {
  for (const name of Object.keys(fields)) await expect(canvas.getByLabelText(`${name} email`)).toBeVisible();
  await expectNoOtherWarning();
};

export const LabelFor: Story = {
  name: "Field name — a label with htmlFor: no warning",
  beforeEach: collectWarnings,
  parameters: namelessParameters,
  render: () =>
    withNameless(
      all((name, field) => (
        <>
          <label htmlFor={idOf(name)}>{name} email</label>
          {field(idOf(name))}
        </>
      )),
    ),
  play: checkNamed,
};

export const LabelAround: Story = {
  name: "Field name — a label around the field: no warning",
  beforeEach: collectWarnings,
  parameters: namelessParameters,
  render: () =>
    withNameless(
      all((name, field) => (
        <label>
          <span>{name} email</span>
          {field(idOf(name))}
        </label>
      )),
    ),
  play: async ({ canvasElement }) => {
    const labelled = [...canvasElement.querySelectorAll<HTMLInputElement>("[id^=name-]")];
    await expect(labelled.map((field) => field.labels?.length)).toEqual(Object.keys(fields).map(() => 1));
    await expectNoOtherWarning();
  },
};

export const InField: Story = {
  name: "Field name — the label of a Field: no warning",
  beforeEach: collectWarnings,
  parameters: namelessParameters,
  render: () => withNameless(all((name, field) => <Field label={`${name} email`}>{field(idOf(name))}</Field>)),
  play: checkNamed,
};

/** A picture of 1px. */
const picture = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

export const LabelReadOut: Story = {
  name: "Field name — a label with a picture that has alt text, or with an aria-label: no warning",
  beforeEach: collectWarnings,
  parameters: namelessParameters,
  render: () =>
    withNameless(
      <>
        <label htmlFor="name-picture">
          <img src={picture} alt="Email" />
        </label>
        <TextArea id="name-picture" />
        <label htmlFor="name-aria">
          <span role="img" aria-label="Phone" />
        </label>
        <TextArea id="name-aria" />
      </>,
    ),
  play: async ({ canvas }) => {
    for (const name of ["Email", "Phone"]) await expect(canvas.getByRole("textbox", { name })).toBeVisible();
    await expectNoOtherWarning();
  },
};

export const NoName: Story = {
  name: "Field name — no name, or an empty label: a warning for each",
  beforeEach: collectWarnings,
  // The fields have no name on purpose.
  parameters: { a11y: { config: { rules: ["label", "button-name", "select-name", "aria-input-field-name"].map((id) => ({ id, enabled: false })) } } },
  render: () => (
    <>
      {all((name, field) => field(idOf(name)))}
      <label htmlFor="name-empty"></label>
      <Input id="name-empty" />
      <label>
        <Select id="name-around" options={options} />
      </label>
      <label htmlFor="name-decoration">
        <img src={picture} alt="" />
      </label>
      <TextArea id="name-decoration" />
      <label htmlFor="name-empty-aria">
        <span aria-label="" />
      </label>
      <TextArea id="name-empty-aria" />
    </>
  ),
  play: async () => {
    const count = (name: string) => warned.filter((text) => text.startsWith(`[WMDS ${name}]`)).length;
    // One each: three of Select (one in a label without words), three of TextArea (a picture with an empty alt text and
    // an empty aria-label are no name), and two of Input for its own and the empty label (Search's own field says it too).
    await waitFor(() => expect([count("Select"), count("TextArea"), count("Search")]).toEqual([3, 3, 1]));
    await expect(count("Input")).toBeGreaterThanOrEqual(2);
  },
};
