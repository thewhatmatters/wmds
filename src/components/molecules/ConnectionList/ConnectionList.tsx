import { useId, useRef, useState, type ReactNode } from "react";
import { Badge } from "../../atoms/Badge/Badge";
import { Button } from "../../atoms/Button/Button";
import { cn } from "../../../lib/cn";
import { useFit } from "../../../lib/useFit";
import {
  connectionActionClasses,
  connectionIconTileClasses,
  connectionItemClasses,
  connectionLeadClasses,
  connectionListClasses,
  connectionNameClasses,
  connectionNameRowClasses,
  connectionNameRowWithNoteClasses,
  connectionNoteClasses,
  connectionNoteToneClasses,
  connectionSpanBothLinesClasses,
  type ConnectionStatus,
} from "./connectionListStyles";

export { connectionStatuses, type ConnectionStatus } from "./connectionListStyles";

/** Layout-only — width, margin, placement. Not for colors, borders, or type. */
export type ConnectionListLayoutClassName = string;

export interface ConnectionListProps {
  /** **ConnectionList.Item** children, one per service. */
  children: ReactNode;
  /** Names the list when no heading over it does ("Connect an account"). */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: ConnectionListLayoutClassName;
}

export interface ConnectionItemLabels {
  /** The default Connect button. Default "Connect". */
  connect?: string;
  /** Its spoken name. Default `Connect ${name}`. */
  connectName?: (name: string) => string;
  /** The default button while connecting. Default "Connecting…". */
  pending?: string;
  /** The badge beside the name once connected. Default "Connected". */
  connected?: string;
  /** The default button once connected. Default "Disconnect". */
  disconnect?: string;
  /** Its spoken name. Default `Disconnect ${name}`. */
  disconnectName?: (name: string) => string;
}

export const connectionItemDefaultLabels: Required<ConnectionItemLabels> = {
  connect: "Connect",
  connectName: (name) => `Connect ${name}`,
  pending: "Connecting…",
  connected: "Connected",
  disconnect: "Disconnect",
  disconnectName: (name) => `Disconnect ${name}`,
};

/** Passed to a render-function `action`: wire the error to your own control. */
export interface ConnectionActionProps {
  status: ConnectionStatus;
  /** The error's id while `status="error"` — put it on your button's `aria-describedby`. */
  "aria-describedby"?: string;
}

export interface ConnectionItemProps {
  /** The service's glyph (a Lucide icon, or the brand mark as an SVG component), drawn in the tile in the text colour. Decorative. */
  icon: ReactNode;
  /** The service ("Instagram"). */
  name: string;
  /** One line about it ("Needs a professional account"). The error takes its place while `status="error"`. */
  description?: ReactNode;
  /** `idle` (default), `pending` (connecting), `connected` (a "Connected" badge), `error` (needs `error`). */
  status?: ConnectionStatus;
  /** Why it failed — in the error colour, `role="alert"`, linked to the action with `aria-describedby`. */
  error?: ReactNode;
  /**
   * The control at the end of the row. Leave it out for the default **Button**: Connect (primary) →
   * Connecting… (loading, focus kept) → Disconnect (outline). Pass your own — a form's submit **Button** —
   * or a function that gets `aria-describedby` for the error.
   */
  action?: ReactNode | ((props: ConnectionActionProps) => ReactNode);
  /** The default Connect button (idle and error). */
  onConnect?: () => void;
  /** The default Disconnect button (connected). */
  onDisconnect?: () => void;
  labels?: ConnectionItemLabels;
  className?: ConnectionListLayoutClassName;
}

/** While a word of the name, the badge or the note runs out of its column: the action under them, then the name under the tile. */
function chooseRowFit(row: HTMLElement, attempt: (shape: string) => void): "stacked" | "narrow" | null {
  const texts = [...row.querySelectorAll<HTMLElement>("[data-connection-text]")];
  const runsOut = () => texts.some((text) => text.scrollWidth > text.clientWidth + 1);
  if (!runsOut()) return null;
  attempt("stacked");
  return runsOut() ? "narrow" : "stacked";
}

/** A soft bordered list of services the visitor can connect — one row each. */
function ConnectionListRoot({
  children,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  className,
}: ConnectionListProps) {
  return (
    <ul
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className={cn(connectionListClasses, className)}
    >
      {children}
    </ul>
  );
}

function ConnectionItem({
  icon,
  name,
  description,
  status = "idle",
  error,
  action,
  onConnect,
  onDisconnect,
  labels: labelsProp,
  className,
}: ConnectionItemProps) {
  const labels = { ...connectionItemDefaultLabels, ...labelsProp };
  const rowRef = useRef<HTMLLIElement>(null);
  // A button that wraps has a little less side padding: only where it needs it.
  const [narrow, setNarrow] = useState(false);
  useFit(rowRef, chooseRowFit, (shape) => setNarrow(shape === "narrow"));
  const errorId = `${useId()}-error`;
  const showError = status === "error" && error != null;
  if (status === "error" && error == null) {
    console.warn("[WMDS ConnectionList] `status=\"error\"` without `error`: say what went wrong.");
  }
  const describedBy = showError ? errorId : undefined;
  const note = showError ? error : description;
  const hasNote = note != null;

  let control: ReactNode;
  if (typeof action === "function") {
    control = action({ status, "aria-describedby": describedBy });
  } else if (action !== undefined) {
    control = action;
  } else if (status === "connected") {
    control = (
      <Button role="outline" size="md" wrap={narrow} aria-label={labels.disconnectName(name)} onClick={onDisconnect}>
        {labels.disconnect}
      </Button>
    );
  } else {
    control = (
      <Button
        role="primary"
        size="md"
        wrap
        status={status === "pending" ? "loading" : "idle"}
        statusLabels={{ idle: labels.connect, loading: labels.pending }}
        aria-label={status === "pending" ? undefined : labels.connectName(name)}
        aria-describedby={describedBy}
        onClick={onConnect}
      >
        {labels.connect}
      </Button>
    );
  }

  return (
    <li ref={rowRef} className={cn(connectionItemClasses, className)} data-connection-status={status}>
      <div className={connectionLeadClasses}>
        <span aria-hidden className={cn(connectionIconTileClasses, hasNote && connectionSpanBothLinesClasses)}>
          {icon}
        </span>
        <div data-connection-text="" className={cn(connectionNameRowClasses, hasNote && connectionNameRowWithNoteClasses)}>
          <span className={connectionNameClasses}>{name}</span>
          {status === "connected" ? (
            <Badge status="success" size="sm" dot>
              {labels.connected}
            </Badge>
          ) : null}
        </div>
      </div>
      {hasNote ? (
        <p
          id={showError ? errorId : undefined}
          role={showError ? "alert" : undefined}
          data-connection-text=""
          className={cn(connectionNoteClasses, connectionNoteToneClasses[showError ? "error" : "note"])}
        >
          {showError ? <span className="sr-only">Error: </span> : null}
          {note}
        </p>
      ) : null}
      <div className={cn(connectionActionClasses, hasNote && connectionSpanBothLinesClasses)}>{control}</div>
    </li>
  );
}

export const ConnectionList = Object.assign(ConnectionListRoot, {
  Item: ConnectionItem,
});
