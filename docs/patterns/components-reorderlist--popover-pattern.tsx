// @thewhatmatters/wmds@0.11.13 · Pattern — order in a popover
// Storybook: Components/ReorderList → Pattern — order in a popover (?path=/story/components-reorderlist--popover-pattern)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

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
