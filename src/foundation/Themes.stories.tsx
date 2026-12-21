import type { Meta, StoryObj } from "@storybook/react-vite";
import { Avatar } from "../components/atoms/Avatar/Avatar";
import { Badge } from "../components/atoms/Badge/Badge";
import { Button } from "../components/atoms/Button/Button";
import { Card, cardSubtitleClasses, cardTitleClasses } from "../components/molecules/Card/Card";
import { Chip } from "../components/molecules/Chip/Chip";
import { PriceList } from "../components/molecules/PriceList/PriceList";
import { Stat } from "../components/molecules/Stat/Stat";
import { Chart } from "../components/organisms/Chart/Chart";
import { storyMetaDocsDefaults } from "../lib/storyCopySource";
import { typographyClass } from "../lib/typography";
import { KitPageSpecimen } from "./KitPageSpecimen";

const meta = {
  title: "Foundations/Themes",
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        component: `
A theme is one \`data-theme\` value on \`<html>\` or on any wrapper (the roles mixed from others are worked out again on that wrapper). Every theme uses the same role names in **\`src/theme/colors.css\`**, so every component re-skins with no \`className\`.

| \`data-theme\` | Scheme | What it is |
|---|---|---|
| none / \`light\` | light | The WMDS default. |
| \`dark\` | dark | The same roles, dark values. |
| \`soft\` | light | Warm paper. |
| \`paper\` | light | Soft's warm paper, display steps in Geist Serif at 400, and a dark card (\`Card tone=\"inverse\"\`) in the warm ink, not the navy. PitchKit kit theme **Paper**. |
| \`studio\` | dark | Deep ink page, filled cards with no stroke and a 20px corner, one amber for actions, marks and the field (\`Card tone="field"\` is the amber rates card, with an ink button). Display steps set tight (\`--font-display-tracking: -0.03em\`). Takes every dark value it does not set (status, chart, shadows, hovers). |
| \`report\` | light | Flat white page, square surfaces ruled by a hairline instead of a shadow, ink actions, one red accent (\`--color-brand\`, \`--color-chart-categorical-1\`). Display steps in Geist Mono at regular weight. |
| \`pitchkit\` | light | The default PitchKit kit: the WMDS light page and ink (\`#404040\` muted), white cards on a 1px hairline with no shadow and a 20px corner, the slate primary for actions, bars and chart marks (\`--color-brand\`, \`--color-chart-categorical-1\`), display steps in Geist Serif at 400. Light only. |

A kit theme is a fixed look the app picks; it does not follow the viewer's light or dark setting. The Storybook **Theme** toolbar switches every story between them.
        `.trim(),
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const themes = [
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
  { id: "soft", label: "Soft" },
  { id: "paper", label: "Paper" },
  { id: "studio", label: "Studio" },
  { id: "report", label: "Report" },
  { id: "pitchkit", label: "Pitchkit" },
] as const;

type ThemeId = (typeof themes)[number]["id"];

/** One kit column (intro, numbers, audience, a past brand, rates) under one theme. */
export function ThemeSpecimen({ theme, label }: { theme: ThemeId; label: string }) {
  return (
    <section
      data-theme={theme}
      aria-label={`${label} theme`}
      className="flex min-w-0 flex-col gap-6 bg-body p-6 text-fg"
    >
      <p className={typographyClass("eyebrow")}>{label}</p>
      <div className="flex items-center gap-3">
        <Avatar name="Noor Haddad" size="md" />
        <div className="min-w-0">
          <p className={typographyClass("ui-label")}>Noor Haddad</p>
          <p className={`${typographyClass("caption")} text-muted`}>@sample.noor.eats · Austin, Texas</p>
        </div>
      </div>
      <p className="type-display-3 text-muted">
        A typical Reel reaches <strong className="text-fg">11.2K people</strong>, and{" "}
        <strong className="text-fg">71%</strong> of them don&apos;t follow yet.
      </p>
      <Stat.Group columns={2}>
        <Stat size="sm" label="Followers" value="18.4K" />
        <Stat size="sm" label="Engagement" value="6.1%" />
      </Stat.Group>
      <Card>
        <Card.Header
          start={
            <div>
              <h3 className={cardTitleClasses}>Audience</h3>
              <p className={cardSubtitleClasses}>Top cities</p>
            </div>
          }
        />
        <Card.Body>
          <div className="px-3.5 py-4">
            <Chart.RankedBars
              aria-label="Top cities"
              items={[
                { label: "Austin", value: 38 },
                { label: "San Antonio", value: 9 },
                { label: "Houston", value: 7 },
              ]}
            />
          </div>
        </Card.Body>
      </Card>
      <Card padding="md">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className={cardTitleClasses}>Barton Bean Roasters</h3>
          <Chip readOnly size="sm">
            2.6K views per frame · 140 code redemptions
          </Chip>
          <Badge emphasis="muted">Jun 2026</Badge>
        </div>
      </Card>
      <Card
        padding="md"
        tone={theme === "studio" ? "field" : theme === "paper" ? "inverse" : "default"}
        className={theme === "report" ? "border-t-[3px] border-brand" : undefined}
      >
        <div className="flex flex-col gap-4">
          <h3 className={cardTitleClasses}>Rates</h3>
          <PriceList aria-label={`Rates, ${label}`}>
            <PriceList.Item name="Reel" note="Up to 60 seconds" price="$400–$500" />
            <PriceList.Item name="Story set" note="3 frames" price="$150–$180" />
          </PriceList>
          <Button role="primary">Work with Noor</Button>
        </div>
      </Card>
    </section>
  );
}

export const AllThemes: Story = {
  name: "Reference — every theme",
  render: () => (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {themes.map((t) => (
        <ThemeSpecimen key={t.id} theme={t.id} label={t.label} />
      ))}
    </div>
  ),
};

export const Studio: Story = {
  name: "Reference — Studio",
  render: () => (
    <div className="max-w-md">
      <ThemeSpecimen theme="studio" label="Studio" />
    </div>
  ),
};

export const Report: Story = {
  name: "Reference — Report",
  render: () => (
    <div className="max-w-md">
      <ThemeSpecimen theme="report" label="Report" />
    </div>
  ),
};

export const Pitchkit: Story = {
  name: "Reference — Pitchkit kit page",
  parameters: {
    wmdsLayout: "fullscreen",
    docs: {
      description: {
        story:
          "A sample public kit in the default **Pitchkit** theme: one column on a phone, a 360px column beside the rest from 64rem. The kit sentence's second half is `text-muted` (#404040).",
      },
    },
  },
  render: () => <KitPageSpecimen theme="pitchkit" label="Pitchkit" />,
};

export const PitchkitBesidePaper: Story = {
  name: "Reference — Pitchkit beside Paper",
  parameters: {
    wmdsLayout: "fullscreen",
    docs: { description: { story: "The same sample kit in **Pitchkit** and **Paper**, side by side from lg, stacked below." } },
  },
  render: () => (
    <div className="grid lg:grid-cols-2">
      <KitPageSpecimen theme="pitchkit" label="Pitchkit" />
      <KitPageSpecimen theme="paper" label="Paper" />
    </div>
  ),
};
