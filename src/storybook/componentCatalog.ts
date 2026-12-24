/**
 * Storybook-only catalog for **Components → Overview**. Never exported from the package.
 *
 * The sidebar lists components A–Z; related exports share a family folder
 * (`Components/Button/IconButton`). Categories appear only on the Overview page.
 * `componentCatalog.test.ts` fails when an export from `src/package.manifest.ts`
 * has no entry here, or when an entry points at a Storybook title that does not exist.
 */

import { sanitize } from "storybook/internal/csf";

export const componentCategories = [
  "Action",
  "Chat",
  "Container",
  "Content",
  "Data visualization",
  "Feedback & status",
  "Form controls",
  "Layout",
  "Marketing",
  "Navigation",
  "Overlay",
  "Table & list",
] as const;

export type ComponentCategory = (typeof componentCategories)[number];

export interface ComponentCatalogEntry {
  /** Export name from `src/package.manifest.ts`. */
  name: string;
  category: ComponentCategory;
  /** One sentence: what it is for. */
  description: string;
  /** Storybook title of the docs page. Omitted for planned components. */
  title?: string;
  /** In `plannedExports` — not built yet. */
  planned?: boolean;
}

export const componentCatalog: readonly ComponentCatalogEntry[] = [
  // Action
  { name: "Button", category: "Action", title: "Components/Button/Button", description: "Pill action with six roles, plus row and nav layouts for settings lines and NavList." },
  { name: "FloatingActionButton", category: "Action", title: "Components/Button/FloatingActionButton", description: "Compact vertical menu of two to four labeled actions above a trigger." },
  { name: "IconButton", category: "Action", title: "Components/Button/IconButton", description: "Circular icon-only control for toolbars, dismiss, and icon links." },
  { name: "MoreMenu", category: "Action", title: "Components/MoreMenu", description: "Kebab trigger with a right-aligned action menu for Card headers." },

  // Chat
  { name: "ChatDock", category: "Chat", title: "Components/ChatDock", description: "Pinned prompt with suggested questions that opens into a chat window." },
  { name: "ChatQa", category: "Chat", title: "Components/ChatQa", description: "Question-and-answer thread rows." },
  { name: "PromptBar", category: "Chat", title: "Components/PromptBar", description: "Wide prompt pill that grows to three lines with an inset send button." },

  // Container
  { name: "Accordion", category: "Container", title: "Components/Accordion", description: "Expand and collapse rows with leading, label, and trailing slots." },
  { name: "Card", category: "Container", title: "Components/Card/Card", description: "Surface with header, body, and footer slots, including a dark terminal frame." },
  { name: "Carousel", category: "Container", title: "Components/Carousel", description: "A row of items to drag, scroll, or step through, with a progress scrubber under it." },
  { name: "SelectableCard", category: "Container", title: "Components/Card/SelectableCard", description: "Multi-select card grid item with a check badge and optional toggle." },

  // Content
  { name: "Avatar", category: "Content", title: "Components/Avatar", description: "Circular identity with initials fallback and an optional presence dot." },
  { name: "EmbedPlayer", category: "Content", title: "Components/EmbedPlayer", description: "A place for another site's player: your still and a play button, and nothing asked of that site before the press." },
  { name: "Kbd", category: "Content", title: "Components/Kbd", description: "One physical keycap; compose several for a shortcut." },
  { name: "LogView", category: "Content", title: "Components/LogView", description: "Scrolling log with a line count, copy, and follow." },
  { name: "Media", category: "Content", title: "Components/Media", description: "A picture in a fixed-ratio frame with a crop point, an optional caption and source tag, and a tinted fallback." },
  { name: "QrCode", category: "Content", title: "Components/QrCode", description: "A QR code drawn from a module matrix, dark on white with a quiet zone in every theme." },
  { name: "Prose", category: "Content", title: "Components/Prose", description: "Long-form article text set from plain HTML, with a reading measure." },
  { name: "SectionCaption", category: "Content", title: "Components/SectionCaption", description: "Small uppercase mono caption over a page column, on a rule, with an optional action." },
  { name: "VideoPlayer", category: "Content", title: "Components/VideoPlayer", description: "An upright video someone opened, whole, with play or pause, position and sound on the picture, and a place for one action when there is no video." },

  // Data visualization
  { name: "Chart", category: "Data visualization", title: "Components/Chart", description: "visx-based charts: capacity bars, segmented rings, ranked bars, unit grids, heatmaps, a calendar of daily activity, time series, and a stat column." },
  { name: "Meter", category: "Data visualization", title: "Components/Meter", description: "One thin bar for a static measure in a known range (a share, a score, a level), sized for table cells, rows and cards." },
  { name: "Stat", category: "Data visualization", title: "Components/Stat", description: "At-a-glance metric with label, value, optional trend, a hero size with a visible vs line, an optional detail line, a tile, plain or ruled frame, and Stat.Tab tiles that switch a panel." },

  // Feedback & status
  { name: "Badge", category: "Feedback & status", title: "Components/Badge", description: "Compact semantic label in solid or muted fill, with count, icon, avatar, and status-pill patterns." },
  { name: "InlinePill", category: "Content", title: "Components/InlinePill", description: "A key word inside running text in a soft pill that scales with the text, with an optional picture that can pop in on scroll." },
  { name: "Confetti", category: "Feedback & status", title: "Components/Confetti", description: "Celebratory burst after an async success, fired from a provider." },
  { name: "IntakeConfirmation", category: "Feedback & status", title: "Components/IntakeConfirmation", description: "Booked or emailed confirmation that ends the Start a project flow." },
  { name: "Notice", category: "Feedback & status", title: "Components/Notice", description: "Inline callout in five tones with a title, copy, an action, and an optional remembered dismiss." },
  { name: "Skeleton", category: "Feedback & status", title: "Components/Skeleton", description: "Shimmering layout placeholders that mirror the resolved UI." },
  { name: "Status", category: "Feedback & status", title: "Components/Status", description: "Task progress ring or semantic dot at a fixed scale." },
  { name: "Progress", category: "Feedback & status", title: "Components/Progress", description: "Progress bar for long waits, uploads and exports: label, value, time left, Cancel and Retry." },
  { name: "EmptyState", category: "Feedback & status", title: "Components/EmptyState", description: "What takes a list’s place when it’s empty: first use, no results (with Clear filters), or done." },
  { name: "StepProgress", category: "Feedback & status", title: "Components/StepProgress", description: "Segmented step indicator with a Step N of M label." },

  // Form controls
  { name: "CalEmbed", category: "Form controls", title: "Components/CalEmbed", description: "Calendar booking slot with a skip link." },
  { name: "Checkbox", category: "Form controls", title: "Components/Checkbox/Checkbox", description: "Boolean toggle with label, description, and validation." },
  { name: "CheckboxGroup", category: "Form controls", title: "Components/Checkbox/CheckboxGroup", description: "Multi-select options with a group validation band." },
  { name: "Chip", category: "Form controls", title: "Components/Chip", description: "Filter and toggle pill: multi-select, single-select, removable, or read-only." },
  { name: "CodeInput", category: "Form controls", title: "Components/CodeInput", description: "One-time code field: one real numeric input over 4–8 drawn cells, with paste, autofill, error and verifying states." },
  { name: "ConnectionList", category: "Form controls", title: "Components/ConnectionList", description: "Bordered list of services to connect: icon tile, name, note, action, and connected or error states." },
  { name: "CopyField", category: "Form controls", title: "Components/CopyField", description: "Read-only monospace value with Copy key seated inside the pill." },
  { name: "ErrorSummary", category: "Form controls", title: "Components/ErrorSummary", description: "\"There's a problem\" at the top of a form after a failed submit: one link per error that focuses its field." },
  { name: "Field", category: "Form controls", title: "Components/Field", description: "Label and layout wrapper, vertical or horizontal." },
  { name: "FilterPanel", category: "Form controls", title: "Components/FilterPanel", description: "Checkbox filters for an index page: a side rail from tablet up and the same groups in a bottom Sheet on phones." },
  { name: "InlineEdit", category: "Form controls", title: "Components/InlineEdit", description: "Text that edits in place in its own type: a well on hover, Enter or blur saves, Escape restores, a counter from 80% of the limit." },
  { name: "Input", category: "Form controls", title: "Components/Input", description: "Pill text field with optional icon, end badge, status, and loading." },
  { name: "IntakeForm", category: "Form controls", title: "Components/IntakeForm", description: "Contact details step of the Start a project flow." },
  { name: "Combobox", category: "Form controls", title: "Components/Combobox", description: "Searchable select: a field that narrows a long listbox, or searches the app's server, as you type." },
  { name: "PillGroup", category: "Form controls", title: "Components/PillGroup", description: "Wrapping radio pills for a single choice." },
  { name: "Radio", category: "Form controls", title: "Components/Radio/Radio", description: "Single option circle; compose inside RadioGroup." },
  { name: "RadioGroup", category: "Form controls", title: "Components/Radio/RadioGroup", description: "Mutually exclusive options with a group validation band." },
  { name: "ReorderList", category: "Form controls", title: "Components/ReorderList", description: "A list people put in their own order: up and down buttons on every row, a drag handle for a mouse, and rows that stay put." },
  { name: "ResendButton", category: "Form controls", title: "Components/ResendButton", description: "\"Resend code in 0:58\", then a button that sends a new code; announces once when ready, and shows a rate-limit line." },
  { name: "Search", category: "Form controls", title: "Components/Search", description: "Hero search pill with an inset button and removable filters." },
  { name: "SegmentedControl", category: "Form controls", title: "Components/SegmentedControl", description: "Connected segments with a sliding thumb for settings and view switching." },
  { name: "Select", category: "Form controls", title: "Components/Select", description: "Pill trigger with a floating listbox." },
  { name: "Slider", category: "Form controls", title: "Components/Slider", description: "One value on a thin track, by mouse, finger and keyboard, with a spoken value and a 44px press height." },
  { name: "Switch", category: "Form controls", title: "Components/Switch", description: "Instant on and off, with a settings-row layout." },
  { name: "TextArea", category: "Form controls", title: "Components/TextArea", description: "Multiline field with the same label, status, and loading as Input." },

  // Layout
  { name: "AppShell", category: "Layout", title: "Components/AppShell", description: "App chrome: a sidebar on the page background, the page as an inset raised surface with an optional title bar, a phone Sheet menu, an optional aside, and a wide content rail that becomes a strip on phones." },
  { name: "Band", category: "Layout", title: "Components/Band", description: "Full-bleed page section in a brand tone (inverse, field) on the page's own columns." },
  { name: "DisplayControls", category: "Layout", title: "Components/DisplayControls", description: "Grid visibility and theme mode controls, including a theme-only appearance switch." },
  { name: "PageHeader", category: "Layout", title: "Components/PageHeader", description: "Page chrome row: app band, section heading, or toolbar." },
  { name: "StickyHeader", category: "Layout", title: "Components/StickyHeader", description: "A header that collapses to a compact pinned row as the page scrolls, without moving the content below." },
  { name: "TileGrid", category: "Layout", title: "Components/TileGrid", description: "A grid of tiles that pack as masonry or sit in equal rows, in reading order either way." },

  // Marketing
  { name: "FooterReveal", category: "Marketing", title: "Components/FooterReveal", description: "Marketing page root where the content scrolls away to reveal a sticky footer." },
  { name: "HeroIntro", category: "Marketing", title: "Components/HeroIntro", description: "Marketing page h1 with an optional lead line." },
  { name: "HeroTileStack", category: "Marketing", title: "Components/HeroTileStack", description: "Hero image fan that scatters away from the pointer." },
  { name: "RiveHand", category: "Marketing", title: "Components/HeroTileStack", description: "Decorative animated hand for the marketing headline. Shown in the HeroTileStack patterns." },
  { name: "ScrollHorizontal", category: "Marketing", title: "Components/ScrollHorizontal", description: "Sticky horizontal project gallery driven by vertical scroll." },
  { name: "Steps", category: "Marketing", title: "Components/Steps", description: "What happens, in order: a short numbered list, each step a title and one line, ruled between steps, numbers in mono." },
  { name: "Testimonial", category: "Marketing", title: "Components/Testimonial", description: "One person's words on a card: the quote, their name and place, optional stars and source; a long quote is set smaller." },
  { name: "TextSequence", category: "Marketing", title: "Components/TextSequence", description: "Masked word-by-word reveal for headlines." },

  // Navigation
  { name: "Breadcrumb", category: "Navigation", title: "Components/Breadcrumb", description: "The path to the current page; a long path folds its middle into a menu of links." },
  { name: "LinkTile", category: "Navigation", title: "Components/LinkTile", description: "A resource tile that is one link: a preview image with a name, where it lives, and an optional tag." },
  { name: "MapLink", category: "Navigation", title: "Components/MapLink", description: "An address with a link that opens the maps site with directions, and the towns a business serves; no embedded map." },
  { name: "NavList", category: "Navigation", title: "Components/NavList", description: "Sectioned secondary navigation with inset pill rows, link items, and a trailing mark." },
  { name: "Pagination", category: "Navigation", planned: true, description: "Not built yet." },
  { name: "SiteNav", category: "Navigation", title: "Components/SiteNav", description: "Marketing site header that collapses to a pinned pill, with mega menus." },
  { name: "SkipLink", category: "Navigation", title: "Components/SkipLink", description: "\"Skip to content\": the first Tab stop on a page, hidden until focused, that moves the focus into main." },
  { name: "Tab", category: "Navigation", title: "Components/Tab", description: "Peer page and view tabs with a More overflow menu and an optional trailing mark." },
  { name: "TextLink", category: "Navigation", title: "Components/TextLink", description: "Inline link inside prose, with an external variant." },

  // Overlay
  { name: "Dialog", category: "Overlay", title: "Components/Dialog", description: "Modal overlay, and AlertDialog for blocking confirmation." },
  { name: "Dropdown", category: "Overlay", title: "Components/Dropdown", description: "Shared menu panel and three-slot rows used by Select and MoreMenu." },
  { name: "HoverCard", category: "Overlay", title: "Components/HoverCard", description: "Preview beside a link or cell on hover, focus or click, with a link inside; never on touch." },
  { name: "IntakeModal", category: "Overlay", title: "Components/IntakeModal", description: "Full-screen Start a project shell with step progress and a pinned footer." },
  { name: "Panel", category: "Overlay", title: "Components/Panel", description: "Non-blocking edge rail; the page stays interactive." },
  { name: "Popover", category: "Overlay", title: "Components/Popover", description: "Anchored, non-modal panel of any content beside its trigger; a bottom Sheet on phones when asked." },
  { name: "Sheet", category: "Overlay", title: "Components/Sheet", description: "Dismissible bottom drawer or side panel that blocks the page; Sheet.Outside keeps page links on the scrim beside it." },
  { name: "Toast", category: "Overlay", title: "Components/Toast", description: "Temporary notifications in a layered deck, or one above a bar or panel." },
  { name: "Tooltip", category: "Overlay", title: "Components/Tooltip", description: "Short supplemental label on hover and focus." },

  // Table & list
  { name: "DescriptionList", category: "Table & list", title: "Components/DescriptionList", description: "Name-and-value rows (dl, dt, dd) with a solid or dotted rule; values take text, tags, or actions." },
  { name: "IndexList", category: "Table & list", title: "Components/IndexList", description: "Editorial index rows: a meta column, a large linked title, and an optional preview, under shared column captions." },
  { name: "PriceList", category: "Table & list", title: "Components/PriceList", description: "Priced rows for a menu or a rate card: a name, an optional note and an end-aligned price under one rule; wraps on phones." },
  { name: "Table", category: "Table & list", title: "Components/Table", description: "Semantic table in a horizontal-scroll box, with a row-actions pattern for approvals." },
  { name: "TaskRows", category: "Table & list", title: "Components/TaskRows", description: "Expandable task rows, and a needs-you table with a status dot, waiting pill, and metric." },
];

/** Manager URL path for a title's docs page, e.g. `/docs/components-button-button--docs`. */
export function storybookDocsPath(title: string): string {
  return `/docs/${sanitize(title)}--docs`;
}
