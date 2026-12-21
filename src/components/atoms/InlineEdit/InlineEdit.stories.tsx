import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { userEvent } from "storybook/test";
import { storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";
import { typographyClass } from "../../../lib/typography";
import { InlineEdit, type InlineEditState } from "./InlineEdit";

const intro =
  "I make slow food videos from a small kitchen in Austin: one dish, one pan, no music.";

const meta = {
  title: "Components/InlineEdit",
  component: InlineEdit,
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  argTypes: {
    onSave: { control: false },
    onStateChange: { control: false },
    onSaved: { control: false },
    labels: { control: false },
    message: { control: "text" },
    status: { control: "inline-radio", options: [undefined, "error"] },
  },
  args: {
    value: intro,
    label: "Intro",
    multiline: true,
    target: 160,
    maxLength: 280,
    onSave: () => undefined,
  },
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        component: `
## Usage

Text on a page that edits in place and **keeps its own type** — the face, size, weight, line height and colour of the element around it. At rest and on hover it is the text. Keyboard focus shows a well and the focus ring; a press or Enter opens a borderless field in the same type with the focus ring; Enter or leaving saves; Escape puts the text back. Focus returns to the text after Enter or Escape.

One atom, not a variant of **Input** or **TextArea**: those are boxed fields with their own type step, status band and label; this one owns no type at all and adds a read state, so it shares nothing with their shells.

| Pattern | Props |
|---------|--------|
| **Edit in place** | \`value\` + \`onSave(next)\` + \`label\` (names the field: "Intro") |
| **Paragraph** | \`multiline\` — wraps and grows; Enter saves, Shift+Enter starts a new line |
| **Limit** | \`maxLength\` — past it the field turns to the error tone, says "13 characters too long. Shorten it to save." and won't save until it fits |
| **Soft target (optional)** | \`target\` under \`maxLength\` — past it the counter turns to the warning tone and it still saves. Without it there is no warning step |
| **Counter** | shows from 80% of \`target\` (else \`maxLength\`): "84 of 160"; past \`maxLength\` it counts against it: "293 of 280" |
| **Saving** | return a promise from \`onSave\`: the field is busy until it settles; a rejection keeps it open with the typed text and says "Couldn't save. Try again." (live) |
| **App status** | \`onStateChange\` (\`idle\` · \`editing\` · \`saving\` · \`error\`), \`onSaved\`; \`status="error"\` + \`message\` |
| **Empty** | \`placeholder\` — muted, so there is something to press: "Add an intro" |
| **Hover hint (optional)** | \`hoverHint\` — the well and a text cursor on hover. Off by default: hovering changes nothing, so tell people what they can edit some other way |

## Anatomy

\`\`\`
InlineEdit (span, data-state)
├── read — button: "Intro: " (screen readers) + the text; well on keyboard focus (and on hover with \`hoverHint\`); 44px on touch
│   └── hint — "Press Enter to edit" (description)
├── field — input, or textarea when multiline; same type, ring, no border
├── foot — message (start) · counter "84 of 160" (end), supporting step
└── live region — "Over 160. It still saves." once, when the text crosses a limit
\`\`\`

## Best practices

- **Do** put the type on the element around it: \`<h1 className="type-display-2"><InlineEdit … /></h1>\`. **InlineEdit** sets no size of its own.
- **Do** give each field one \`maxLength\`. Add a \`target\` under it only when you want short text but must not cut what people already wrote.
- **Do** show "Saving…" and "Saved" somewhere steady (a status bar) from \`onStateChange\`; the field only shows busy.
- **Do** keep the text after a failed save: reject the promise and pass \`status="error"\` + \`message\`.
- **Don't** use it for a form — that's **Field** + **Input** / **TextArea**. Don't use it for numbers people can't change; render those as text.
- **Don't** restyle it with \`className\` — layout only.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof InlineEdit>;

export default meta;
type Story = StoryObj<typeof meta>;

const statusWords: Record<InlineEditState, string> = {
  idle: "Click any text on your kit to change it",
  editing: "Click any text on your kit to change it",
  saving: "Saving…",
  error: "Couldn't save. Try again",
};

export const KitText: Story = {
  name: "Pattern — kit text edited in place",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "A name, an intro paragraph and a reply note, each in its own type, each with one limit: name 40, intro 160, reply note 120. The counter shows from 80% of the limit; past it the field turns to the error tone and doesn't save. A status line reads the states. Saves take 600ms here.",
        },
      },
    },
    `
"use client";

import { useState } from "react";
import { InlineEdit, type InlineEditState } from "@thewhatmatters/wmds";

export interface KitTextProps {
  name: string;
  intro: string;
  replyNote: string;
  /** Persist one field. Reject to keep the field open with what was typed. */
  save: (field: "name" | "intro" | "replyNote", value: string) => Promise<void>;
}

const statusWords: Record<InlineEditState, string> = {
  idle: "Click any text on your kit to change it",
  editing: "Click any text on your kit to change it",
  saving: "Saving…",
  error: "Couldn't save. Try again",
};

export function KitText({ name, intro, replyNote, save }: KitTextProps) {
  const [values, setValues] = useState({ name, intro, replyNote });
  const [status, setStatus] = useState("Click any text on your kit to change it");

  function saveField(field: "name" | "intro" | "replyNote") {
    return async (next: string) => {
      await save(field, next);
      setValues((current) => ({ ...current, [field]: next }));
    };
  }

  return (
    <div className="flex max-w-[40rem] flex-col gap-6">
      <h1 className="type-display-3 text-fg">
        <InlineEdit label="Name" value={values.name} maxLength={40} onSave={saveField("name")} onStateChange={(state) => setStatus(statusWords[state])} onSaved={() => setStatus("Saved")} />
      </h1>
      <div className="type-lead text-fg">
        <InlineEdit
          label="Intro"
          placeholder="Add an intro"
          multiline
          maxLength={160}
          value={values.intro}
          onSave={saveField("intro")}
          onStateChange={(state) => setStatus(statusWords[state])}
          onSaved={() => setStatus("Saved")}
        />
      </div>
      <div className="type-body text-muted">
        <InlineEdit
          label="Reply note"
          placeholder="Add a reply note"
          multiline
          maxLength={120}
          value={values.replyNote}
          onSave={saveField("replyNote")}
          onStateChange={(state) => setStatus(statusWords[state])}
          onSaved={() => setStatus("Saved")}
        />
      </div>
      <p role="status" className="type-supporting text-muted">
        {status}
      </p>
    </div>
  );
}
`,
  ),
  render: function KitTextRender() {
    const [values, setValues] = useState({ name: "Maya Okafor", intro, replyNote: "" });
    const [status, setStatus] = useState(statusWords.idle);
    function saveField(field: keyof typeof values) {
      return async (next: string) => {
        await new Promise((resolve) => setTimeout(resolve, 600));
        setValues((current) => ({ ...current, [field]: next }));
      };
    }
    return (
      <div className="flex max-w-[40rem] flex-col gap-6">
        <h1 className="type-display-3 text-fg">
          <InlineEdit label="Name" value={values.name} maxLength={40} onSave={saveField("name")} onStateChange={(state) => setStatus(statusWords[state])} onSaved={() => setStatus("Saved")} />
        </h1>
        <div className="type-lead text-fg">
          <InlineEdit
            label="Intro"
            placeholder="Add an intro"
            multiline
            maxLength={160}
            value={values.intro}
            onSave={saveField("intro")}
            onStateChange={(state) => setStatus(statusWords[state])}
            onSaved={() => setStatus("Saved")}
          />
        </div>
        <div className="type-body text-muted">
          <InlineEdit
            label="Reply note"
            placeholder="Add a reply note"
            multiline
            maxLength={120}
            value={values.replyNote}
            onSave={saveField("replyNote")}
            onStateChange={(state) => setStatus(statusWords[state])}
            onSaved={() => setStatus("Saved")}
          />
        </div>
        <p role="status" className={typographyClass("caption")}>
          {status}
        </p>
      </div>
    );
  },
};

const longIntro =
  "I make slow food videos from a small kitchen in Austin: one dish, one pan, no music. Most weeks I cook from the farmers market on Saturday, and the videos go up on Sunday night with the full recipe in the caption.";

export const States: Story = {
  name: "States — counter and limit",
  parameters: {
    docs: {
      description: {
        story:
          "Press a paragraph to open it. Near the limit: the counter from 80% (\"130 of 160\"). Past the limit: error edge and tone, \"N characters too long. Shorten it to save.\", and it doesn't save. The last one sets the optional soft `target` (160) under a hard 280: past the target the counter turns amber and the text still saves — leave `target` out and there is no amber step.",
      },
    },
  },
  render: function StatesRender() {
    const [a, setA] = useState(intro + " Recipes every Sunday, and a live cook-along.");
    const [c, setC] = useState(longIntro);
    const [d, setD] = useState(longIntro);
    return (
      <div className="flex max-w-[40rem] flex-col gap-8">
        <section className="flex flex-col gap-3">
          <p className={typographyClass("eyebrow")}>Near the limit</p>
          <div className="type-lead text-fg">
            <InlineEdit label="Near the limit" multiline maxLength={160} value={a} onSave={setA} />
          </div>
        </section>
        <section className="flex flex-col gap-3">
          <p className={typographyClass("eyebrow")}>Past the limit</p>
          <div className="type-lead text-fg">
            <InlineEdit label="Past the limit" multiline maxLength={160} value={c} onSave={setC} />
          </div>
        </section>
        <section className="flex flex-col gap-3">
          <p className={typographyClass("eyebrow")}>Optional soft target</p>
          <div className="type-lead text-fg">
            <InlineEdit label="Past the target" multiline target={160} maxLength={280} value={d} onSave={setD} />
          </div>
        </section>
      </div>
    );
  },
};

export const FailedSave: Story = {
  name: "Failed save — the field stays open",
  parameters: {
    docs: {
      description: {
        story:
          "`onSave` rejects (offline here). The field stays open with what was typed, in the error tone, and \"Couldn't save. Try again.\" sits under it as live text. Nothing is lost: Enter tries again, Escape puts the saved text back. In a kit, the app's status bar carries the Try again button.",
      },
    },
  },
  render: function FailedSaveRender() {
    return (
      <div className="flex max-w-[40rem] flex-col gap-3">
        <p className={typographyClass("eyebrow")}>Reply note</p>
        <div className="type-body text-fg">
          <InlineEdit label="Reply note" multiline maxLength={120} value="Replies within two days." onSave={() => Promise.reject(new Error("offline"))} />
        </div>
      </div>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /^Reply note:/ }));
    await userEvent.keyboard("{Backspace}, often the same evening.{Enter}");
  },
};

export const HoverHint: Story = {
  name: "Hover hint — the well on hover",
  parameters: {
    docs: {
      description: {
        story:
          "`hoverHint` shows the well and a text cursor while the pointer is over the text. Off by default; turn it on only where hovering is how people expect to find editing. The box is the same either way, so nothing moves.",
      },
    },
  },
  render: function HoverHintRender() {
    const [value, setValue] = useState(intro);
    return (
      <div className="max-w-[40rem] type-lead text-fg">
        <InlineEdit label="Intro" multiline maxLength={160} hoverHint value={value} onSave={setValue} />
      </div>
    );
  },
};

export const InThemes: Story = {
  name: "In kit themes",
  parameters: {
    docs: { description: { story: "The same intro inside `paper`, `studio` and `report`. The well and ring are the theme's own tokens; the type is the page's." } },
  },
  render: function InThemesRender() {
    const [value, setValue] = useState(intro);
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {(["paper", "studio", "report"] as const).map((theme) => (
          <div key={theme} data-theme={theme} className="rounded-[var(--radius-surface-sm)] bg-body p-6 text-fg">
            <div className="type-lead">
              <InlineEdit label={`Intro on ${theme}`} multiline maxLength={160} value={value} onSave={setValue} />
            </div>
          </div>
        ))}
      </div>
    );
  },
};
