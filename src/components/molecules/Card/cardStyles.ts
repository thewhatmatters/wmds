import { backgroundPatternDotGridClasses } from "../../../lib/backgroundPatterns";
import { glassSurfaceFillClasses } from "../../../lib/glassSurface";
import { typographyClass } from "../../../lib/typography";

export const cardShapes = ["flush", "rounded", "pill"] as const;

export type CardShape = (typeof cardShapes)[number];

export const cardVariants = [
  "surface",
  "outlined",
  "muted",
  "ghost",
  "glass",
  "dashed",
  "band",
  "floating",
] as const;

export type CardVariant = (typeof cardVariants)[number];

/**
 * `none` is the layout shell for `Card.Header` / `Card.Body` / `Card.Footer` (it keeps their 16px / 12px room).
 * `bare` is the same card with no room at all: for content that lays itself out (a bento cell, a picture to the edge).
 */
export const cardPaddings = ["none", "bare", "md", "lg"] as const;

export type CardPadding = (typeof cardPaddings)[number];

/** Card structure; surface treatment comes from the selected variant. */
export const cardBaseClasses = "flex w-full flex-col font-sans text-fg";

export const cardOverflowClasses = "overflow-hidden";

/**
 * `pill`: a fixed 28px corner that no theme changes (a floating bar, a short card); the radius knobs inside the
 * card (`--radius-card-*`) are set to match, so a body well or an inset follows the outer corner.
 */
export const cardPillShapeClasses =
  "rounded-[28px] [--radius-card-shell:28px] [--radius-card-body:26px] [--radius-card-band:26px] [--radius-card-inset:22px]";

export const cardShapeClasses: Record<CardShape, string> = {
  flush: "rounded-none",
  rounded: "rounded-[var(--radius-surface-sm)]",
  pill: cardPillShapeClasses,
};

/**
 * Frosted glass: the surface colour at part strength over a blur of whatever sits behind the card
 * (a picture, a video, a canvas). It follows the theme and `tone`, because the tint is the surface
 * token. Knobs: `--card-glass-tint` (how much surface; default 70% in light themes and 88% in dark,
 * from `--card-glass-tint-default`) and `--card-glass-blur` (default 12px). At the defaults the
 * card's primary and muted text keep AA contrast over any backdrop, white to black; lower the tint
 * only over a backdrop you know. Solid surface where the browser has no backdrop filter, and when
 * the visitor asks for reduced transparency.
 */
export const cardGlassClasses = [
  "border border-elevation-edge",
  "shadow-[var(--shadow-soft-card),var(--shadow-inset-highlight)]",
  glassSurfaceFillClasses,
].join(" ");

/**
 * Quiet fill: the page's muted background with a hairline edge and no shadow, so a `surface` panel set inside it
 * (a product screen in a bento cell) stands out from the cell. The edge keeps the card visible on a page whose
 * background is the same colour.
 */
export const cardMutedClasses = "bg-muted-surface border border-border";

/**
 * An empty slot: a dashed `border-control` edge (3:1, a boundary people need to see) on no fill and no shadow,
 * for a place still to be filled ("Pick up to 2 more") beside cards that are filled. Not a control: its text
 * says what fills it, and the action that does is elsewhere.
 */
export const cardDashedClasses =
  "border border-dashed border-border-control bg-transparent text-muted";

/**
 * Header band: the page's muted fill on an emphasized hairline, no shadow. A 52px band holds the title (with its
 * info control and range) and, at its end, supplemental data and controls; **Card.Inset** is the surface panel
 * under it, 6px inside the shell. In light themes the fill is the page colour, so the edge draws the card.
 */
export const cardBandClasses =
  "bg-muted-surface border border-border-emphasized";

/** The band shell's corner (`--radius-card-band`, 14px at the default surface radius). */
export const cardBandShapeClasses: Record<CardShape, string> = {
  flush: "",
  rounded: "rounded-[var(--radius-card-band)]",
  pill: cardPillShapeClasses,
};

/** Band card stack: the band and the insets sit edge to edge (each inset keeps its own 6px bottom margin). */
export const cardBandShellClasses = "min-h-0 overflow-hidden";

/**
 * Floating: the surface over the page and its cards — a bar fixed to the screen's bottom, a panel — with a 1px
 * `border` edge and the floating shadow (`--shadow-floating`, 0 8px 24px), the same as **Popover**.
 */
export const cardFloatingClasses = "bg-surface border border-border shadow-floating";

export const cardEdges = ["shadow", "hairline"] as const;

/** How an `outlined` card shows its edge: `shadow` (default) the theme's soft card shadow; `hairline` a real 1px edge. */
export type CardEdge = (typeof cardEdges)[number];

/**
 * `variant="outlined"` + `edge="hairline"`: a real 1px `border` edge (it prints, and two cards side by side never
 * double it) with the theme's lift under it (`--shadow-soft-card-lift`: the soft shadow, none in kits whose soft
 * shadow is the edge itself), as **Popover** has a border under its shadow.
 */
const cardOutlinedHairlineEdgeClasses = "border border-border shadow-[var(--shadow-soft-card-lift,var(--shadow-soft-card))]";

export const cardOutlinedHairlineClasses = {
  /** A simple card (`padding` `sm` / `md` / `lg`): the outlined card fill. */
  simple: `bg-card ${cardOutlinedHairlineEdgeClasses}`,
  /** A layout or bare card: the layout surface. */
  layout: `bg-surface ${cardOutlinedHairlineEdgeClasses}`,
} as const;

export const cardVariantClasses: Record<CardVariant, string> = {
  surface: "bg-surface",
  outlined: "bg-card shadow-soft-card",
  muted: cardMutedClasses,
  ghost: "bg-transparent",
  glass: cardGlassClasses,
  dashed: cardDashedClasses,
  band: cardBandClasses,
  floating: cardFloatingClasses,
};

export const cardLayoutVariantClasses: Record<CardVariant, string> = {
  surface: "bg-surface shadow-soft-card",
  outlined: "bg-surface shadow-soft-card",
  muted: cardMutedClasses,
  ghost: "bg-transparent",
  glass: cardGlassClasses,
  dashed: cardDashedClasses,
  band: cardBandClasses,
  floating: cardFloatingClasses,
};

export const cardRootPaddingClasses: Record<CardPadding, string> = {
  none: "",
  bare: "",
  md: "p-4",
  lg: "p-6",
};

/**
 * Layout shell stack — gap only for vertical pad (see top/bottom helpers).
 * `min-h-0 overflow-hidden` lets a pinned root height constrain **Card.Body** so
 * Header/Footer stay put and Body can scroll. Content-sized cards still grow with
 * their children (`height: auto`); overflow clips only overflowing descendants.
 */
export const cardLayoutShellClasses = "min-h-0 gap-3 overflow-hidden";

/** `padding="bare"`: the layout card's surface and shape with no section room (no pad, no gap between parts). */
export const cardBareShellClasses = "min-h-0 overflow-hidden";

/**
 * Layout shell top pad — the knob `--card-inset-block` (default 16px) above **Card.Header**; 2px when Header is
 * omitted. The same knob is the bottom pad over **Card.Footer** and the edge **Card.Media** cuts through, so a card
 * can set its top and bottom room apart from its sides (`--card-inset`): `[--card-inset-block:1.25rem]
 * xl:[--card-inset-block:1.5rem]`.
 */
export function cardLayoutShellTopClasses(hasHeader = true): string {
  return hasHeader ? "pt-[var(--card-inset-block,1rem)]" : "pt-[2px]";
}

export function cardLayoutShellBottomClasses(
  bodyTerminal = false,
  flush = false,
): string {
  if (flush) return "pb-0";
  return bodyTerminal ? "pb-[2px]" : "pb-[var(--card-inset-block,1rem)]";
}

/**
 * Horizontal inset for header/footer on the layout shell — the knob `--card-inset` (default 16px), set on the
 * **Card** root. **Card.Body** occupants and **Card.Media** (`--card-media-inset`, which a `divided` **Stat.Group**
 * reads) follow it, so a card's title, its body and a metric row across its top share one inset.
 */
export const cardLayoutSectionInsetXClasses = "px-[var(--card-inset,1rem)]";

/** Body gutter — 2px from the card shell edge; slot is full width inside. */
export const cardLayoutBodyGutterClasses = "px-[2px]";

/**
 * Body occupant horizontal pad — `--card-inset` less the 2px Body gutter (14px by default), so its edges align
 * with Header/Footer.
 */
export const cardLayoutBodyOccupantInsetXClasses =
  "px-[calc(var(--card-inset,1rem)_-_2px)]";

/**
 * Body occupant vertical pad — 16px literal (not rem-scaled).
 * Pair with {@link cardLayoutBodyOccupantInsetXClasses} + well classes on the occupant shell.
 */
export const cardLayoutBodyOccupantPadYClasses = "py-[16px]";

export const cardLayoutShellShapeClasses: Record<CardShape, string> = {
  flush: "",
  rounded: "rounded-[var(--radius-card-shell)]",
  pill: cardPillShapeClasses,
};

/** Header row — start | end. Occupants decide what lands in each slot. */
export const cardLayoutHeaderRowClasses =
  "flex items-start justify-between gap-3";

export const cardLayoutHeaderClasses = [
  cardLayoutSectionInsetXClasses,
  "shrink-0",
  cardLayoutHeaderRowClasses,
].join(" ");

/** Title + subtitle sit as one block — no flex gap; type leading is snug. */
export const cardLayoutHeaderStartClasses =
  "flex min-w-0 flex-1 flex-col gap-0";

/** Trailing slot — `ml-auto` keeps kebab / actions on the right when `start` is absent. */
export const cardLayoutHeaderEndClasses =
  "ml-auto flex shrink-0 items-center gap-2";

/** Body slot — full width inside 2px shell gutter; transparent. Occupant paint dictates the region. */
export const cardLayoutBodyWellClasses = [
  cardLayoutBodyGutterClasses,
  "flex min-h-0 w-full flex-col",
].join(" ");

/**
 * Body between Header and Footer — consumes remaining shell height and scrolls.
 * Applied whenever layout Body is not terminal. Content-sized shells still size to
 * content (no scrollbar until the root height is pinned via layout `className`).
 */
export const cardLayoutScrollBodyClasses = "min-h-0 flex-1 overflow-y-auto";

/** Terminal Body fills stretched cards; its single occupant consumes the remaining Body region. */
export const cardLayoutTerminalBodyClasses =
  "flex-1 [&>*]:min-h-0 [&>*]:flex-1";

/** Opt-in muted body fill for occupants — e.g. `className={cardBodyWellClasses}` on content inside `Card.Body`. */
export const cardBodyWellClasses = "bg-body p-0.5";

/**
 * Inset body well — page-floor gray (`bg-body`) + concentric radius inside the Body gutter.
 * Shell radius (16px) − 2px gutter → body radius (14px). See **Components/Card/Card** docs.
 */
export const cardLayoutBodyOccupantRadiusClasses =
  "rounded-[var(--radius-card-body)]";

export const cardLayoutBodyOccupantWellClasses = `${cardLayoutBodyOccupantRadiusClasses} bg-body`;

/**
 * Inset body well with dot-grid texture — same concentric radius + page-floor base as well;
 * dots add chart-canvas depth without a solid fill change.
 */
export const cardLayoutBodyOccupantDotGridWellClasses = [
  cardLayoutBodyOccupantRadiusClasses,
  backgroundPatternDotGridClasses,
].join(" ");

export const cardLayoutFooterClasses = [
  cardLayoutSectionInsetXClasses,
  "flex shrink-0 items-center justify-between gap-3",
].join(" ");

/** Simple padded cards — flat sections with dividers (legacy when padding md/lg + sections). */
export const cardSectionPaddingClasses: Record<
  CardPadding,
  { header: string; body: string; footer: string }
> = {
  none: {
    header: cardLayoutHeaderClasses,
    body: cardLayoutBodyWellClasses,
    footer: cardLayoutFooterClasses,
  },
  bare: {
    header: cardLayoutHeaderClasses,
    body: "flex min-h-0 w-full flex-col",
    footer: cardLayoutFooterClasses,
  },
  md: {
    header: `${cardLayoutHeaderRowClasses} border-b border-border px-4 pb-3 pt-4`,
    body: "px-4 py-3",
    footer:
      "flex items-center justify-between gap-4 border-t border-border px-4 py-3",
  },
  lg: {
    header: `${cardLayoutHeaderRowClasses} border-b border-border px-6 pb-4 pt-6`,
    body: "px-6 py-4",
    footer:
      "flex items-center justify-between gap-4 border-t border-border px-6 py-4",
  },
};

export const cardMediaBleeds = ["edges", "end"] as const;

/** `edges`: the media fills the card's width. `end`: it starts at the card's text inset and runs off the end edge. */
export type CardMediaBleed = (typeof cardMediaBleeds)[number];

/**
 * **Card.Media** reaches the card's edges through the card's own padding (first child: the top edge too; last
 * child: the bottom edge), and the card's rounded, clipped shell cuts it. `--card-media-inset` is the card's text
 * inset, where `bleed="end"` starts. In a layout card (`padding="none"`) it is `--card-inset`, and the space under
 * a media block with a part after it is the knob `--card-media-gap` (default 12px, the card's own gap).
 */
export const cardMediaPaddingClasses: Record<CardPadding, string> = {
  none: "first:-mt-[var(--card-inset-block,1rem)] last:-mb-[var(--card-inset-block,1rem)] [--card-media-inset:var(--card-inset,1rem)] [&:not(:last-child)]:mb-[calc(var(--card-media-gap,0.75rem)_-_0.75rem)]",
  bare: "[--card-media-inset:var(--card-inset,1.5rem)]",
  md: "-mx-4 first:-mt-4 last:-mb-4 [--card-media-inset:1rem]",
  lg: "-mx-6 first:-mt-6 last:-mb-6 [--card-media-inset:1.5rem]",
};

/** As the last child of a card stretched in a row, it sinks to the bottom edge, so a row of cards ends level. */
export const cardMediaClasses =
  "[&:last-child:not(:first-child)]:mt-auto relative min-w-0 shrink-0 overflow-hidden [&>img]:block [&>img]:size-full [&>img]:object-cover [&>video]:block [&>video]:size-full [&>video]:object-cover";

export const cardMediaBleedClasses: Record<CardMediaBleed, string> = {
  edges: "",
  end: "ps-[var(--card-media-inset)]",
};

/** Fades the media's bottom into the card's own fill (a mask, so it works on any fill and in any theme). */
export const cardMediaFadeClasses =
  "[mask-image:linear-gradient(to_bottom,black_55%,transparent)]";

export const cardTitleClasses = `${typographyClass("subheading")} leading-snug`;

export const cardSubtitleClasses = `${typographyClass("caption")} leading-snug text-muted`;

export const cardBodyTextClasses = typographyClass("body");

/** Street + city/state/ZIP — one block; same tight stack as header title + subtitle. */
export const cardAddressClasses = `${typographyClass("body")} flex flex-col gap-0 leading-snug`;

export const cardDividerClasses = "m-0 border-0 border-t border-border";

/** `slot` is the composition well. `terminal` is a dark embed frame — not the `bodyTerminal` density flag. */
export const cardBodyVariants = ["slot", "terminal"] as const;

export type CardBodyVariant = (typeof cardBodyVariants)[number];

export const cardTerminalHeights = ["sm", "md", "lg", "fill"] as const;

export type CardTerminalHeight = (typeof cardTerminalHeights)[number];

export const cardTerminalStates = ["ready", "loading", "disconnected"] as const;

export type CardTerminalState = (typeof cardTerminalStates)[number];

/** Dark in both page themes — `data-theme="dark"` on the frame swaps the existing tokens. */
export const cardTerminalFrameClasses =
  "flex min-h-0 w-full flex-col overflow-hidden bg-surface text-fg";

export const cardTerminalHeightClasses: Record<CardTerminalHeight, string> = {
  sm: "h-40",
  md: "h-64",
  lg: "h-96",
  fill: "min-h-40 flex-1",
};

export const cardTerminalBarClasses =
  "flex h-9 shrink-0 items-center gap-2 border-b border-border px-3";

export const cardTerminalTitleClasses = `${typographyClass("ui-label")} min-w-0 flex-1 truncate`;

export const cardTerminalStageClasses = "flex min-h-0 flex-1 flex-col";

export const cardTerminalFrameElementClasses =
  "min-h-0 w-full flex-1 border-0 bg-surface";

export const cardTerminalMessageClasses = `${typographyClass("caption")} px-3 py-4 text-muted`;

/**
 * Band header: at least 52px, 16px sides on phones and 20px from `md`. Laid out on the header's own width. Below
 * 40rem a wrapping row: the title group and `end` share the first line while the title keeps at least 8rem, else
 * `end` moves to a line of its own under the title (still at the end); then the range, then the supplemental data.
 * From 40rem a grid: the range joins the title line and the supplemental data takes a line under it; from 64rem
 * everything is one line. A part that is left out leaves no space.
 *
 * The content starts at the top, 12px down (8px under it): the 28px title row then puts a one-line title's text 16px
 * from the band's top whatever the band holds, so every title in a row of cards — or a page of lone cards — shares
 * its y. A one-line band is still 52px with its title centred.
 */
export const cardBandHeaderClasses =
  "@container/card-band flex min-h-13 shrink-0 flex-col justify-start px-4 pt-3 pb-2 md:px-5";

export const cardBandHeaderGridClasses = [
  "flex flex-wrap items-start gap-x-4 gap-y-2",
  "@min-[40rem]/card-band:grid @min-[40rem]/card-band:items-center @min-[40rem]/card-band:gap-0",
  "@min-[40rem]/card-band:grid-cols-[fit-content(60%)_minmax(0,1fr)_auto]",
  "@min-[64rem]/card-band:grid-cols-[fit-content(50%)_minmax(0,1fr)_auto_auto]",
].join(" ");

/**
 * Title group: the heading and its info control in one line of text, so the info control follows the title's last
 * word 6px after it, wrapped or not, and never takes a line of its own (the group does not wrap where the heading
 * meets the control; the heading wraps inside itself). The group is 4px taller than its text above and below
 * (`py-1`), with or without info or `end`, so the row is 28px — the height of the info control and of a 28px `end`
 * control — and every title sits at the same y. The heading and the range wrap at any width and never truncate; only
 * a word longer than its line breaks. From 40rem the title column is at most 60% of the band (50% from 64rem), so a
 * long title leaves the range room to wrap beside it. The range (from 40rem) and `end` hold to the first line.
 */
export const cardBandTitleGroupClasses =
  "order-1 col-start-1 row-start-1 min-w-0 flex-[1_1_8rem] py-1";

/** The title group with a title: one inline flow on the label line, no break between the heading and its control. */
export const cardBandTitleFlowClasses = "block type-label whitespace-nowrap";

/** The title group without a title (`start` content and info): side by side. */
export const cardBandTitleSlotClasses = "flex items-start gap-1.5";

/** Added to the heading of a plain (non-band) header row that holds info, so its first line centres on the control. */
export const cardBandTitleControlRowClasses = "py-1";

/** The range from 40rem, beside the title: 4px down, so it shares the title's line. */
export const cardBandMetaRowClasses = "@min-[40rem]/card-band:mt-1";

export const cardBandTitleClasses =
  "min-w-0 type-label text-fg [overflow-wrap:anywhere]";

/** The band heading: inline, so the info control can follow its last line; it wraps inside itself. */
export const cardBandTitleInlineClasses = "inline whitespace-normal";

/**
 * A band heading with info: its last line ends in 34px of room (the 6px gap and the 28px button), so the line
 * breaker carries the last word — or the last piece of a word too long for a line — onto the line with the button,
 * and never breaks between them.
 */
export const cardBandTitleInfoRoomClasses = "pe-[2.125rem]";

/**
 * The same room as a box after the last letter of a long last word ({@link splitLongTitleEnd}), on one line with that
 * letter. WebKit leaves a heading's own end padding out when it breaks inside a word: the word filled the line and the
 * button dropped to the next one alone. A box, not padding on the letter: in a right-to-left card it goes to the left of
 * an English word, where the button is.
 */
export const cardBandTitleLongEndRoomClasses = "inline-block w-[2.125rem]";

/**
 * The info control after the band heading, drawn over the room the heading keeps for it (6px after the last word)
 * on a box the height of the line (20px), so the 28px button (centred on it, 4px over above and below, inside the
 * group's padding) never makes the line taller.
 */
export const cardBandInfoClasses = "-ms-7 inline-flex h-5 w-7 items-center align-top";

/** The header row's range: 2px under the title (the row gap is 8px), and beside it from 40rem. */
export const cardBandMetaClasses = [
  "order-3 col-span-2 col-start-1 row-start-2 -mt-1.5 min-w-0 basis-full type-supporting text-muted [overflow-wrap:anywhere]",
  "@min-[40rem]/card-band:col-span-1 @min-[40rem]/card-band:col-start-2 @min-[40rem]/card-band:row-start-1",
  "@min-[40rem]/card-band:ms-2 @min-[40rem]/card-band:self-start",
].join(" ");

/** The header's 28px info button takes taps in a 44px square on a touch screen (an invisible layer; the circle stays). */
export const cardHeaderInfoTapAreaClasses =
  "relative pointer-coarse:after:absolute pointer-coarse:after:-inset-2 pointer-coarse:after:content-['']";

/** The title group in a plain (non-band) header. */
export const cardHeaderTitleGroupClasses = "flex min-w-0 items-start gap-1.5";

/** The range in a plain (non-band) header, under the title. */
export const cardHeaderMetaClasses =
  "mt-0.5 min-w-0 type-supporting text-muted [overflow-wrap:anywhere]";

export const cardBandAsideClasses = [
  "order-4 col-span-2 col-start-1 row-start-3 flex min-w-0 basis-full flex-wrap items-center gap-x-4 gap-y-2 type-supporting text-muted",
  "@min-[40rem]/card-band:col-span-3 @min-[40rem]/card-band:row-start-2 @min-[40rem]/card-band:mt-2",
  "@min-[64rem]/card-band:col-span-1 @min-[64rem]/card-band:col-start-3 @min-[64rem]/card-band:row-start-1",
  "@min-[64rem]/card-band:mt-0 @min-[64rem]/card-band:ms-4 @min-[64rem]/card-band:justify-end",
].join(" ");

/**
 * `end`: hidden when what it holds renders nothing (a control left out for this person), so no slot is kept. It is the 28px title row: a taller control (a 36px or 44px button) is centred on it and reaches into the band's
 * padding instead of making the band taller, so the title keeps its y. A control with no fill at rest at the end of
 * the slot (a ghost **Button** xs–md, a **MoreMenu** text trigger, a ghost **IconButton**) moves out by its own
 * inline padding, less the gap between the band's padding and the inset's content (27px from the card's edge: the
 * inset's 6px margin, 1px border and 20px padding), so its words or glyph end on the inset content's edge — the
 * label over the figures under it. Its hover fill and focus ring stay inside the card. A filled or outlined control
 * (a **SegmentedControl**, a secondary button) keeps its box at the band's padding. A **SegmentedControl** that
 * stacks its segments (`data-fit="stacked"`, large text on a phone) takes the band's width and its own height.
 */
export const cardBandEndClasses = [
  "order-2 col-start-2 row-start-1 ms-auto flex h-7 max-w-full shrink-0 items-center gap-2 self-start empty:!hidden",
  "has-[[data-fit=stacked]]:h-auto has-[[data-fit=stacked]]:w-full",
  "[--card-band-end-edge:0.6875rem] md:[--card-band-end-edge:0.4375rem]",
  "[&>:last-child:is([data-role=ghost][data-size=xs]:not([data-pattern]),:has(>[aria-haspopup=menu][data-role=ghost][data-size=xs]:not([data-pattern])))]:[--card-band-trail:0.875rem]",
  "[&>:last-child:is([data-role=ghost][data-size=sm]:not([data-pattern]),:has(>[aria-haspopup=menu][data-role=ghost][data-size=sm]:not([data-pattern])))]:[--card-band-trail:1rem]",
  "[&>:last-child:is([data-role=ghost][data-size=md]:not([data-pattern]),:has(>[aria-haspopup=menu][data-role=ghost][data-size=md]:not([data-pattern])))]:[--card-band-trail:1.25rem]",
  "[&>:last-child:is([data-role=ghost][data-size=xs][data-pattern=icon],:has(>[aria-haspopup=menu][data-role=ghost][data-size=xs][data-pattern=icon]))]:[--card-band-trail:0.4375rem]",
  "[&>:last-child:is([data-role=ghost][data-size=sm][data-pattern=icon],:has(>[aria-haspopup=menu][data-role=ghost][data-size=sm][data-pattern=icon]))]:[--card-band-trail:0.625rem]",
  "[&>:last-child:is([data-role=ghost][data-size=md][data-pattern=icon],:has(>[aria-haspopup=menu][data-role=ghost][data-size=md][data-pattern=icon]))]:[--card-band-trail:0.875rem]",
  "[&>:last-child]:me-[calc(var(--card-band-end-edge)-var(--card-band-trail,var(--card-band-end-edge)))]",
  "@min-[40rem]/card-band:col-start-3 @min-[40rem]/card-band:ms-4",
  "@min-[64rem]/card-band:col-start-4",
].join(" ");

export const cardGroupBreakpoints = ["base", "md", "lg", "xl"] as const;

export type CardGroupBreakpoint = (typeof cardGroupBreakpoints)[number];

/** **Card.Group** columns: one number, or one per breakpoint (each left out takes the one below). */
export type CardGroupColumns =
  number | Partial<Record<CardGroupBreakpoint, number>>;

/** One column on phones, two from `md`, three from `lg`. */
export const cardGroupDefaultColumns = {
  base: 1,
  md: 2,
  lg: 3,
} as const satisfies CardGroupColumns;

/** Columns per breakpoint, each left out taking the one below; at least 1, whole. */
export function cardGroupResolveColumns(
  columns: CardGroupColumns = cardGroupDefaultColumns,
): Record<CardGroupBreakpoint, number> {
  const byBreakpoint: Partial<Record<CardGroupBreakpoint, number>> =
    typeof columns === "number" ? { base: columns } : columns;
  let current = 1;
  const resolved = {} as Record<CardGroupBreakpoint, number>;
  for (const breakpoint of cardGroupBreakpoints) {
    const value = byBreakpoint[breakpoint];
    if (value != null && Number.isFinite(value))
      current = Math.max(1, Math.round(value));
    resolved[breakpoint] = current;
  }
  return resolved;
}

/**
 * **Card.Group**: a grid of cards on the page grid's gutter. Every card takes two row tracks — the band and the
 * panel under it — so a band card (a subgrid of those two tracks) shares its band height with the tallest band in
 * its visual row, and its panel with the tallest panel. CSS only: the server render is already aligned.
 */
export const cardGroupClasses = [
  "grid w-full min-w-0 gap-x-[var(--grid-column-gap,1.5rem)] gap-y-[var(--card-group-row-gap,1.5rem)]",
  "grid-cols-[repeat(var(--card-group-cols),minmax(0,1fr))] md:grid-cols-[repeat(var(--card-group-cols-md),minmax(0,1fr))]",
  "lg:grid-cols-[repeat(var(--card-group-cols-lg),minmax(0,1fr))] xl:grid-cols-[repeat(var(--card-group-cols-xl),minmax(0,1fr))]",
].join(" ");

/**
 * A band card in a **Card.Group**: the band and the panel on the group's two row tracks, no gap between them. The
 * band's content sits at its top, so titles in a row share their first line and a shorter band's room falls under it.
 */
export const cardGroupBandClasses =
  "row-span-2 grid grid-rows-subgrid gap-y-0 font-sans text-fg w-full [&>[data-card-band-header]]:justify-start";

/** Any other card in a **Card.Group**: both row tracks, laid out as it is alone. */
export const cardGroupItemClasses = "row-span-2";

export const cardInsetPaddings = ["md", "none"] as const;

export type CardInsetPadding = (typeof cardInsetPaddings)[number];

/** **Card.Inset**: the surface panel 6px inside a band card's sides and bottom, on the emphasized hairline. */
export const cardInsetClasses =
  "mx-1.5 mb-1.5 flex min-w-0 flex-col overflow-hidden rounded-[var(--radius-card-inset)] border border-border-emphasized bg-surface";

export const cardInsetPaddingClasses: Record<CardInsetPadding, string> = {
  md: "px-5 pb-4 pt-5",
  none: "",
};
