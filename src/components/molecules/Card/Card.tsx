import {
  Children,
  createContext,
  isValidElement,
  useContext,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { Badge } from "../../atoms/Badge/Badge";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { IconButtonInfoGlyph } from "../../atoms/IconButton/iconButtonGlyphs";
import { Skeleton } from "../../atoms/Skeleton/Skeleton";
import { Tooltip } from "../../atoms/Tooltip/Tooltip";
import { cn } from "../../../lib/cn";
import {
  cardAddressClasses,
  cardBandAsideClasses,
  cardBandClasses,
  cardBandEndClasses,
  cardBandHeaderClasses,
  cardBandHeaderGridClasses,
  cardBandMetaClasses,
  cardBandShapeClasses,
  cardBandShellClasses,
  cardBandTitleClasses,
  cardBandInfoClasses,
  cardBandMetaRowClasses,
  cardBandTitleControlRowClasses,
  cardBandTitleFlowClasses,
  cardBandTitleGroupClasses,
  cardBandTitleInfoRoomClasses,
  cardBandTitleInlineClasses,
  cardBandTitleLongEndRoomClasses,
  cardBandTitleSlotClasses,
  cardHeaderMetaClasses,
  cardHeaderTitleGroupClasses,
  cardBareShellClasses,
  cardBaseClasses,
  cardGroupBandClasses,
  cardGroupClasses,
  cardGroupItemClasses,
  cardGroupResolveColumns,
  cardBodyTextClasses,
  cardBodyWellClasses,
  cardDividerClasses,
  cardInsetClasses,
  cardInsetPaddingClasses,
  cardLayoutBodyOccupantInsetXClasses,
  cardLayoutBodyOccupantPadYClasses,
  cardLayoutBodyOccupantDotGridWellClasses,
  cardLayoutBodyOccupantRadiusClasses,
  cardLayoutBodyOccupantWellClasses,
  cardLayoutHeaderEndClasses,
  cardLayoutHeaderStartClasses,
  cardLayoutShellClasses,
  cardLayoutShellBottomClasses,
  cardLayoutShellTopClasses,
  cardLayoutScrollBodyClasses,
  cardLayoutShellShapeClasses,
  cardLayoutTerminalBodyClasses,
  cardLayoutVariantClasses,
  cardMediaBleedClasses,
  cardMediaClasses,
  cardMediaFadeClasses,
  cardMediaPaddingClasses,
  cardOutlinedHairlineClasses,
  cardOverflowClasses,
  cardRootPaddingClasses,
  cardSectionPaddingClasses,
  cardShapeClasses,
  cardSubtitleClasses,
  cardTerminalBarClasses,
  cardTerminalFrameClasses,
  cardTerminalFrameElementClasses,
  cardTerminalHeightClasses,
  cardTerminalMessageClasses,
  cardTerminalStageClasses,
  cardTerminalTitleClasses,
  cardTitleClasses,
  cardVariantClasses,
  type CardBodyVariant,
  type CardEdge,
  type CardGroupColumns,
  type CardInsetPadding,
  type CardMediaBleed,
  type CardPadding,
  type CardShape,
  type CardTerminalHeight,
  type CardTerminalState,
  type CardVariant,
} from "./cardStyles";
import { splitLongTitleEnd } from "./cardTitleEnd";

export type {
  CardBodyVariant,
  CardEdge,
  CardGroupColumns,
  CardInsetPadding,
  CardMediaBleed,
  CardPadding,
  CardShape,
  CardTerminalHeight,
  CardTerminalState,
  CardVariant,
} from "./cardStyles";
export {
  cardBodyVariants,
  cardEdges,
  cardGroupDefaultColumns,
  cardInsetPaddings,
  cardMediaBleeds,
  cardPaddings,
  cardShapes,
  cardTerminalHeights,
  cardTerminalStates,
  cardVariants,
} from "./cardStyles";

/** Layout-only — not for surface, border, or radius overrides. */
export type CardLayoutClassName = string;

export interface CardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  /**
   * `rounded` (default) — shell + inset well with outer radius/shadow; `flush` when parent owns chrome; `pill` — a
   * fixed 28px corner whatever the theme's surface radius (a floating bar, a short card).
   */
  shape?: CardShape;
  /**
   * Surface treatment: layout cards use soft card elevation. `outlined` is that elevation with no stroke.
   * `muted` is a quiet fill: the page's muted background, a hairline edge and no shadow, so a `surface` panel
   * inside it (a product screen in a bento cell) stands out.
   * `glass` is a frosted pane for a card over a picture, a video or a canvas: the surface colour at part
   * strength over a blur of what's behind it (knobs `--card-glass-tint`, default 70% light / 88% dark, and
   * `--card-glass-blur`), and a solid
   * surface where blur isn't available or the visitor asks for reduced transparency.
   * `dashed` is an empty slot: a dashed `border-control` edge, no fill, no shadow, muted text — a place still to
   * fill ("Pick up to 2 more") beside filled cards. Not a control.
   * `band` is a header band card: the muted fill on an emphasized hairline (14px corners, no shadow), a 52px
   * **Card.Header** band (`title`, `info`, `meta`, `aside`, `end`) and a **Card.Inset** surface panel 6px inside it
   * holding the chart or the table. The band shows the title only: the range and any description go in `info`, the
   * tooltip on the (i) after the title; a legend or short figure in `aside`; controls in `end`.
   */
  variant?: CardVariant;
  /**
   * `variant="outlined"` only: `shadow` (default) the theme's soft card shadow as the edge; `hairline` a real 1px
   * `border` edge with the theme's lift under it.
   */
  edge?: CardEdge;
  /**
   * Root padding. Use `none` with `Card.Header` / `Card.Body` / `Card.Footer` (it keeps 16px above and below and
   * 12px between them). `bare`: the same card with no room at all, for content that lays itself out (a bento
   * cell's own grid, a picture to the card's edge).
   */
  padding?: CardPadding;
  /** Overrides automatic terminal-Body detection. Normally omitted: Body without Footer gets a 2px bottom inset. */
  bodyTerminal?: boolean;
  /** Overrides automatic headerless detection. Normally omitted: Body without Header gets a 2px top inset. */
  headerless?: boolean;
  as?: "div" | "article" | "section";
  /**
   * The card's own colour pair, so a card can stand apart from its section (testimonials, offers):
   * `inverse` (the brand surface, dark roles), `field` (the saturated field colour, flat), or `light` (the
   * light palette, e.g. a paper card on a dark or toned section). Default: the section's own colours.
   * Everything inside re-skins, as in **Band** `tone`.
   */
  tone?: CardTone;
  className?: CardLayoutClassName;
}

export const cardTones = ["default", "inverse", "field", "light"] as const;
export type CardTone = (typeof cardTones)[number];

/** `data-tone` / `data-theme` for a card tone (the same scopes Band uses; `light` is the light palette). */
function cardToneAttributes(tone: CardTone): {
  "data-tone"?: string;
  "data-theme"?: string;
} {
  if (tone === "inverse")
    return { "data-tone": "inverse", "data-theme": "dark" };
  if (tone === "field") return { "data-tone": "field" };
  if (tone === "light") return { "data-theme": "light" };
  return {};
}

export interface CardSectionProps extends HTMLAttributes<HTMLElement> {
  children?: ReactNode;
  className?: CardLayoutClassName;
}

export interface CardBodyProps extends Omit<CardSectionProps, "title"> {
  /**
   * `slot` (default) is the composition well.
   * `terminal` is a dark embed frame. It is not `bodyTerminal`, which only densifies the shell bottom.
   */
  variant?: CardBodyVariant;
  /** Embed URL. Omit while `loading` or `disconnected`. */
  src?: string;
  /** Inline document when there is no `src`. `src` wins when both are set. */
  srcDoc?: string;
  /** Accessible name of the embed. Default `Terminal`. */
  title?: string;
  /** `sm` 160px, `md` 256px, `lg` 384px, `fill` grows in a pinned card. Default `md`. */
  height?: CardTerminalHeight;
  /** Muted **Read only** badge in the frame bar. */
  readOnly?: boolean;
  /** `ready` shows the embed. `loading` is a **Skeleton**. `disconnected` is a status line. */
  state?: CardTerminalState;
  /** Status copy when `state` is `disconnected`. Default `Disconnected`. */
  message?: string;
}

export const cardHeaderTitleElements = ["h2", "h3", "h4", "p"] as const;
export type CardHeaderTitleElement = (typeof cardHeaderTitleElements)[number];

export interface CardHeaderProps extends Omit<CardSectionProps, "title"> {
  /** Start slot — title + subtitle, or any leading cluster. */
  start?: ReactNode;
  /** End slot — kebab, chips-as-tabs, Badge, or any trailing cluster. Always packs to the right. */
  end?: ReactNode;
  /** The card's heading (`ui-label`, one line). An alternative to `start`; in a `band` card it leads the band. */
  title?: ReactNode;
  /** The heading's element. Default `h3`. */
  titleAs?: CardHeaderTitleElement;
  /**
   * Info after the title. A string is the text of a **Tooltip** on an **IconButton** `xs` (Lucide **Info**, muted)
   * named by `infoLabel`. It opens on hover, focus and a tap (a tap elsewhere or Escape closes it), and takes taps in
   * a 44px square on a touch screen. Pass a node for anything else (a **Popover** trigger).
   */
  info?: ReactNode;
  /** Name of the info button when `info` is a string. Default "About {title}" (when `title` is text). */
  infoLabel?: string;
  /**
   * A caption-style line beside or under the title: on the title line from 40rem, under it below. Not for `band`
   * cards — a band shows the title only, and the range ("Last 28 days") or a description goes in `info`; a second
   * line makes bands uneven.
   */
  meta?: ReactNode;
  /**
   * Supplemental data before `end` — a **Chart.Legend**, or a short figure such as "12,480 followers". In a `band`
   * card it sits at the band's end from 64rem and takes its own line under the title below. Never a range or a
   * description of the card ("ranked by reach") in a `band` card: those go in `info`.
   */
  aside?: ReactNode;
}

export interface CardInsetProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  /** `md` (default): 20px sides and top, 16px bottom — a chart. `none`: content that lays itself out (a table). */
  padding?: CardInsetPadding;
  className?: CardLayoutClassName;
}

const CardPaddingContext = createContext<CardPadding>("none");
const CardVariantContext = createContext<CardVariant>("surface");
const CardBodyTerminalContext = createContext(false);
/** True for a card placed directly in a **Card.Group** (reset inside each card, so a nested card is not). */
const CardGroupContext = createContext(false);

/**
 * For an overlay's panel (**Sheet**, **Dialog**): it is written inside a card but drawn over the page, so the card's
 * variant, padding and group layout stop here. Not exported from the package.
 */
export function CardScopeReset({ children }: { children: ReactNode }) {
  return (
    <CardGroupContext.Provider value={false}>
      <CardPaddingContext.Provider value="none">
        <CardVariantContext.Provider value="surface">
          <CardBodyTerminalContext.Provider value={false}>{children}</CardBodyTerminalContext.Provider>
        </CardVariantContext.Provider>
      </CardPaddingContext.Provider>
    </CardGroupContext.Provider>
  );
}

function useCardPadding() {
  return useContext(CardPaddingContext);
}

function CardRoot({
  shape = "rounded",
  variant = "surface",
  edge = "shadow",
  padding = "none",
  bodyTerminal,
  headerless,
  as: Component = "div",
  tone = "default",
  className,
  children,
  ...props
}: CardProps) {
  const bare = padding === "bare";
  const isLayout = padding === "none";
  const childList = Children.toArray(children);
  const hasHeader = childList.some(
    (child) => isValidElement(child) && child.type === CardHeader,
  );
  const hasBody = childList.some(
    (child) => isValidElement(child) && child.type === CardBody,
  );
  const hasFooter = childList.some(
    (child) => isValidElement(child) && child.type === CardFooter,
  );
  const hasTerminalFrame =
    isLayout &&
    childList.some(
      (child) =>
        isValidElement(child) &&
        child.type === CardBody &&
        (child.props as CardBodyProps).variant === "terminal",
    );
  const inferredBodyTerminal = isLayout && hasBody && !hasFooter;
  const inferredHeaderless = isLayout && hasBody && !hasHeader;
  const terminalBody = bodyTerminal ?? inferredBodyTerminal;
  const omitHeader = headerless ?? inferredHeaderless;
  const flushTerminal = hasTerminalFrame && !hasFooter;
  const band = variant === "band" && (isLayout || bare);
  const grouped = useContext(CardGroupContext);
  const hairline = variant === "outlined" && edge === "hairline";
  const layoutVariant = hairline ? cardOutlinedHairlineClasses.layout : cardLayoutVariantClasses[variant];

  return (
    <CardGroupContext.Provider value={false}>
      <CardPaddingContext.Provider value={padding}>
        <CardVariantContext.Provider value={variant}>
          <CardBodyTerminalContext.Provider value={terminalBody}>
            <Component
              className={cn(
                grouped && band ? cardGroupBandClasses : cardBaseClasses,
                grouped && !band && cardGroupItemClasses,
                band
                  ? cn(
                      cardBandShellClasses,
                      cardBandShapeClasses[shape],
                      cardBandClasses,
                    )
                  : bare
                    ? cn(
                        cardBareShellClasses,
                        cardLayoutShellShapeClasses[shape],
                        layoutVariant,
                      )
                    : isLayout
                      ? cn(
                          cardLayoutShellClasses,
                          cardLayoutShellTopClasses(!omitHeader),
                          cardLayoutShellBottomClasses(
                            terminalBody,
                            flushTerminal,
                          ),
                          cardLayoutShellShapeClasses[shape],
                          layoutVariant,
                        )
                      : cn(
                          cardOverflowClasses,
                          cardShapeClasses[shape],
                          hairline ? cardOutlinedHairlineClasses.simple : cardVariantClasses[variant],
                          cardRootPaddingClasses[padding],
                        ),
                className,
              )}
              data-shape={shape}
              data-variant={variant}
              data-edge={hairline ? "hairline" : undefined}
              data-padding={padding}
              data-layout={isLayout ? "shell" : bare ? "bare" : undefined}
              {...cardToneAttributes(tone)}
              {...props}
            >
              {children}
            </Component>
          </CardBodyTerminalContext.Provider>
        </CardVariantContext.Provider>
      </CardPaddingContext.Provider>
    </CardGroupContext.Provider>
  );
}

export interface CardGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** **Card** children: band cards (one **Card.Header** and one **Card.Inset**) and any other card. */
  children: ReactNode;
  /**
   * Columns: one number, or `{ base, md, lg, xl }` (each left out takes the one below). Default
   * `{ base: 1, md: 2, lg: 3 }`.
   */
  columns?: CardGroupColumns;
}

/**
 * **Card.Group**: a row of cards whose header bands share one height. Each band card's band and panel sit on the
 * group's two row tracks (CSS subgrid), so in a visual row every band takes the tallest band's height and every
 * panel the tallest panel's; a stacked phone column keeps each band at its own height. `className` is layout only.
 */
function CardGroup({
  columns,
  className,
  style,
  children,
  ...props
}: CardGroupProps) {
  const resolved = cardGroupResolveColumns(columns);
  return (
    <CardGroupContext.Provider value>
      <div
        className={cn(cardGroupClasses, className)}
        data-card-group=""
        style={
          {
            "--card-group-cols": resolved.base,
            "--card-group-cols-md": resolved.md,
            "--card-group-cols-lg": resolved.lg,
            "--card-group-cols-xl": resolved.xl,
            ...style,
          } as CSSProperties
        }
        {...props}
      >
        {children}
      </div>
    </CardGroupContext.Provider>
  );
}

function CardHeaderInfo({ info, label }: { info: ReactNode; label: string }) {
  if (typeof info !== "string") return <>{info}</>;
  // A tap opens it as well as hover and focus (a tap elsewhere or Escape closes it): on a phone the info is the
  // only way to read the range and the description. The 28px button takes taps in a 44px square on touch screens.
  return (
    <Tooltip.Provider>
      <Tooltip openOnTap>
        <Tooltip.Trigger
          render={
            <IconButton
              role="ghost"
              tone="muted"
              size="xs"
              title=""
              icon={<IconButtonInfoGlyph />}
              aria-label={label}
            />
          }
        />
        <Tooltip.Content>{info}</Tooltip.Content>
      </Tooltip>
    </Tooltip.Provider>
  );
}

function CardHeader({
  className,
  children,
  start,
  end,
  title,
  titleAs: TitleElement = "h3",
  info,
  infoLabel,
  meta,
  aside,
  ...props
}: CardHeaderProps) {
  const padding = useCardPadding();
  const variant = useContext(CardVariantContext);
  const startContent = start ?? children;
  const resolvedInfoLabel =
    infoLabel ??
    (typeof title === "string" ? `About ${title}` : "More information");
  // `end={false}` or `end={cond && <Control />}` is no end: no slot, no room.
  const hasEnd = end != null && end !== false && end !== true && end !== "";
  const band = variant === "band";
  const longEnd = band && info != null && typeof title === "string" ? splitLongTitleEnd(title) : null;
  // A plain header row with info pads the heading so its first line centres on the control. A band pads its whole
  // title group, with or without a control, so every band title sits at the same y.
  const heading =
    title != null ? (
      <TitleElement
        className={cn(
          cardBandTitleClasses,
          band && cardBandTitleInlineClasses,
          band && info != null && longEnd == null && cardBandTitleInfoRoomClasses,
          !band && info != null && cardBandTitleControlRowClasses,
        )}
      >
        {longEnd != null ? (
          <>
            {longEnd[0]}
            <span className="whitespace-nowrap">
              {longEnd[1]}
              <span aria-hidden="true" className={cardBandTitleLongEndRoomClasses} />
            </span>
          </>
        ) : (
          title
        )}
      </TitleElement>
    ) : null;
  const infoControl =
    info != null ? (
      <CardHeaderInfo info={info} label={resolvedInfoLabel} />
    ) : null;
  const asideContent =
    aside == null ? null : typeof aside === "string" ? (
      <span>{aside}</span>
    ) : (
      aside
    );

  if (band) {
    return (
      // A div, not a header: a band card is a region of the page, never its banner.
      <div
        className={cn(cardBandHeaderClasses, className)}
        data-card-band-header=""
        {...props}
      >
        <div className={cardBandHeaderGridClasses}>
          {heading != null ? (
            // One line of text: the info control follows the title's last word and never wraps away from it. It
            // stays outside the heading, so the heading's name is the title alone.
            <div className={cn(cardBandTitleGroupClasses, cardBandTitleFlowClasses)}>
              {heading}
              {infoControl != null ? (
                <>
                  {/* A word joiner: no line break between the last word and the button, in every engine. */}
                  {"\u2060"}
                  <span className={cardBandInfoClasses}>{infoControl}</span>
                </>
              ) : null}
            </div>
          ) : infoControl != null || startContent != null ? (
            <div className={cn(cardBandTitleGroupClasses, cardBandTitleSlotClasses)}>
              {startContent}
              {infoControl}
            </div>
          ) : null}
          {meta != null ? (
            <p
              className={cn(cardBandMetaClasses, cardBandMetaRowClasses)}
              data-card-band-meta=""
            >
              {meta}
            </p>
          ) : null}
          {asideContent != null ? (
            <div className={cardBandAsideClasses} data-card-band-aside="">
              {asideContent}
            </div>
          ) : null}
          {hasEnd ? <div className={cardBandEndClasses}>{end}</div> : null}
        </div>
      </div>
    );
  }

  if (title != null || info != null || meta != null || aside != null) {
    return (
      <header
        className={cn(cardSectionPaddingClasses[padding].header, className)}
        {...props}
      >
        <div className={cardLayoutHeaderStartClasses}>
          <div className={cardHeaderTitleGroupClasses}>
            {heading ?? startContent}
            {infoControl}
          </div>
          {meta != null ? (
            <p className={cardHeaderMetaClasses}>{meta}</p>
          ) : null}
        </div>
        {asideContent != null || end != null ? (
          <div className={cardLayoutHeaderEndClasses}>
            {asideContent}
            {end}
          </div>
        ) : null}
      </header>
    );
  }

  return (
    <header
      className={cn(cardSectionPaddingClasses[padding].header, className)}
      {...props}
    >
      {startContent != null ? (
        <div className={cardLayoutHeaderStartClasses}>{startContent}</div>
      ) : null}
      {end != null ? (
        <div className={cardLayoutHeaderEndClasses}>{end}</div>
      ) : null}
    </header>
  );
}

/** Inset well — composition slot, or a dark embed when `variant="terminal"`. */
function CardBody({
  className,
  children,
  variant = "slot",
  src,
  srcDoc,
  title = "Terminal",
  height = "md",
  readOnly = false,
  state = "ready",
  message = "Disconnected",
  ...props
}: CardBodyProps) {
  const padding = useCardPadding();
  const terminal = useContext(CardBodyTerminalContext);
  const isLayout = padding === "none";
  const frame = variant === "terminal";
  const ready = state === "ready" && (src != null || srcDoc != null);

  return (
    <div
      className={cn(
        frame
          ? cardTerminalFrameClasses
          : cardSectionPaddingClasses[padding].body,
        frame && cardTerminalHeightClasses[height],
        !frame && isLayout && terminal && cardLayoutTerminalBodyClasses,
        !frame && isLayout && !terminal && cardLayoutScrollBodyClasses,
        className,
      )}
      data-variant={frame ? "terminal" : undefined}
      data-theme={frame ? "dark" : undefined}
      data-state={frame ? state : undefined}
      data-height={frame ? height : undefined}
      {...props}
    >
      {frame ? (
        <>
          <div className={cardTerminalBarClasses}>
            <span className={cardTerminalTitleClasses}>{title}</span>
            {readOnly ? (
              <Badge size="sm" emphasis="muted">
                Read only
              </Badge>
            ) : null}
          </div>
          <div
            className={cardTerminalStageClasses}
            aria-busy={state === "loading" || undefined}
          >
            {state === "loading" ? (
              <Skeleton width="100%" height="100%" radius="inner" />
            ) : null}
            {state === "disconnected" ? (
              <p className={cardTerminalMessageClasses} role="status">
                {message}
              </p>
            ) : null}
            {state === "ready" && !ready ? (
              <p className={cardTerminalMessageClasses} role="status">
                No session
              </p>
            ) : null}
            {ready ? (
              <iframe
                className={cardTerminalFrameElementClasses}
                title={title}
                {...(src != null ? { src } : { srcDoc })}
              />
            ) : null}
          </div>
        </>
      ) : (
        children
      )}
    </div>
  );
}

function CardFooter({ className, children, ...props }: CardSectionProps) {
  const padding = useCardPadding();
  return (
    <footer
      className={cn(cardSectionPaddingClasses[padding].footer, className)}
      {...props}
    >
      {children}
    </footer>
  );
}

export interface CardMediaProps extends CardSectionProps {
  /** `edges` (default): fills the card's width. `end`: starts at the card's text inset and runs off the end edge (a product screen cut by the card). */
  bleed?: CardMediaBleed;
  /** Fade the media's bottom into the card's fill, so a tall screen ends softly instead of at a hard cut. */
  fade?: boolean;
}

/**
 * A picture, a video or a product screen cut at the card's edges. As the card's first child it meets the top
 * edge, as the last the bottom edge; size it with `className` (an `aspect-*` or a height). Images and videos
 * directly inside cover the box. It adds no role: give a picture its `alt`, or `alt=""` when it is decoration.
 */
function CardMedia({
  bleed = "edges",
  fade = false,
  className,
  children,
  ...props
}: CardMediaProps) {
  const padding = useCardPadding();
  return (
    <div
      className={cn(
        cardMediaClasses,
        cardMediaPaddingClasses[padding],
        cardMediaBleedClasses[bleed],
        fade && cardMediaFadeClasses,
        className,
      )}
      data-slot="card-media"
      data-bleed={bleed}
      {...props}
    >
      {children}
    </div>
  );
}

function CardDivider({ className, ...props }: HTMLAttributes<HTMLHRElement>) {
  return <hr className={cn(cardDividerClasses, className)} {...props} />;
}

/** The surface panel of a `band` card: 6px inside its sides and bottom, on the emphasized hairline. */
function CardInset({
  className,
  children,
  padding = "md",
  ...props
}: CardInsetProps) {
  return (
    <div
      className={cn(
        cardInsetClasses,
        cardInsetPaddingClasses[padding],
        className,
      )}
      data-card-inset={padding}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * Content surface — **Header**, **Body**, **Footer** composition slots.
 * Layout cards (`padding="none"`) — shell + optional **Header** (`start` | `end`) + **Body** slot
 * (2px gutter, square, transparent — occupant owns fill and chrome).
 * Headerless Body densifies shell top to 2px; footerless / `bodyTerminal` densifies shell bottom to 2px.
 * Pin a height on the root (`className`) with Header + Body + Footer — Header/Footer stay put;
 * **Card.Body** scrolls. `bodyTerminal` is that density flag.
 * **`Card.Body variant="terminal"`** is a separate dark embed frame (`data-theme="dark"` in both page themes).
 */
export const Card = Object.assign(CardRoot, {
  Header: CardHeader,
  Body: CardBody,
  Footer: CardFooter,
  Media: CardMedia,
  Divider: CardDivider,
  Inset: CardInset,
  Group: CardGroup,
});

export {
  cardAddressClasses,
  cardBodyTextClasses,
  cardBodyWellClasses,
  cardLayoutBodyOccupantInsetXClasses,
  cardLayoutBodyOccupantPadYClasses,
  cardLayoutBodyOccupantDotGridWellClasses,
  cardLayoutBodyOccupantRadiusClasses,
  cardLayoutBodyOccupantWellClasses,
  cardSubtitleClasses,
  cardTitleClasses,
};
