import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type FormEvent, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { Button } from "../../atoms/Button/Button";
import { storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";
import { typographyClass } from "../../../lib/typography";
import { Field } from "../Field/Field";
import { CodeInput, codeInputSizes } from "./CodeInput";

const meta = {
  title: "Components/CodeInput",
  component: CodeInput,
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-md px-4 py-6 md:px-8">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    size: { control: "inline-radio", options: codeInputSizes },
    status: { control: "inline-radio", options: [undefined, "error"] },
    length: { control: { type: "number", min: 4, max: 8 } },
    maxLength: { control: { type: "number", min: 4, max: 8 } },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
  },
  args: {
    "aria-label": "Sign-in code, 6 digits",
    groups: [3, 3],
  },
  parameters: {
    docs: {
      description: {
        component: `
## Usage

A one-time code — the 6 digits a sign-in email or text message carries. **One real input** sits over the drawn cells: \`inputMode="numeric"\`, \`autoComplete="one-time-code"\`, \`pattern="[0-9]*"\`. Phone keyboards show digits, iOS and Android offer the code from the message, and paste, password managers and screen readers see one ordinary text field.

| Pattern | Props |
|---------|--------|
| **Sign-in code** | \`groups={[3, 3]}\` inside **Field** \`label="Sign-in code"\`; \`onComplete\` submits |
| **Longer codes** | \`maxLength={8}\` keeps a 7- or 8-digit paste whole; the cells show the first \`length\` |
| **Wrong code** | \`status="error"\` + \`message\` — the digits stay; focus selects them so retyping replaces the code |
| **Verifying** | \`readOnly\` — digits step back to muted, the field keeps focus and can't be edited |
| **Sizes** | \`size="auto"\` (default) is \`md\` 48×56 cells on phones and \`lg\` 58×64 from \`md\` (768px) |

## Anatomy

\`\`\`
CodeInput
├── row
│   ├── group × groups.length — bordered box (radius-control-box), 1px lines between cells, aria-hidden
│   │   └── cell × group size — 26px medium digit; the next cell gets a 2px primary ring and a caret
│   ├── divider between groups — 16×2 (12×2 on md), skeleton colour, aria-hidden
│   └── input — transparent, laid over every cell; takes focus, typing, paste and autofill
│       (before hydration and without JS: a plain field in the same box — see below)
└── message — alert icon + text, role="alert", linked by aria-describedby
\`\`\`

## Behaviour

- Non-digits are stripped as they arrive, so "123 456" and "123-456" both paste as 123456.
- Typing fills the next cell; Backspace deletes the digit before the caret and moves back; Left and Right move within the code. A press on a cell puts the caret there.
- Focus selects the whole code, so typing replaces it.
- \`onComplete(value)\` fires on the edit that leaves a new complete code — reaching \`length\` digits, or replacing a complete code — with all 8 when an 8-digit paste arrives at once. A 7th digit typed after a complete 6 does not fire it again.
- The cells are hidden from assistive tech: the input's label and value are what is read.

## In a narrow place

Every cell always shows. In a column narrower than the cells at full size, or at large text on a phone, the cells shrink together until each digit has 8px on both sides. When they still don't fit one row they take two: \`groups={[3, 3]}\` puts one group under the other and leaves the divider out, and a field with one group folds into two rows in its box (six cells: three and three; seven: four and three). It is still one input over all of them, and typing, pasting and the arrow keys run on from the first row to the second. CSS alone decides, so the server HTML has the same shape.

## Without JavaScript

The cells can only draw digits once React runs, so the server HTML carries the real input as a **plain field** in the cells' box: the page's surface, the control border, 26px digits, a caret and a focus ring (\`code-input-row\` in the theme). Where the box is too narrow for that, the digits move closer together, then shrink, so the whole code shows.

- **Scripting off:** always the plain field — typed, autofilled and posted like any text input (give it a \`name\` inside a \`form\` with an \`action\`). \`status="error"\` gives it the error edge and ground; \`readOnly\` mutes the digits.
- **Before hydration:** the empty, untouched field shows the empty cells, exactly as after hydration, so nothing changes when the page hydrates. Focus or a value turns it into the plain field, so what is typed is visible.
- **On hydration:** the cells take over in the same box — no layout shift. Digits typed or autofilled before then are kept (non-digits stripped, \`onChange\` / \`onComplete\` called once) and so is focus, with the caret after the last digit.

## Best practices

- **Do** name it with **Field** \`label\` (or \`aria-label\` that says how many digits: "Sign-in code, 6 digits").
- **Do** submit from \`onComplete\` and keep a submit **Button** for people who prefer it.
- **Do** clear \`status\` on the next \`onChange\`, so typing any digit takes the error off.
- **Do** set \`readOnly\` while verifying, not \`disabled\` — focus stays in the field.
- **Do** move focus to the field when it appears (\`ref.current?.focus()\`).
- **Don't** render one input per digit, or set \`maxLength\` on the field yourself — paste is stripped first, then cut.
- **Don't** restyle the cells with \`className\` — it is layout only.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof CodeInput>;

export default meta;
type Story = StoryObj<typeof meta>;

const signInCodeSource = `
import { useState, type FormEvent } from "react";
import { Button, CodeInput, Field } from "@thewhatmatters/wmds";

export type SignInCodeResult = "ok" | "wrong";

export function SignInCode({
  email,
  onVerify,
}: {
  email: string;
  onVerify: (code: string) => Promise<SignInCodeResult>;
}) {
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [wrong, setWrong] = useState(false);

  async function verify(value: string) {
    if (verifying || value.length < 6) return;
    setVerifying(true);
    const result = await onVerify(value);
    setVerifying(false);
    setWrong(result === "wrong");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void verify(code);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="type-heading-2 text-fg">Check your email</h2>
        <p className="type-body text-muted">
          We sent a 6-digit code to <strong className="break-all text-fg">{email}</strong>
        </p>
      </div>
      <Field label="Sign-in code">
        <CodeInput
          groups={[3, 3]}
          maxLength={8}
          value={code}
          onChange={(value) => {
            setCode(value);
            setWrong(false);
          }}
          onComplete={(value) => void verify(value)}
          readOnly={verifying}
          status={wrong ? "error" : undefined}
          message={wrong ? "That code didn’t match. Check the 6 digits and try again." : undefined}
          autoFocus
        />
      </Field>
      <Button
        type="submit"
        size="lg"
        status={verifying ? "loading" : "idle"}
        statusLabels={{ idle: "Sign in", loading: "Signing in…" }}
        className="w-full"
      >
        Sign in
      </Button>
    </form>
  );
}
`;

type SignInCodeResult = "ok" | "wrong";

function SignInCode({
  email,
  onVerify,
}: {
  email: string;
  onVerify: (code: string) => Promise<SignInCodeResult>;
}) {
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [wrong, setWrong] = useState(false);

  async function verify(value: string) {
    if (verifying || value.length < 6) return;
    setVerifying(true);
    const result = await onVerify(value);
    setVerifying(false);
    setWrong(result === "wrong");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void verify(code);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="type-heading-2 text-fg">Check your email</h2>
        <p className="type-body text-muted">
          We sent a 6-digit code to <strong className="break-all text-fg">{email}</strong>
        </p>
      </div>
      <Field label="Sign-in code">
        <CodeInput
          groups={[3, 3]}
          maxLength={8}
          value={code}
          onChange={(value) => {
            setCode(value);
            setWrong(false);
          }}
          onComplete={(value) => void verify(value)}
          readOnly={verifying}
          status={wrong ? "error" : undefined}
          message={wrong ? "That code didn’t match. Check the 6 digits and try again." : undefined}
          autoFocus
        />
      </Field>
      <Button
        type="submit"
        size="lg"
        status={verifying ? "loading" : "idle"}
        statusLabels={{ idle: "Sign in", loading: "Signing in…" }}
        className="w-full"
      >
        Sign in
      </Button>
    </form>
  );
}

/** Story stand-in for the server: 123456 signs in; anything else is wrong. */
function fakeVerify(code: string): Promise<SignInCodeResult> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(code.startsWith("123456") ? "ok" : "wrong"), 900);
  });
}

export const SignInCodePattern: Story = {
  name: "Pattern — sign-in code",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "The code step of a sign-in. **Field** names the field, the sixth digit (typed, pasted or autofilled) verifies, and **Button** stays for people who prefer it. While verifying the field is read-only and the button shows its loading status; a wrong code keeps the digits under an error edge and message, and the next digit clears it. In this story 123456 signs in.",
        },
      },
    },
    signInCodeSource,
  ),
  render: () => <SignInCode email="ana.flores@example.com" onVerify={fakeVerify} />,
};

function Specimen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <p className={typographyClass("caption")}>{title}</p>
      {children}
    </div>
  );
}

export const StatesReference: Story = {
  name: "Reference — states",
  parameters: {
    docs: {
      description: {
        story:
          "Empty, filled, wrong code, verifying (read-only), disabled, one group of six, and the 4-digit form. Each is a live field.",
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-8">
      <Specimen title="Default">
        <Field label="Sign-in code">
          <CodeInput groups={[3, 3]} />
        </Field>
      </Specimen>
      <Specimen title="Filled">
        <Field label="Sign-in code">
          <CodeInput groups={[3, 3]} defaultValue="482913" />
        </Field>
      </Specimen>
      <Specimen title="Wrong code">
        <Field label="Sign-in code">
          <CodeInput
            groups={[3, 3]}
            defaultValue="482913"
            status="error"
            message="That code didn’t match. Check the 6 digits and try again."
          />
        </Field>
      </Specimen>
      <Specimen title="Verifying">
        <Field label="Sign-in code">
          <CodeInput groups={[3, 3]} defaultValue="482913" readOnly />
        </Field>
      </Specimen>
      <Specimen title="Disabled">
        <Field label="Sign-in code" disabled>
          <CodeInput groups={[3, 3]} defaultValue="48" disabled />
        </Field>
      </Specimen>
      <Specimen title="One group">
        <Field label="Verification code">
          <CodeInput />
        </Field>
      </Specimen>
      <Specimen title="Four digits">
        <Field label="PIN">
          <CodeInput length={4} />
        </Field>
      </Specimen>
    </div>
  ),
};

function ServerHtml({ children }: { children: ReactNode }) {
  // The server's HTML, never hydrated: what a browser shows before (or without) JavaScript.
  return <div dangerouslySetInnerHTML={{ __html: renderToString(children) }} />;
}

export const BeforeHydrationReference: Story = {
  name: "Reference — before hydration",
  parameters: {
    docs: {
      description: {
        story:
          "Server HTML that never hydrates, as a browser shows it before JavaScript runs. Empty, it shows the cells it will have once hydrated; focus it and type, and the real input shows as a plain field in the same box. A value from the server (a form posted without JavaScript and sent back with an error) shows the same plain field. With scripting off it is always the plain field.",
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-8">
      <Specimen title="Empty — focus it and type">
        <ServerHtml>
          <CodeInput groups={[3, 3]} name="code" aria-label="Sign-in code, 6 digits" />
        </ServerHtml>
      </Specimen>
      <Specimen title="Sent back with a wrong code">
        <ServerHtml>
          <CodeInput
            groups={[3, 3]}
            name="code"
            aria-label="Sign-in code, 6 digits"
            defaultValue="482913"
            status="error"
            message="That code didn’t match. Check the 6 digits and try again."
          />
        </ServerHtml>
      </Specimen>
    </div>
  ),
};

export const SizesReference: Story = {
  name: "Reference — sizes",
  parameters: {
    docs: {
      description: {
        story:
          "`md` (48×56 cells, a 12px divider) fits six cells at 375px with 16px page margins. `lg` is 58×64 with a 16px divider. `auto`, the default, switches at `md` (768px).",
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-8">
      {codeInputSizes.map((size) => (
        <Specimen key={size} title={size}>
          <CodeInput size={size} groups={[3, 3]} defaultValue="123" aria-label={`Code, ${size}`} />
        </Specimen>
      ))}
    </div>
  ),
};

export const Playground: Story = {
  name: "Reference — playground",
  args: {
    groups: [3, 3],
    maxLength: 8,
  },
};
