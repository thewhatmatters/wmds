import { Info } from "lucide-react";
import { Avatar } from "../components/atoms/Avatar/Avatar";
import { Badge } from "../components/atoms/Badge/Badge";
import { Button } from "../components/atoms/Button/Button";
import { IconButton } from "../components/atoms/IconButton/IconButton";
import { Media } from "../components/atoms/Media/Media";
import {
  Card,
  cardLayoutBodyOccupantInsetXClasses,
  cardLayoutBodyOccupantPadYClasses,
  cardSubtitleClasses,
  cardTitleClasses,
} from "../components/molecules/Card/Card";
import { Chip } from "../components/molecules/Chip/Chip";
import { DescriptionList } from "../components/molecules/DescriptionList/DescriptionList";
import { PriceList } from "../components/molecules/PriceList/PriceList";
import { Stat } from "../components/molecules/Stat/Stat";
import { Chart } from "../components/organisms/Chart/Chart";
import { typographyClass } from "../lib/typography";

/**
 * Storybook only: a sample public kit page (PitchKit) under one kit theme, for judging a theme as a whole. Layout from
 * the kit spec: one column on a phone (top line, sentence, stats, profile and rates, audience, posts, brands, checked,
 * contact, footer); from a 64rem container a 360px column beside the rest. Sample data only.
 */
export type KitPageTheme = "pitchkit" | "paper" | "studio" | "report";

const audience = [
  {
    title: "Top cities",
    aside: "Share of viewers",
    items: [
      { label: "Austin", value: 38 },
      { label: "San Antonio", value: 9 },
      { label: "Houston", value: 7 },
    ],
  },
  {
    title: "Age",
    aside: "Share of followers",
    items: [
      { label: "25–34", value: 46 },
      { label: "18–24", value: 24 },
      { label: "35–44", value: 19 },
    ],
  },
  {
    title: "Gender",
    aside: "Share of followers",
    items: [
      { label: "Women", value: 64 },
      { label: "Men", value: 34 },
      { label: "Other", value: 2 },
    ],
  },
  {
    title: "Countries",
    aside: "Share of viewers",
    items: [
      { label: "United States", value: 88 },
      { label: "Mexico", value: 4 },
      { label: "Canada", value: 3 },
    ],
  },
] as const;

const posts = [
  { rank: "01", kind: "Reel", date: "Nov 12", title: "Breakfast tacos, ranked", subtitle: "41.2K views" },
  { rank: "02", kind: "Reel", date: "Oct 30", title: "A $9 lunch on South Congress", subtitle: "28.7K views" },
  { rank: "03", kind: "Carousel", date: "Oct 18", title: "Five patios for October", subtitle: "19.4K views" },
] as const;

const brands = [
  { name: "Barton Bean Roasters", detail: "Story set · Jun 2026" },
  { name: "Cosecha Market", detail: "Reel · Apr 2026" },
  { name: "Eastside Bike Co.", detail: "Reel and stories · Feb 2026" },
] as const;

/** A layout card (its corner is the theme's `--radius-surface`) with the kit's 24px inset. */
function Section({ title, aside, children }: { title?: string; aside?: string; children: React.ReactNode }) {
  return (
    <Card className="[--card-inset:1.5rem]">
      {title ? (
        <Card.Header
          start={
            <div>
              <h2 className={cardTitleClasses}>{title}</h2>
              {aside ? <p className={cardSubtitleClasses}>{aside}</p> : null}
            </div>
          }
        />
      ) : null}
      <Card.Body>
        {/*
          16px from the header's last line to the first row: the card's 12px header-to-body gap plus 4px here.
          The body occupant's own top pad (cardLayoutBodyOccupantPadYClasses, 16px) is only for a headerless body.
        */}
        <div
          className={`flex flex-col gap-4 ${cardLayoutBodyOccupantInsetXClasses} ${title ? "pt-1 pb-[16px]" : cardLayoutBodyOccupantPadYClasses}`}
        >
          {children}
        </div>
      </Card.Body>
    </Card>
  );
}

export function KitPageSpecimen({ theme, label }: { theme: KitPageTheme; label: string }) {
  return (
    // An article, so the cards' headers are not page banners.
    <article data-theme={theme} aria-label={`Sample kit, ${label}`} className="@container min-w-0 bg-body text-fg">
      <div className="mx-auto flex max-w-[1140px] flex-col gap-8 px-4 py-8 @3xl:px-8 @5xl:py-12">
        <div className={`flex flex-wrap justify-between gap-2 ${typographyClass("eyebrow")} text-muted`}>
          <span>Media kit · @sample.noor.eats</span>
          <span>Updated Dec 18, 2026</span>
        </div>

        <div className="grid gap-6 @5xl:grid-cols-[360px_minmax(0,1fr)] @5xl:gap-x-10">
          <p className="type-display-3 @5xl:col-start-2">
            Noor shows Austin where to eat for under $15.{" "}
            <span className="text-muted">
              A typical Reel reaches 11.2K people, and 71% of them don&apos;t follow yet.
            </span>
          </p>

          <Card className="[--card-inset:1.5rem] @5xl:col-start-2">
            <Card.Media>
              <Stat.Group aria-label="Kit numbers" columns={3} variant="divided">
                <Stat
                  size="xl"
                  label="Followers"
                  value="18.4K"
                  context="+1.2K in 30 days"
                  contextTone="success"
                  action={<IconButton size="sm" aria-label="About followers" icon={<Info />} />}
                />
                <Stat
                  size="xl"
                  label="Typical reach"
                  value="11.2K"
                  context="Median of the last 12 Reels"
                  action={<IconButton size="sm" aria-label="About typical reach" icon={<Info />} />}
                />
                <Stat
                  size="xl"
                  label="Engagement"
                  value="6.1%"
                  context="Likes, comments and saves"
                  action={<IconButton size="sm" aria-label="About engagement" icon={<Info />} />}
                />
              </Stat.Group>
            </Card.Media>
          </Card>

          <div
            className="flex flex-col gap-6 @5xl:col-start-1 @5xl:row-[1/span_7] @5xl:self-start"
          >
            <Section>
              <div className="flex items-center gap-3">
                <Avatar name="Noor Haddad" size="lg" />
                <div className="min-w-0">
                  <p className={typographyClass("subheading")}>Noor Haddad</p>
                  <p className={`${typographyClass("caption")} text-muted`}>Austin, Texas · Food and drink</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Chip readOnly size="sm">
                  Cheap eats
                </Chip>
                <Chip readOnly size="sm">
                  Coffee
                </Chip>
                <Chip readOnly size="sm">
                  Patios
                </Chip>
              </div>
              <p className={typographyClass("body")}>
                Short, honest Reels about where Austin eats on a budget. Every price is on screen.
              </p>
            </Section>

            <Section title="Rates" aside="Per post, before usage rights">
              <PriceList aria-label={`Rates, ${label}`}>
                <PriceList.Item name="Reel" note="Up to 60 seconds" price="$400–$500" />
                <PriceList.Item name="Story set" note="3 frames" price="$150–$180" />
                <PriceList.Item name="Carousel" note="Up to 8 slides" price="$300" />
              </PriceList>
              <p className={`${typographyClass("eyebrow")} text-muted`}>Add-ons</p>
              <PriceList aria-label={`Add-ons, ${label}`}>
                <PriceList.Item name="Usage rights" note="30 days" price="$120" />
              </PriceList>
              <p className={`${typographyClass("caption")} text-muted`}>Set by Noor on Dec 1, 2026.</p>
              <Button role="primary" size="lg" className="w-full">
                Work with Noor
              </Button>
            </Section>
          </div>

          <div className="grid gap-5 @xl:grid-cols-2 @5xl:col-start-2">
            {audience.map((panel) => (
              <Section key={panel.title} title={panel.title} aside={panel.aside}>
                <Chart.RankedBars aria-label={`${panel.title}, ${label}`} items={[...panel.items]} />
              </Section>
            ))}
          </div>

          <div className="flex flex-col gap-4 @5xl:col-start-2">
            <h2 className={cardTitleClasses}>Featured posts</h2>
            <ol className="grid grid-cols-3 gap-3 @3xl:gap-5">
              {posts.map((post) => (
                <li key={post.rank} className="flex flex-col gap-3">
                  <div className="relative">
                    <Media alt={post.title} ratio="3/4" radius="md" />
                    <Badge emphasis="outline" mono className="absolute top-3 left-3">
                      {post.rank}
                    </Badge>
                  </div>
                  <div>
                    <p className={typographyClass("ui-label")}>
                      {post.kind} <span className="text-muted">· {post.date}</span>
                    </p>
                    <p className={typographyClass("body")}>{post.title}</p>
                    <p className={`${typographyClass("caption")} text-muted`}>{post.subtitle}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="@5xl:col-start-2">
            <Section title="Brands" aside="Past partners">
              <ul className="divide-y divide-border">
                {brands.map((brand) => (
                  <li key={brand.name} className="flex min-h-14 items-center justify-between gap-4">
                    <span className={typographyClass("ui-label")}>{brand.name}</span>
                    <span className={`${typographyClass("caption")} text-muted`}>{brand.detail}</span>
                  </li>
                ))}
              </ul>
            </Section>
          </div>

          <div className="@5xl:col-start-2">
            <Section title="Checked" aside="What Pitchkit confirmed">
              <DescriptionList>
                <DescriptionList.Item name="Account">Connected Dec 18, 2026</DescriptionList.Item>
                <DescriptionList.Item name="Numbers">From Instagram, last 90 days</DescriptionList.Item>
              </DescriptionList>
            </Section>
          </div>

          <div className="@5xl:col-start-2">
            <Section title="Contact">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-surface-md)] border border-border bg-body px-4 py-3">
                <span className={`${typographyClass("body")} min-w-0 truncate font-mono`}>noor@sample.kit</span>
                <Button role="outline" size="sm">
                  Email
                </Button>
              </div>
            </Section>
          </div>
        </div>

        <div className={`flex flex-wrap justify-between gap-2 ${typographyClass("caption")} text-muted`}>
          <span>Media kit by Pitchkit</span>
          <span>Make your own kit</span>
        </div>
      </div>
    </article>
  );
}
