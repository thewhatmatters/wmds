import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";
import { Button } from "../../atoms/Button/Button";
import { Switch } from "../../atoms/Switch/Switch";
import { TextLink } from "../../atoms/TextLink/TextLink";
import { Popover } from "../../organisms/Popover/Popover";
import { Sheet } from "../../organisms/Sheet/Sheet";
import { ReorderList } from "./ReorderList";

const meta = {
  title: "Components/ReorderList",
  component: ReorderList,
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  parameters: {
    docs: {
      description: {
        component: `
## Usage

A short list people put in their own order: the sections of a page, the widgets of a dashboard. Every row has up and down buttons; with a mouse or trackpad it also has a six-dot handle to drag. The app fills the rows.

| Pattern | Props |
|---------|--------|
| **Order** | \`order\` — the rows' \`value\`s, first to last. Controlled: \`onOrderChange(order, move)\` gives the new order and what moved (\`value\`, \`name\`, \`from\`, \`to\`, \`count\`; places start at 0) |
| **Row** | **ReorderList.Item** — \`value\`, \`name\` (in "Move Featured posts up" and the announcement), \`children\`, and \`end\` for controls after the buttons (a **Switch**) |
| **Row that stays** | **ReorderList.Fixed** \`after={2}\` — a line of text after the second movable row, whatever moves. It is no landing place, and places don't count it |
| **Announcement** | On by default: "Featured posts moved, 1 of 4". \`labels.moved\` changes the words; \`announce={false}\` turns it off when the app announces the move itself (a **Toast**) |

Children can be written in any order; \`order\` places them. A row \`order\` doesn't name goes last, and a name without a row keeps its slot in the order you get back.

## Anatomy

\`\`\`
ReorderList — ul, rows with a hairline over each
├── ReorderList.Item — li
│   ├── handle — six dots, mouse and trackpad only, aria-hidden, not a tab stop
│   ├── children — your content; gets at least 90px, else the controls go under it
│   ├── up, down — IconButton, 36px (44px on touch); aria-disabled at the ends, still focusable
│   └── end — your controls
└── ReorderList.Fixed — li, muted fill to the panel's edges
\`\`\`

## Behaviour

- **Buttons:** one press is one place. Focus stays on the pressed button, also at the end of the list.
- **Drag:** the row lifts and a grey space marks where it lands. \`onOrderChange\` runs once, on the drop, and not when the row lands where it started. Near the edge of a scrolling panel the panel scrolls.
- **Escape** puts the row back and leaves the **Popover** or **Sheet** around it open. So does a pointer that is cancelled or lost.
- **Changes from outside:** hand back the old \`order\` (a failed save) and the rows slide back. Rows can come, go and move during a drag.
- **Reduced motion:** rows jump.

## Best practices

- **Do** apply the new order at once and save it after; put the old one back if the save fails.
- **Do** keep it to a list people can see whole, up to about ten rows.
- **Do** name the list with \`aria-labelledby\` or \`aria-label\`.
- **Do** set \`--reorder-list-inset\` to the panel's side padding when it isn't 16px, so the fill of a fixed row meets the panel's edges.
- **Don't** put a second drag or a text field in a row.
- **Don't** use it to sort data by a column — that is a **MoreMenu** sort.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof ReorderList>;

export default meta;
type Story = StoryObj<typeof ReorderList>;

interface Widget {
  id: string;
  name: string;
  detail: string;
}

const widgets: Widget[] = [
  { id: "map", name: "Location map", detail: "Your city stays under your name" },
  { id: "activity", name: "Posting activity", detail: "279 posts in the last year" },
  { id: "featured", name: "Featured posts", detail: "Your top posts, picked by saves" },
  { id: "brands", name: "Brands", detail: "2 brands you have worked with" },
];

const chaptersSource = `
import { useState } from "react";
import { ReorderList } from "@thewhatmatters/wmds";

export interface Chapter {
  id: string;
  name: string;
  detail: string;
}

export function ChapterOrder({ chapters }: { chapters: Chapter[] }) {
  const [order, setOrder] = useState(() => chapters.map((chapter) => chapter.id));

  return (
    <ReorderList aria-label="Chapters" order={order} onOrderChange={setOrder}>
      {chapters.map((chapter) => (
        <ReorderList.Item key={chapter.id} value={chapter.id} name={chapter.name}>
          <p className="type-label">{chapter.name}</p>
          <p className="type-supporting text-muted">{chapter.detail}</p>
        </ReorderList.Item>
      ))}
    </ReorderList>
  );
}
`;

function ChapterOrder({ chapters }: { chapters: Widget[] }) {
  const [order, setOrder] = useState(() => chapters.map((chapter) => chapter.id));

  return (
    <ReorderList aria-label="Chapters" order={order} onOrderChange={setOrder}>
      {chapters.map((chapter) => (
        <ReorderList.Item key={chapter.id} value={chapter.id} name={chapter.name}>
          <p className="type-label">{chapter.name}</p>
          <p className="type-supporting text-muted">{chapter.detail}</p>
        </ReorderList.Item>
      ))}
    </ReorderList>
  );
}

const chapters: Widget[] = [
  { id: "intro", name: "Introduction", detail: "4 minutes" },
  { id: "light", name: "Working with daylight", detail: "12 minutes" },
  { id: "edit", name: "Editing", detail: "9 minutes" },
  { id: "share", name: "Sharing your work", detail: "6 minutes" },
];

export const BasicPattern: Story = {
  name: "Pattern — reorder list",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Four rows of a name and a detail. Press up or down, or drag the dots with a mouse. The list announces each move.",
        },
      },
    },
    chaptersSource,
  ),
  render: () => (
    <div className="w-full max-w-md">
      <ChapterOrder chapters={chapters} />
    </div>
  ),
};

const popoverSource = `
import { useState } from "react";
import { Button, Popover, ReorderList, Switch } from "@thewhatmatters/wmds";

export interface Widget {
  id: string;
  name: string;
  detail: string;
}

export interface WidgetsPopoverProps {
  widgets: Widget[];
  /** Save the order; reject to put the old one back. */
  saveOrder: (order: string[]) => Promise<void>;
}

export function WidgetsPopover({ widgets, saveOrder }: WidgetsPopoverProps) {
  const [order, setOrder] = useState(() => widgets.map((widget) => widget.id));
  const [shown, setShown] = useState(() => widgets.map((widget) => widget.id));

  return (
    <Popover phone="sheet">
      <Popover.Trigger render={<Button role="secondary">Widgets</Button>} />
      <Popover.Content title="Widgets" description="Your page shows the ones you turn on, in this order." size="lg" headerRule="scrolled">
        <ReorderList
          aria-label="Widgets"
          order={order}
          onOrderChange={(next) => {
            setOrder(next);
            saveOrder(next).catch(() => setOrder(order));
          }}
        >
          {widgets.map((widget) => (
            <ReorderList.Item
              key={widget.id}
              value={widget.id}
              name={widget.name}
              end={
                <Switch
                  label={widget.name}
                  labelHidden
                  checked={shown.includes(widget.id)}
                  onChange={(event) =>
                    setShown(event.target.checked ? [...shown, widget.id] : shown.filter((id) => id !== widget.id))
                  }
                />
              }
            >
              <p className="type-label">{widget.name}</p>
              <p className="type-supporting text-muted">{widget.detail}</p>
            </ReorderList.Item>
          ))}
          <ReorderList.Fixed after={2}>Audience cards stay here</ReorderList.Fixed>
        </ReorderList>
      </Popover.Content>
    </Popover>
  );
}
`;

function WidgetList({ rows = widgets, link = false }: { rows?: Widget[]; link?: boolean }) {
  const [order, setOrder] = useState(() => rows.map((widget) => widget.id));
  const [shown, setShown] = useState(() => rows.map((widget) => widget.id));

  return (
    <ReorderList aria-label="Widgets" order={order} onOrderChange={setOrder}>
      {rows.map((widget) => (
        <ReorderList.Item
          key={widget.id}
          value={widget.id}
          name={widget.name}
          end={
            <Switch
              label={widget.name}
              labelHidden
              checked={shown.includes(widget.id)}
              onChange={(event) =>
                setShown(event.target.checked ? [...shown, widget.id] : shown.filter((id) => id !== widget.id))
              }
            />
          }
        >
          {link && widget.id === "brands" ? (
            <div className="flex flex-wrap items-center gap-x-3">
              <div className="min-w-0 flex-[1_1_5.625rem]">
                <p className="type-label">{widget.name}</p>
                <p className="type-supporting text-muted">Not ready yet</p>
              </div>
              <span className="type-label">
                <TextLink href="#brands">Add a brand</TextLink>
              </span>
            </div>
          ) : (
            <>
              <p className="type-label">{widget.name}</p>
              <p className="type-supporting text-muted">{widget.detail}</p>
            </>
          )}
        </ReorderList.Item>
      ))}
      <ReorderList.Fixed after={2}>Audience cards stay here</ReorderList.Fixed>
    </ReorderList>
  );
}

function WidgetsPopover({ widgets: rows, saveOrder }: { widgets: Widget[]; saveOrder: (order: string[]) => Promise<void> }) {
  const [order, setOrder] = useState(() => rows.map((widget) => widget.id));
  const [shown, setShown] = useState(() => rows.map((widget) => widget.id));

  return (
    <Popover phone="sheet">
      <Popover.Trigger render={<Button role="secondary">Widgets</Button>} />
      <Popover.Content title="Widgets" description="Your page shows the ones you turn on, in this order." size="lg" headerRule="scrolled">
        <ReorderList
          aria-label="Widgets"
          order={order}
          onOrderChange={(next) => {
            setOrder(next);
            saveOrder(next).catch(() => setOrder(order));
          }}
        >
          {rows.map((widget) => (
            <ReorderList.Item
              key={widget.id}
              value={widget.id}
              name={widget.name}
              end={
                <Switch
                  label={widget.name}
                  labelHidden
                  checked={shown.includes(widget.id)}
                  onChange={(event) =>
                    setShown(event.target.checked ? [...shown, widget.id] : shown.filter((id) => id !== widget.id))
                  }
                />
              }
            >
              <p className="type-label">{widget.name}</p>
              <p className="type-supporting text-muted">{widget.detail}</p>
            </ReorderList.Item>
          ))}
          <ReorderList.Fixed after={2}>Audience cards stay here</ReorderList.Fixed>
        </ReorderList>
      </Popover.Content>
    </Popover>
  );
}

export const PopoverPattern: Story = {
  name: "Pattern — order in a popover",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Rows with a **Switch**, and a line that stays after the second row, in a **Popover** that is a **Sheet** on a phone. The order applies at once; if the save fails, the old order goes back. Escape during a drag puts the row back and leaves the popover open.",
        },
      },
    },
    popoverSource,
  ),
  render: () => (
    <div className="flex min-h-[460px] w-full max-w-md items-start">
      <WidgetsPopover widgets={widgets} saveOrder={() => Promise.resolve()} />
    </div>
  ),
};

export const FixedRowReference: Story = {
  name: "Reference — a row that stays",
  parameters: {
    docs: {
      description: {
        story:
          "“Audience cards stay here” is always after the second row. Move a row past it, by a press or a drag, and the two rows beside it swap across it.",
      },
    },
  },
  render: () => (
    <div className="w-full max-w-md">
      <WidgetList link />
    </div>
  ),
};

export const SheetReference: Story = {
  name: "Reference — in a sheet on a phone",
  globals: { viewport: { value: "mobile", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story: "On touch there is no handle at any width: up and down are 44px, and a drag scrolls the sheet.",
      },
    },
  },
  render: function SheetRender() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button role="secondary" onClick={() => setOpen(true)}>
          Widgets
        </Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <Sheet.Content side="bottom" title="Widgets" description="Your page shows the ones you turn on, in this order." headerRule="scrolled">
            <WidgetList link />
          </Sheet.Content>
        </Sheet>
      </>
    );
  },
};

export const LongNamesReference: Story = {
  name: "Reference — long names",
  parameters: {
    docs: {
      description: {
        story:
          "Names and details wrap, never truncate. When the text would get less than 90px, the controls go under it.",
      },
    },
  },
  render: () => (
    <div className="grid w-full max-w-3xl items-start gap-10 md:grid-cols-[minmax(0,1fr)_12rem]">
      {[0, 1].map((column) => (
        <WidgetList
          key={column}
          rows={[
            {
              id: "map",
              name: "Places I have worked in and would travel to again",
              detail: "Austin, San Antonio, Fredericksburg and most of the Hill Country in between",
            },
            { id: "activity", name: "Veröffentlichungshäufigkeit", detail: "279 Beiträge in den letzten zwölf Monaten" },
            { id: "brands", name: "Brands", detail: "2 brands" },
          ]}
        />
      ))}
    </div>
  ),
};

export const OneRowReference: Story = {
  name: "Reference — one row",
  parameters: {
    docs: {
      description: { story: "Nothing to swap with: both buttons and the handle are unavailable, and the buttons keep their tab stops." },
    },
  },
  render: () => (
    <div className="w-full max-w-md">
      <ChapterOrder chapters={chapters.slice(0, 1)} />
    </div>
  ),
};
