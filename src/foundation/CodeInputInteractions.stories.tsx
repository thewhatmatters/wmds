import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { CodeInput, type CodeInputProps } from "../components/molecules/CodeInput/CodeInput";
import { Field } from "../components/molecules/Field/Field";

const meta = {
  title: "Internal/Interactions/CodeInput",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "centered",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function ControlledFixture(props: Omit<CodeInputProps, "value" | "onChange"> & { onValue?: (value: string) => void }) {
  const { onValue, ...rest } = props;
  const [value, setValue] = useState("");
  return (
    <div className="w-[min(28rem,90vw)]">
      <Field label="Sign-in code">
        <CodeInput
          groups={[3, 3]}
          {...rest}
          value={value}
          onChange={(next) => {
            setValue(next);
            onValue?.(next);
          }}
        />
      </Field>
      <output data-testid="value">{value}</output>
    </div>
  );
}

function cellsText(root: HTMLElement): string {
  return Array.from(root.querySelectorAll<HTMLElement>("[data-code-cell]"))
    .map((cell) => cell.textContent ?? "")
    .join("");
}

/** Focus, then let the focus frame's select-all run before typing. */
async function focusField(input: HTMLElement) {
  await userEvent.click(input);
  await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
}

const typeComplete = fn();

export const TypeAndKeys: Story = {
  name: "CodeInput — typing, backspace and arrows",
  render: () => <ControlledFixture onComplete={typeComplete} />,
  play: async ({ canvas, canvasElement }) => {
    typeComplete.mockClear();
    const input = canvas.getByLabelText("Sign-in code");
    expect(input).toHaveAttribute("inputmode", "numeric");
    expect(input).toHaveAttribute("autocomplete", "one-time-code");
    expect(input.tagName).toBe("INPUT");
    expect(canvasElement.querySelectorAll("input")).toHaveLength(1);

    await focusField(input);
    await userEvent.keyboard("12a3");
    expect(input).toHaveValue("123");
    expect(cellsText(canvasElement)).toBe("123");
    await waitFor(() =>
      expect(canvasElement.querySelector("[data-code-cell='3']")).toHaveAttribute("data-active", "true"),
    );

    await userEvent.keyboard("{Backspace}");
    expect(input).toHaveValue("12");

    await userEvent.keyboard("{ArrowLeft}{Backspace}");
    expect(input).toHaveValue("2");

    await userEvent.keyboard("{End}34567");
    expect(input).toHaveValue("234567");
    expect(typeComplete).toHaveBeenCalledTimes(1);
    expect(typeComplete).toHaveBeenCalledWith("234567");

    // Focus selects the whole code, so typing replaces it.
    await userEvent.tab();
    await focusField(input);
    await waitFor(() => {
      expect((input as HTMLInputElement).selectionStart).toBe(0);
      expect((input as HTMLInputElement).selectionEnd).toBe(6);
    });
    await userEvent.keyboard("9");
    expect(input).toHaveValue("9");
  },
};

const pasteComplete = fn();

export const PasteStripsAndCompletes: Story = {
  name: "CodeInput — paste strips non-digits",
  render: () => <ControlledFixture onComplete={pasteComplete} />,
  play: async ({ canvas, canvasElement }) => {
    pasteComplete.mockClear();
    const input = canvas.getByLabelText("Sign-in code");
    await focusField(input);
    await userEvent.paste("123 456");
    expect(input).toHaveValue("123456");
    expect(cellsText(canvasElement)).toBe("123456");
    expect(pasteComplete).toHaveBeenCalledTimes(1);
    expect(pasteComplete).toHaveBeenCalledWith("123456");

    await userEvent.tab();
    await focusField(input);
    await userEvent.paste("987-654");
    expect(input).toHaveValue("987654");
    expect(pasteComplete).toHaveBeenCalledTimes(2);
  },
};

const longComplete = fn();

export const EightDigitPaste: Story = {
  name: "CodeInput — 8-digit paste",
  render: () => <ControlledFixture maxLength={8} onComplete={longComplete} />,
  play: async ({ canvas, canvasElement }) => {
    longComplete.mockClear();
    const input = canvas.getByLabelText("Sign-in code");
    await focusField(input);
    await userEvent.paste("1234 5678 99");
    expect(input).toHaveValue("12345678");
    expect(cellsText(canvasElement)).toBe("123456");
    // One completion, with every digit that arrived in the paste.
    expect(longComplete).toHaveBeenCalledTimes(1);
    expect(longComplete).toHaveBeenCalledWith("12345678");
  },
};

const autofillComplete = fn();

export const OneTimeCodeAutofill: Story = {
  name: "CodeInput — one-time-code autofill",
  render: () => <ControlledFixture onComplete={autofillComplete} />,
  play: async ({ canvas }) => {
    autofillComplete.mockClear();
    const input = canvas.getByLabelText("Sign-in code") as HTMLInputElement;
    await focusField(input);
    // What iOS / Android do when the code from a message is picked: set the value, fire input.
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    setValue.call(input, "482 913");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await waitFor(() => expect(input).toHaveValue("482913"));
    expect(autofillComplete).toHaveBeenCalledWith("482913");
  },
};

export const ErrorAndVerifying: Story = {
  name: "CodeInput — error and verifying",
  render: function ErrorFixture() {
    const [readOnly, setReadOnly] = useState(false);
    return (
      <div className="flex w-[min(28rem,90vw)] flex-col gap-6">
        <Field label="Sign-in code" description="6 digits from the email">
          <CodeInput
            groups={[3, 3]}
            defaultValue="482913"
            status="error"
            message="That code didn’t match. Check the 6 digits and try again."
          />
        </Field>
        <Field label="Verifying code">
          <CodeInput groups={[3, 3]} defaultValue="123456" readOnly={readOnly} />
        </Field>
        <button type="button" onClick={() => setReadOnly(true)}>
          Verify
        </button>
      </div>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    const input = canvas.getByLabelText("Sign-in code");
    expect(input).toHaveAttribute("aria-invalid", "true");
    const alert = canvas.getByRole("alert");
    expect(alert).toHaveTextContent(/didn’t match/);
    const describedBy = input.getAttribute("aria-describedby")?.split(" ") ?? [];
    expect(describedBy).toContain(alert.id);
    expect(input).toHaveAccessibleDescription(/6 digits from the email.*didn’t match/);
    for (const group of canvasElement.querySelectorAll("[data-code-group]")) {
      expect(group).toHaveAttribute("aria-hidden", "true");
    }

    await userEvent.click(canvas.getByRole("button", { name: "Verify" }));
    const verifying = canvas.getByLabelText("Verifying code");
    expect(verifying).toHaveAttribute("readonly");
    await focusField(verifying);
    await userEvent.keyboard("9");
    expect(verifying).toHaveValue("123456");
    expect(verifying).toHaveFocus();
  },
};

export const InsideField: Story = {
  name: "CodeInput — labelled by Field",
  render: () => (
    <div className="w-[min(28rem,90vw)]">
      <Field label="Sign-in code">
        <CodeInput groups={[3, 3]} />
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole("textbox", { name: "Sign-in code" });
    const label = canvasElement.querySelector("label");
    expect(label?.htmlFor).toBe(input.id);
  },
};

/** The sign-in form a server renders: a real form, so it posts without JavaScript. */
function ServerForm() {
  const [value, setValue] = useState("");
  return (
    <form action="#verify" method="post" className="w-[min(28rem,90vw)]">
      <Field label="Sign-in code">
        <CodeInput name="code" groups={[3, 3]} value={value} onChange={setValue} />
      </Field>
      <output data-testid="hydrated-value">{value}</output>
    </form>
  );
}

/** Server HTML in a fresh container, as a browser gets it before (or without) JavaScript. */
function serverRender(canvasElement: HTMLElement) {
  const container = document.createElement("div");
  canvasElement.appendChild(container);
  container.innerHTML = renderToString(<ServerForm />);
  const row = container.querySelector<HTMLElement>("[data-code-row]")!;
  const input = row.querySelector("input")!;
  const groups = Array.from(row.querySelectorAll<HTMLElement>("[data-code-group], [data-code-divider]"));
  return { container, row, input, groups };
}

function isPlainField(input: HTMLInputElement, groups: HTMLElement[]) {
  return (
    getComputedStyle(input).color !== "rgba(0, 0, 0, 0)" && groups.every((group) => getComputedStyle(group).visibility === "hidden")
  );
}

function isCells(input: HTMLInputElement, groups: HTMLElement[]) {
  return (
    getComputedStyle(input).color === "rgba(0, 0, 0, 0)" && groups.every((group) => getComputedStyle(group).visibility === "visible")
  );
}

function boxOf(element: HTMLElement) {
  const { x, y, width, height } = element.getBoundingClientRect();
  return { x, y, width, height };
}

async function hydrate(container: HTMLElement) {
  const errors: unknown[] = [];
  const root = hydrateRoot(container, <ServerForm />, {
    onRecoverableError: (error) => errors.push(error),
  });
  await waitFor(() => expect(container.querySelector("[data-code-row]")).toHaveAttribute("data-ready"));
  return { root, errors };
}

export const ServerHtmlUntouched: Story = {
  name: "CodeInput — server HTML: cells at rest, nothing changes on hydrate",
  render: () => <div />,
  play: async ({ canvasElement }) => {
    const { container, row, input, groups } = serverRender(canvasElement);
    expect(row).not.toHaveAttribute("data-ready");
    // Untouched, the server HTML already looks like the hydrated field: empty cells.
    expect(isCells(input, groups)).toBe(true);
    const before = boxOf(row);
    const inputBefore = boxOf(input);

    const { root, errors } = await hydrate(container);
    expect(errors).toEqual([]);
    const hydratedInput = container.querySelector("input")!;
    expect(isCells(hydratedInput, groups)).toBe(true);
    expect(boxOf(row)).toEqual(before);
    expect(boxOf(hydratedInput)).toEqual(inputBefore);
    expect(hydratedInput).not.toHaveAttribute("placeholder");
    root.unmount();
  },
};

export const ServerHtmlTyped: Story = {
  name: "CodeInput — server HTML: a plain field to type in, cells take the digits on hydrate",
  render: () => <div />,
  play: async ({ canvasElement }) => {
    const { container, row, input, groups } = serverRender(canvasElement);
    const before = boxOf(row);

    // Focus shows the real input as a plain field in the cells' box: visible text and caret.
    input.focus();
    await waitFor(() => expect(isPlainField(input, groups)).toBe(true));
    expect(boxOf(input)).toEqual(boxOf(row));
    await userEvent.keyboard("12a3");
    // No React yet: the browser keeps what was typed (the form would post it as is).
    expect(input).toHaveValue("12a3");
    expect(getComputedStyle(input).caretColor).not.toBe("rgba(0, 0, 0, 0)");

    // A value keeps it plain after blur, so the digits stay readable.
    input.blur();
    expect(isPlainField(input, groups)).toBe(true);
    input.focus();

    const { root, errors } = await hydrate(container);
    expect(errors).toEqual([]);
    const hydratedInput = container.querySelector("input")!;
    // The cells take over in the same box, with the digits typed before hydration (stripped) and focus.
    expect(boxOf(row)).toEqual(before);
    await waitFor(() => expect(cellsText(container)).toBe("123"));
    expect(hydratedInput).toHaveValue("123");
    expect(within(container).getByTestId("hydrated-value")).toHaveTextContent("123");
    expect(hydratedInput).toHaveFocus();
    expect(isCells(hydratedInput, groups)).toBe(true);
    await waitFor(() => expect(container.querySelector("[data-code-cell='3']")).toHaveAttribute("data-active", "true"));

    await userEvent.keyboard("456");
    expect(hydratedInput).toHaveValue("123456");
    expect(cellsText(container)).toBe("123456");
    root.unmount();
  },
};

/** Runs in forced colours (Windows high contrast). Only the test run can switch them, and only in Chromium. */
async function inForcedColors(run: () => Promise<void>) {
  const emulate = (globalThis as { __wmdsEmulateForcedColors?: (value: "active" | "none") => Promise<void> })
    .__wmdsEmulateForcedColors;
  if (emulate == null || !CSS.supports("forced-color-adjust", "none")) return;
  await emulate("active");
  try {
    await waitFor(() => expect(matchMedia("(forced-colors: active)").matches).toBe(true));
    await run();
  } finally {
    await emulate("none");
  }
}

const invisible = "rgba(0, 0, 0, 0)";

/** Nothing of the real input is drawn: its text, its own caret, its selection, its ground and its edge. */
function expectInvisibleInput(input: HTMLElement) {
  const style = getComputedStyle(input);
  const selection = getComputedStyle(input, "::selection");
  expect({
    text: style.color,
    caret: style.caretColor,
    ground: style.backgroundColor,
    edge: style.borderTopColor,
    selectedText: selection.color,
    selection: selection.backgroundColor,
  }).toEqual({
    text: invisible,
    caret: invisible,
    ground: invisible,
    edge: invisible,
    selectedText: invisible,
    selection: invisible,
  });
}

export const ForcedColorsShowTheCodeOnce: Story = {
  name: "CodeInput — forced colours: the code shows once, in the cells",
  render: () => (
    <div className="flex flex-col gap-6">
      <ControlledFixture />
      <CodeInput groups={[3, 3]} defaultValue="482913" status="error" message="Wrong code." aria-label="Wrong code field" />
      <CodeInput groups={[3, 3]} defaultValue="482913" readOnly aria-label="Verifying field" />
      <CodeInput groups={[3, 3]} defaultValue="482913" disabled aria-label="Disabled field" />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await inForcedColors(async () => {
      const input = canvas.getByRole<HTMLInputElement>("textbox", { name: "Sign-in code" });
      const cells = input.closest<HTMLElement>("[data-code-row]")!;
      await focusField(input);
      await userEvent.keyboard("4829");
      expect(input).toHaveValue("4829");
      expect(cellsText(cells)).toBe("4829");
      expectInvisibleInput(input);

      // The cells draw the digits and the caret.
      const cell = cells.querySelector("[data-code-cell='0']")!;
      expect(getComputedStyle(cell).color).not.toBe(invisible);
      const caret = await waitFor(() => {
        const drawn = cells.querySelector("[data-code-cell='4'] .code-caret");
        expect(drawn).not.toBeNull();
        return drawn!;
      });
      expect(getComputedStyle(caret).backgroundColor).toBe(getComputedStyle(cell).color);

      // Paste, and the whole code selected by focus: still once.
      await userEvent.paste("13");
      expect(input).toHaveValue("482913");
      await userEvent.tab();
      await focusField(input);
      await waitFor(() => expect(cells.querySelectorAll("[data-active]")).toHaveLength(6));
      expectInvisibleInput(input);

      for (const name of ["Wrong code field", "Verifying field", "Disabled field"]) {
        expectInvisibleInput(canvas.getByRole("textbox", { name }));
      }
      expect(canvasElement.querySelectorAll("input")).toHaveLength(4);
    });
  },
};

export const ForcedColorsServerHtml: Story = {
  name: "CodeInput — forced colours: server HTML shows the plain field, not the cells",
  render: () => <div />,
  play: async ({ canvasElement }) => {
    const { container, input, groups } = serverRender(canvasElement);
    await inForcedColors(async () => {
      input.focus();
      await userEvent.keyboard("4829");
      await waitFor(() => expect(isPlainField(input, groups)).toBe(true));
      expect(getComputedStyle(input).color).not.toBe(invisible);

      const { root } = await hydrate(container);
      await waitFor(() => expect(cellsText(container)).toBe("4829"));
      expectInvisibleInput(container.querySelector("input")!);
      root.unmount();
    });
  },
};
