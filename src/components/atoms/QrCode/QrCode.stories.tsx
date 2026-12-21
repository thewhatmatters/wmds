import type { Meta, StoryObj } from "@storybook/react-vite";
import { Download } from "lucide-react";
import { Button } from "../Button/Button";
import { storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";
import { typographyClass } from "../../../lib/typography";
import { QrCode, qrCodeSvgMarkup, type QrCodeModules } from "./QrCode";
import { qrSampleLong, qrSampleShort } from "./qrCodeSamples";

const meta = {
  title: "Components/QrCode",
  component: QrCode,
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  argTypes: {
    modules: { control: false },
    size: { control: { type: "number", min: 64, max: 480, step: 8 } },
    quietZone: { control: { type: "number", min: 2, max: 8, step: 1 } },
  },
  args: {
    modules: qrSampleShort,
    label: "QR code for your kit link, pitchkit.so/maya",
    size: 160,
    quietZone: 4,
  },
  parameters: {
    wmdsLayout: "centered",
    docs: {
      description: {
        component: `
## Usage

A QR code drawn from a module matrix — dark modules on white with a quiet zone, **whatever the theme**, so a camera reads it on a dark page. WMDS draws; the app encodes. Pass the matrix your QR encoder returns (\`true\` for a dark module, without its own margin).

| Pattern | Props |
|---------|--------|
| **Code** | \`modules\` — \`boolean[][]\`, rows of modules |
| **Name** | \`label\` — what it opens: "QR code for your kit link, pitchkit.so/maya" |
| **Size** | \`size\` — CSS pixels, quiet zone included (default 160); \`"fill"\` takes the container's width |
| **Quiet zone** | \`quietZone\` — modules of white around the code (default 4) |
| **Save as a picture** | \`qrCodeSvgMarkup(modules, { size, quietZone, title })\` — the same drawing as SVG text, to draw on a canvas and export a PNG |

## Anatomy

\`\`\`
QrCode (svg, role="img", named by label)
├── rect — the white field, quiet zone included
└── path — every dark module, black
\`\`\`

## Best practices

- **Do** put the link it opens in text beside it, so people without a camera can use it.
- **Do** keep it at 2 px a module or more: 160 px holds a 37-module code with its quiet zone.
- **Do** keep the quiet zone at 4 modules; never under 2.
- **Don't** colour it with \`className\` or put a logo over it — \`className\` is layout only, and the colours are fixed so it scans.
- **Don't** encode in the browser bundle of a page that doesn't show the code; encode where the link is known.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof QrCode>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Story-only: draw the SVG on a canvas and download a PNG. Mirrors the Show code below. */
async function savePng(modules: QrCodeModules, fileName: string) {
  const size = 1024;
  const svg = qrCodeSvgMarkup(modules, { size });
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  canvas.getContext("2d")?.drawImage(image, 0, 0, size, size);
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = fileName;
  link.click();
}

function ShareQr({ modules, displayUrl }: { modules: QrCodeModules; displayUrl: string }) {
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-3">
      <QrCode modules={modules} label={`QR code for your kit link, ${displayUrl}`} size={176} />
      <p className={typographyClass("caption")}>{displayUrl}</p>
      <Button role="secondary" size="sm" icon={<Download />} onClick={() => void savePng(modules, "kit-qr.png")}>
        Save
      </Button>
    </div>
  );
}

export const ShareKit: Story = {
  name: "Pattern — share QR with save",
  render: () => <ShareQr modules={qrSampleShort} displayUrl="pitchkit.so/maya" />,
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "The QR block in a share popover: the code, the link it opens in text under it, and Save, which draws the same code on a canvas and downloads a PNG. The app encodes the link (any QR encoder) and passes the matrix. Switch the toolbar theme to dark: the code stays dark on white.",
        },
      },
    },
    `
"use client";

import { Download } from "lucide-react";
import { Button, QrCode, qrCodeSvgMarkup } from "@thewhatmatters/wmds";

export interface ShareQrProps {
  /** The encoded kit link: rows of modules, true for dark, from your QR encoder. */
  modules: boolean[][];
  /** The link without the scheme, shown under the code: "pitchkit.so/maya". */
  displayUrl: string;
}

async function savePng(modules: boolean[][], fileName: string) {
  const size = 1024;
  const svg = qrCodeSvgMarkup(modules, { size });
  const image = new Image();
  image.src = \`data:image/svg+xml;charset=utf-8,\${encodeURIComponent(svg)}\`;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  canvas.getContext("2d")?.drawImage(image, 0, 0, size, size);
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = fileName;
  link.click();
}

export function ShareQr({ modules, displayUrl }: ShareQrProps) {
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-3">
      <QrCode modules={modules} label={\`QR code for your kit link, \${displayUrl}\`} size={176} />
      <p className="type-supporting text-muted">{displayUrl}</p>
      <Button role="secondary" size="sm" icon={<Download />} onClick={() => void savePng(modules, "kit-qr.png")}>
        Save
      </Button>
    </div>
  );
}
`,
  ),
};

export const FullScreen: Story = {
  name: "Pattern — full-screen code",
  parameters: withStoryCopySource(
    {
      wmdsLayout: "fullscreen",
      docs: {
        description: {
          story:
            "Shown in person: the code fills a white column up to 360px wide (`size=\"fill\"`), with the person's name and the link under it. The column is white in every theme because a camera reads the code from it.",
        },
      },
    },
    `
import { QrCode } from "@thewhatmatters/wmds";

export interface FullScreenQrProps {
  /** The encoded kit link: rows of modules, true for dark, from your QR encoder. */
  modules: boolean[][];
  name: string;
  displayUrl: string;
}

export function FullScreenQr({ modules, name, displayUrl }: FullScreenQrProps) {
  return (
    <div className="mx-auto flex w-full max-w-[360px] flex-col items-center gap-4 p-6">
      <QrCode modules={modules} label={\`QR code for the kit of \${name}, \${displayUrl}\`} size="fill" />
      <p className="type-heading-4 text-fg">{name}</p>
      <p className="type-supporting text-muted">{displayUrl}</p>
    </div>
  );
}
`,
  ),
  render: () => (
    <div className="mx-auto flex w-full max-w-[360px] flex-col items-center gap-4 p-6">
      <QrCode modules={qrSampleShort} label="QR code for Maya Okafor's kit, pitchkit.so/maya" size="fill" />
      <p className={typographyClass("subheading")}>Maya Okafor</p>
      <p className={typographyClass("caption")}>pitchkit.so/maya</p>
    </div>
  ),
};

export const Sizes: Story = {
  name: "Sizes and module counts",
  parameters: {
    docs: {
      description: {
        story: "A 25-module and a 37-module code at 112, 160 and 224px. Keep 2px a module or more: 112px is the smallest size for a 37-module code with its quiet zone.",
      },
    },
  },
  render: () => (
    <div className="grid grid-cols-3 items-end gap-6">
      {[112, 160, 224].map((size) => (
        <QrCode key={`s${size}`} modules={qrSampleShort} label={`Short code at ${size}px`} size={size} />
      ))}
      {[112, 160, 224].map((size) => (
        <QrCode key={`l${size}`} modules={qrSampleLong} label={`Long code at ${size}px`} size={size} />
      ))}
    </div>
  ),
};

export const OnDarkAndScopedThemes: Story = {
  name: "On dark and scoped themes",
  parameters: {
    docs: {
      description: {
        story: "The same code inside `data-theme=\"dark\"`, `studio` and `report` wrappers. It is dark on white in each.",
      },
    },
  },
  render: () => (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {(["light", "dark", "studio", "report"] as const).map((theme) => (
        <div key={theme} data-theme={theme === "light" ? undefined : theme} className="flex flex-col items-center gap-2 rounded-[var(--radius-surface-sm)] bg-body p-4 text-fg">
          <QrCode modules={qrSampleShort} label={`QR code on the ${theme} theme`} size={120} />
          <span className={typographyClass("caption")}>{theme}</span>
        </div>
      ))}
    </div>
  ),
};
