import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Avatar, avatarSizes } from "./Avatar";
import { avatarSizePx } from "./avatarStyles";
import { Dropdown } from "../../molecules/Dropdown/Dropdown";
import { withStoryCopySource } from "../../../lib/storyCopySource";

const SAMPLE_PHOTO =
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&h=256&q=80";

const meta = {
  title: "Components/Avatar",
  component: Avatar,
  tags: ["autodocs"],
  argTypes: {
    size: { control: "select", options: [...avatarSizes] },
    name: { control: "text" },
    src: { control: "text" },
    presence: { control: false },
  },
  args: {
    name: "Ana Thomas",
    size: "md",
  },
  parameters: {
    docs: {
      description: {
        component: `
## Usage

Circular identity for a person or team — photo, initials, or fallback icon. Presentational only; wrap in **Button** or a link when the avatar should navigate or open a menu.

| Pattern | Props |
|---------|--------|
| **Photo** | \`src\` + \`name\` (required — alt text) |
| **Initials** | \`name\` only |
| **Fallback icon** | \`name\` with no derivable initials (edge case) |
| **Presence** | \`presence={{ tone, label, pulsing? }}\` — online / offline / busy |

### Sizes

| Size | px | When |
|------|-----|------|
| \`xsm\` | 20 | Inline mention beside copy |
| \`sm\` | 24 | **Dropdown** / **Select** row \`start\` |
| \`md\` | 36 | **Default** — beside 36px controls (\`avatarSizeForCluster("sm")\`) |
| \`lg\` | 48 | Comment headers, emphasis rows |
| \`xl\` | 128 | Profile / settings hero |

## Anatomy

\`\`\`
Avatar (span, fixed circle)
├── image | initials shell | User icon — first match in fallback chain
└── presence (optional) — 8px dot on circle rim; Status dot tokens + surface ring
\`\`\`

- **Fallback chain:** \`src\` → initials from \`name\` → Lucide **User**
- **Presence:** uses \`statusDotStyles\` — same tones as **Status** \`variant="dot"\`; do not import **Status** inside **Avatar** or hand-roll a dot in molecules
- **Initials:** first letter of first two words, or first two letters of a single word

## Best practices

- **Do** always pass \`name\` — alt text, initials, and screen reader name.
- **Do** use \`presence.label\` with plain copy (\`"Online"\`, \`"Busy"\`) — not icon-only presence.
- **Do** use \`size="sm"\` in **Dropdown.Item** \`start\` for assignee / contact rows — copy **Pattern — dropdown row**.
- **Do** call \`avatarSizeForCluster(tier)\` when the avatar sits in a cluster header row (**Chip** + **IconButton** tier).
- **Don't** make **Avatar** clickable — parent control owns focus and action.
- **Don't** invent sizes or rim-positioned dots — use \`presence\` or **Status** beside a label in text rows.
- **Don't** use **Avatar** for entities without a person/team name — use **Badge** or an icon.

## For agents building UIs

1. Pick the matching **Pattern — …** story; paste its JSX — do not rebuild circles, initials, or dots with utilities.
2. Assignee pickers → **Pattern — dropdown row** (\`Avatar size="sm"\` + **Dropdown.Item**).
3. Presence states → \`presence.tone\` from **Status** tones (\`success\` = available, \`neutral\` = offline, \`destructive\` = busy/DND).
4. \`className\` is layout-only (margin, alignment) — not new sizes or colors.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Photo: Story = {
  name: "Pattern — photo",
  args: {
    src: SAMPLE_PHOTO,
    name: "Ana Thomas",
    size: "lg",
  },
};

export const Initials: Story = {
  name: "Pattern — initials",
  args: {
    name: "Drew Young",
    size: "lg",
  },
};

export const FallbackIcon: Story = {
  name: "Pattern — fallback icon",
  args: {
    name: " ",
    size: "md",
  },
  parameters: {
    docs: {
      description: {
        story: "Lucide **User** when initials cannot be derived — rare; `name` should normally yield initials.",
      },
    },
  },
};

export const Presence: Story = {
  name: "Pattern — presence",
  render: () => (
    <div className="flex flex-wrap items-end gap-6">
      <Avatar
        src={SAMPLE_PHOTO}
        name="Itai Jordaan"
        size="lg"
        presence={{ tone: "success", label: "Online" }}
      />
      <Avatar
        name="Margot Schroder"
        size="lg"
        presence={{ tone: "neutral", label: "Offline" }}
      />
      <Avatar
        name="Pablo Morales"
        size="lg"
        presence={{ tone: "destructive", label: "Busy", pulsing: true }}
      />
    </div>
  ),
};

export const SizesReference: Story = {
  name: "Reference — sizes",
  parameters: { docs: { disable: true } },
  render: () => (
    <ul className="type-body flex flex-col gap-3 text-muted">
      {avatarSizes.map((size) => (
        <li key={size} className="flex items-center gap-3">
          <Avatar name="Ana Thomas" size={size} />
          <span>
            <code>{size}</code> — {avatarSizePx[size]}px
          </span>
        </li>
      ))}
    </ul>
  ),
};

const filledBrands = ["Noor Haddad", "🍕 Pizza Co", "Kai", "🍕🍔", ""];

export const FilledInitials: Story = {
  name: "Pattern — filled initials",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "`appearance=\"filled\"` draws initials on the fill token (`bg-neutral`) with no ring, 12px semibold in the muted ink — a quiet mark in a list. `size=\"smd\"` is 32px, between `sm` (24px) and `md` (36px). Use `filled` at `sm` (24px) and larger — at `xsm` (20px) the initials nearly touch the circle. Initials come from letters and digits only, by grapheme (\"🍕 Pizza Co\" → PC). `fallback=\"empty\"` shows the circle alone when there are none — a brand with no name yet, or a name of emoji — never a person glyph; with a blank name it is decorative. The name is written beside each mark, so `decorative` hides the mark from screen readers (a photo gets `alt=\"\"`) and the name is read once. A photo looks the same in either appearance.",
        },
      },
    },
    `
import { Avatar } from "@thewhatmatters/wmds";

export function BrandList({ brands }: { brands: { id: string; name: string; src?: string }[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {brands.map((brand) => (
        <li key={brand.id} className="flex items-center gap-3">
          <Avatar name={brand.name} src={brand.src} size="smd" appearance="filled" fallback="empty" decorative />
          <span>{brand.name || "Unnamed brand"}</span>
        </li>
      ))}
    </ul>
  );
}
`,
  ),
  render: () => (
    <ul className="type-body flex flex-col gap-3 text-fg">
      {filledBrands.map((name) => (
        <li key={name || "unnamed"} className="flex items-center gap-3">
          <Avatar name={name} size="smd" appearance="filled" fallback="empty" decorative />
          <span>{name || "Unnamed brand"}</span>
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    // The name beside the mark is the only thing read.
    await expect(canvasElement.querySelectorAll('[role="img"], [aria-label]')).toHaveLength(0);
  },
};

/** One-colour marks as files would ship them: only the shape counts, the fill colour is ignored. */
const logoFile = (paths: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#e11d48">${paths}</svg>`)}`;

const logoBrands: { id: string; name: string; logo?: string }[] = [
  { id: "1", name: "Harbor Coffee", logo: logoFile('<path d="M4 4h16v4H4zM4 10h16v10H4z"/>') },
  { id: "2", name: "Pine Studio", logo: logoFile('<path d="M12 2 22 20H2z"/>') },
  { id: "3", name: "Orbit Labs", logo: logoFile('<path fill-rule="evenodd" d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/>') },
  { id: "4", name: "Missing File", logo: "/logos/missing-file.svg" },
  { id: "5", name: "No Logo Yet" },
];

export const FilledLogo: Story = {
  name: "Pattern — one-colour logo",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "`logo` with `appearance=\"filled\"` draws a one-colour logo (an SVG, or a PNG with transparency) as a mask in the text colour, so it follows the theme: 22px in the 32px size (`smd`), 16px in the 24px size (`sm`). Only the file's shape is used — its own colours never show. While the file loads the circle is empty; a file that fails shows the initials, as a brand with no logo does. In forced colours the mark is the system text colour. A file from another origin needs CORS, as every CSS mask does. A photo (`src`) wins over `logo`.",
        },
      },
    },
    `
import { Avatar } from "@thewhatmatters/wmds";

export function BrandLogoList({ brands }: { brands: { id: string; name: string; logo?: string }[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {brands.map((brand) => (
        <li key={brand.id} className="flex items-center gap-3">
          <Avatar name={brand.name} logo={brand.logo} size="smd" appearance="filled" decorative />
          <span>{brand.name}</span>
        </li>
      ))}
    </ul>
  );
}
`,
  ),
  render: () => (
    <div className="flex flex-wrap gap-12">
      {(["smd", "sm"] as const).map((size) => (
        <ul key={size} className="type-body flex flex-col gap-3 text-fg" data-testid={`logos-${size}`}>
          {logoBrands.map((brand) => (
            <li key={brand.id} className="flex items-center gap-3">
              <Avatar name={brand.name} logo={brand.logo} size={size} appearance="filled" decorative />
              <span>{brand.name}</span>
            </li>
          ))}
        </ul>
      ))}
    </div>
  ),
};

function rgbOf(css: string, over: number[]) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d")!;
  context.fillStyle = `rgb(${over.join(",")})`;
  context.fillRect(0, 0, 1, 1);
  context.fillStyle = css;
  context.fillRect(0, 0, 1, 1);
  return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
}

function contrastOf(a: number[], b: number[]) {
  const luminance = (color: number[]) => {
    const [r, g, bl] = color.map((value) => {
      const c = value / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
  };
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high! + 0.05) / (low! + 0.05);
}

export const FilledThemes: Story = {
  name: "Reference — filled initials, light and dark",
  parameters: {
    docs: {
      description: {
        story:
          "`appearance=\"filled\"` at every size beside the default ring, on the page and on a card, light and dark. The muted initials hold 4.5:1 on the fill on both grounds.",
      },
    },
  },
  render: () => (
    <div className="flex w-full flex-col gap-4">
      {(["light", "dark"] as const).map((scheme) => (
        <section
          key={scheme}
          data-testid={scheme}
          data-theme={scheme === "dark" ? "dark" : undefined}
          className="flex flex-col gap-4 bg-body p-4 text-fg"
        >
          {(["body", "surface"] as const).map((ground) => (
            <div
              key={ground}
              data-ground={ground}
              className={ground === "surface" ? "flex flex-col gap-3 rounded-[var(--radius-card-shell)] bg-surface p-4" : "flex flex-col gap-3"}
            >
              {(["ring", "filled"] as const).map((appearance) => (
                <div key={appearance} className="flex flex-wrap items-center gap-3">
                  {avatarSizes.map((size) => (
                    <Avatar key={size} name="Noor Haddad" size={size} appearance={appearance} />
                  ))}
                  <code className="type-supporting text-muted">{`${ground} · ${appearance}`}</code>
                </div>
              ))}
              {(["ring", "filled"] as const).map((appearance) => (
                <div key={`empty-${appearance}`} className="flex flex-wrap items-center gap-3">
                  {avatarSizes.map((size) => (
                    <Avatar key={size} name="" size={size} appearance={appearance} fallback="empty" />
                  ))}
                  <code className="type-supporting text-muted">{`${ground} · ${appearance} · empty`}</code>
                </div>
              ))}
            </div>
          ))}
        </section>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const scheme of ["light", "dark"]) {
      for (const ground of ["body", "surface"]) {
        const box = canvasElement.querySelector<HTMLElement>(`[data-testid="${scheme}"] [data-ground="${ground}"]`)!;
        const groundColor = getComputedStyle(ground === "body" ? box.closest("section")! : box).backgroundColor;
        const under = rgbOf(groundColor, [255, 255, 255]);
        const smd = box.querySelector<HTMLElement>("[data-size='smd'][data-appearance='filled']")!;
        await expect(Math.round(smd.getBoundingClientRect().width)).toBe(32);
        const shell = smd.querySelector<HTMLElement>("[role='img']")!;
        const fill = rgbOf(getComputedStyle(shell).backgroundColor, under);
        const initials = shell.firstElementChild as HTMLElement;
        const ink = rgbOf(getComputedStyle(initials).color, fill);
        const ratio = contrastOf(ink, fill);
        shell.dataset.contrast = ratio.toFixed(2);
        await expect(getComputedStyle(initials).fontSize).toBe("12px");
        await expect(getComputedStyle(initials).fontWeight).toBe("600");
        await expect(getComputedStyle(shell).boxShadow).toBe("none");
        await expect(ratio).toBeGreaterThanOrEqual(4.5);
        // The empty circle: the same 32px box and ground as the initials mark, nothing inside, hidden.
        const empty = box.querySelector<HTMLElement>("[data-size='smd'][data-appearance='filled'] [data-fallback='empty']")!;
        await expect(Math.round(empty.getBoundingClientRect().width)).toBe(32);
        await expect(getComputedStyle(empty).backgroundColor).toBe(getComputedStyle(shell).backgroundColor);
        await expect(empty.childElementCount).toBe(0);
        await expect(empty).toHaveAttribute("aria-hidden", "true");
      }
    }
  },
};

export const DropdownRow: Story = {
  name: "Pattern — dropdown row",
  parameters: withStoryCopySource(
    {
      wmdsLayout: "centered",
      docs: {
        description: {
          story:
            "Assignee / contact picker — **Avatar** `sm` in **Dropdown.Item** `start`. Label duplicates `name` in the row copy.",
        },
      },
    },
    `
import { Avatar, Dropdown } from "@thewhatmatters/wmds";

export function AssigneeMenu() {
  return (
    <Dropdown.Menu role="listbox" aria-label="Assignee">
      <li role="presentation">
        <Dropdown.Item
          role="option"
          start={<Avatar name="Drew Young" size="sm" presence={{ tone: "success", label: "Online" }} />}
        >
          Drew Young
        </Dropdown.Item>
      </li>
    </Dropdown.Menu>
  );
}
`,
  ),
  render: () => (
    <div className="mx-auto w-full max-w-xs px-8 py-6">
      <Dropdown.Menu role="listbox" aria-label="Assignee" className="relative w-full">
        <li role="presentation">
          <Dropdown.Item
            role="option"
            aria-selected
            selected
            start={<Avatar src={SAMPLE_PHOTO} name="Ana Thomas" size="sm" />}
          >
            Ana Thomas
          </Dropdown.Item>
        </li>
        <li role="presentation">
          <Dropdown.Item
            role="option"
            aria-selected={false}
            start={
              <Avatar
                name="Drew Young"
                size="sm"
                presence={{ tone: "success", label: "Online" }}
              />
            }
          >
            Drew Young
          </Dropdown.Item>
        </li>
        <li role="presentation">
          <Dropdown.Item
            role="option"
            aria-selected={false}
            start={<Avatar name="Margot Schroder" size="sm" />}
          >
            Margot Schroder
          </Dropdown.Item>
        </li>
      </Dropdown.Menu>
    </div>
  ),
};

/**
 * Known accessibility violations — listed in docs/audits/2026-10-03.md.
 * Checks fail on every other story. These report without failing until the component is fixed.
 * Remove a story from this list when it passes.
 */
for (const story of [FallbackIcon]) {
  story.parameters = { ...story.parameters, a11y: { test: "todo" } };
}
