import type { ReactElement, ReactNode } from "react";
import { Tooltip } from "./Tooltip";

/**
 * Why a control is disabled, in a **Tooltip** on it — the way **Dialog.Footer** shows it: hover, keyboard focus and a
 * tap open it. The words are also in the page (`id`, sr-only) for the control's `aria-describedby`, so they are read
 * once, with or without the tooltip. With `reason` null it is out of the way, and the control stays the same element
 * (it keeps the focus) when it is enabled again. Not exported from the package.
 */
export function DisabledReason({ id, reason, children }: { id: string; reason: ReactNode; children: ReactElement }) {
  return (
    <Tooltip.Provider>
      <Tooltip openOnTap repeatsTriggerName disabled={reason == null}>
        <Tooltip.Trigger render={children} />
        <Tooltip.Content>{reason}</Tooltip.Content>
      </Tooltip>
      {reason != null ? (
        <span id={id} className="sr-only" data-disabled-reason="">
          {reason}
        </span>
      ) : null}
    </Tooltip.Provider>
  );
}
