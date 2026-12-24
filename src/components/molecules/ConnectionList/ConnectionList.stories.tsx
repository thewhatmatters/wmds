import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Calendar, Camera, Mail } from "lucide-react";
import { Button } from "../../atoms/Button/Button";
import { storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";
import { ConnectionList, type ConnectionStatus } from "./ConnectionList";

const meta = {
  title: "Components/ConnectionList",
  component: ConnectionList,
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-xl px-4 py-6 md:px-8">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component: `
## Usage

The services an account can connect — Instagram for a media kit, a calendar, a mailbox. A soft bordered \`ul\`, one **ConnectionList.Item** per service, so more can be added later.

| Pattern | Props |
|---------|--------|
| **Connect** | \`icon\`, \`name\`, \`description\`, \`onConnect\` — the default **Button** (primary, 44px) is named "Connect {name}" |
| **Connecting** | \`status="pending"\` — the button shows "Connecting…" (\`labels.pending\`), keeps focus, ignores presses |
| **Connected** | \`status="connected"\` — a "Connected" **Badge** beside the name and a Disconnect button (\`onDisconnect\`) |
| **Failed** | \`status="error"\` + \`error\` — the error replaces the note in the error colour (\`role="alert"\`), the box's hairline turns to the error colour, and the action is described by it |
| **Your own action** | \`action\` — a node, or a function that gets \`aria-describedby\` for the error (a form's submit **Button**) |

## Anatomy

\`\`\`
ConnectionList — ul, radius-surface, hairline, page ground, 16px inset (14px on phones)
└── ConnectionList.Item — li
    ├── icon tile — 48px (40px on phones), surface fill, hairline, 12px corner, aria-hidden
    ├── name — 16px semibold (+ Connected Badge)
    ├── note / error — under the name; under the whole row on phones
    └── action — Button, or yours; under the name when a word doesn't fit beside it (large text, a narrow column)
\`\`\`

## Best practices

- **Do** say in \`description\` what the service needs ("Needs a professional account").
- **Do** pass the reason with \`status="error"\` — never colour alone.
- **Do** give your own action **Button** \`wrap\`, so it stays inside the row at 320px and 200% text (the default one has it).
- **Do** keep the action one **Button**; a second action belongs in a menu.
- **Don't** put links or extra buttons in \`description\`.
- **Don't** restyle the box with \`className\` — it is layout only.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof ConnectionList>;

export default meta;
type Story = StoryObj<typeof ConnectionList>;

const connectSource = `
import { Camera } from "lucide-react";
import { Button, ConnectionList } from "@thewhatmatters/wmds";

export function ConnectInstagram({
  pending,
  error,
}: {
  pending: boolean;
  /** Why the last attempt failed, if it did. */
  error: string | null;
}) {
  return (
    <ConnectionList aria-label="Connect an account">
      <ConnectionList.Item
        icon={<Camera />}
        name="Instagram"
        description="Needs a professional (business or creator) account."
        status={error != null ? "error" : pending ? "pending" : "idle"}
        error={error}
        action={({ "aria-describedby": describedBy }) => (
          <form action="/auth/instagram" method="post">
            <Button
              type="submit"
              wrap
              status={pending ? "loading" : "idle"}
              statusLabels={{ idle: "Connect", loading: "Connecting…" }}
              aria-label={pending ? undefined : "Connect Instagram"}
              aria-describedby={describedBy}
            >
              Connect
            </Button>
          </form>
        )}
      />
    </ConnectionList>
  );
}
`;

function ConnectInstagram({ pending, error }: { pending: boolean; error: string | null }) {
  return (
    <ConnectionList aria-label="Connect an account">
      <ConnectionList.Item
        icon={<Camera />}
        name="Instagram"
        description="Needs a professional (business or creator) account."
        status={error != null ? "error" : pending ? "pending" : "idle"}
        error={error}
        action={({ "aria-describedby": describedBy }) => (
          <form action="/auth/instagram" method="post" onSubmit={(event) => event.preventDefault()}>
            <Button
              type="submit"
              wrap
              status={pending ? "loading" : "idle"}
              statusLabels={{ idle: "Connect", loading: "Connecting…" }}
              aria-label={pending ? undefined : "Connect Instagram"}
              aria-describedby={describedBy}
            >
              Connect
            </Button>
          </form>
        )}
      />
    </ConnectionList>
  );
}

export const ConnectPattern: Story = {
  name: "Pattern — connect an account",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "One service whose Connect is a form that posts to the app's auth route. The function `action` gets `aria-describedby`, so an error under the name describes the button. While the form is sending, the button shows Opening Instagram… and keeps focus.",
        },
      },
    },
    connectSource,
  ),
  render: () => <ConnectInstagram pending={false} error={null} />,
};

export const StatesReference: Story = {
  name: "Reference — states",
  parameters: {
    docs: {
      description: {
        story: "Idle, connecting, connected, and failed — each with the default action.",
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-6">
      <ConnectInstagram pending={false} error={null} />
      <ConnectInstagram pending error={null} />
      <ConnectInstagram pending={false} error="Instagram didn’t let us connect. Check it’s a professional account and try again." />
      <ConnectionList aria-label="Connected accounts">
        <ConnectionList.Item icon={<Calendar />} name="Google Calendar" description="Shows your free times." status="connected" />
        <ConnectionList.Item icon={<Mail />} name="Gmail" />
      </ConnectionList>
    </div>
  ),
};

export const LiveReference: Story = {
  name: "Reference — default actions",
  parameters: {
    docs: {
      description: {
        story: "The built-in Connect → Connecting… → Connected / Disconnect cycle, with no `action` passed.",
      },
    },
  },
  render: function LiveRender() {
    const [status, setStatus] = useState<ConnectionStatus>("idle");
    return (
      <div className="flex flex-col gap-4">
        <ConnectionList aria-label="Connect an account">
          <ConnectionList.Item
            icon={<Calendar />}
            name="Google Calendar"
            description="Shows your free times to brands."
            status={status}
            error="Google didn’t answer. Try again."
            onConnect={() => {
              setStatus("pending");
              window.setTimeout(() => setStatus("connected"), 900);
            }}
            onDisconnect={() => setStatus("idle")}
          />
        </ConnectionList>
        <div>
          <Button role="ghost" size="sm" onClick={() => setStatus("error")}>
            Show the error
          </Button>
        </div>
      </div>
    );
  },
};
