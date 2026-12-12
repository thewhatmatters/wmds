import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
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
