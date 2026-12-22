import {
  Children,
  Fragment,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import { Reorder, animate, motion, useDragControls, useMotionValue, useReducedMotion, type InertiaOptions } from "motion/react";
import { cn } from "../../../lib/cn";
import { motionTransitionProp } from "../../../lib/motion";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { reorderListMerge, reorderListMove, reorderListPlace, reorderListSort } from "./reorderListMath";
import {
  reorderListBodyClasses,
  reorderListClasses,
  reorderListContentClasses,
  reorderListControlsClasses,
  reorderListEndClasses,
  reorderListFixedClasses,
  reorderListFixedFillClasses,
  reorderListHandleClasses,
  reorderListHandleIdleClasses,
  reorderListLiftClasses,
  reorderListRootClasses,
  reorderListRowClasses,
  reorderListSpaceClasses,
  reorderListStepClasses,
  reorderListStepsClasses,
} from "./reorderListStyles";

/** Layout-only — width, margin, placement — and the `--reorder-list-inset` knob. */
export type ReorderListLayoutClassName = string;

/** One finished move. Places start at 0 and count the movable rows only. */
export interface ReorderListMove {
  /** The row's `value`. */
  value: string;
  /** The row's `name`. */
  name: string;
  from: number;
  to: number;
  /** How many movable rows the list has. */
  count: number;
}

export interface ReorderListLabels {
  /** Default `Move ${name} up`. */
  moveUp?: (name: string) => string;
  /** Default `Move ${name} down`. */
  moveDown?: (name: string) => string;
  /** What screen readers hear after a move. Default "Featured posts moved, 1 of 4". */
  moved?: (move: ReorderListMove) => string;
}

export const reorderListDefaultLabels: Required<ReorderListLabels> = {
  moveUp: (name) => `Move ${name} up`,
  moveDown: (name) => `Move ${name} down`,
  moved: ({ name, to, count }) => `${name} moved, ${to + 1} of ${count}`,
};

export interface ReorderListProps {
  /** The rows' `value`s, first to last. A row it doesn't name goes last; a name without a row keeps its slot. */
  order: readonly string[];
  /** After a press on up or down, or a drop in a new place: the new order, and the row that moved. */
  onOrderChange: (order: string[], move: ReorderListMove) => void;
  /** **ReorderList.Item** and **ReorderList.Fixed** children, written in any order. */
  children: ReactNode;
  /** Announce each move, once and politely. Default `true`; `false` when the app announces it (a **Toast**). */
  announce?: boolean;
  labels?: ReorderListLabels;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: ReorderListLayoutClassName;
}

export interface ReorderListItemProps {
  /** Its id in `order`. */
  value: string;
  /** What the row is called in the buttons' names and the announcement ("Featured posts"). */
  name: string;
  /** The row's content: a name, a line of detail, a link. */
  children: ReactNode;
  /** Controls after the up and down buttons, for example a **Switch**. */
  end?: ReactNode;
}

export interface ReorderListFixedProps {
  /** How many movable rows come before it. It stays there whatever moves. */
  after: number;
  children: ReactNode;
}

interface DragState {
  value: string;
  place: number;
  /** False from the press on the handle until the pointer has moved. */
  moving: boolean;
}

interface ReorderListContextValue {
  rows: string[];
  dragging: DragState | null;
  lifted: string | null;
  /** Changes with the rows' order and with a drag, and nothing else: when Motion measures the rows. */
  layoutKey: string;
  listRef: RefObject<HTMLUListElement | null>;
  labels: Required<ReorderListLabels>;
  step: (value: string, by: -1 | 1) => void;
  grab: (value: string) => void;
  startDrag: (value: string) => void;
  moveDrag: (value: string, offset: number) => void;
  drop: (value: string) => void;
  cancelDrag: () => void;
}

const ReorderListContext = createContext<ReorderListContextValue | null>(null);

function useReorderListContext(part: string): ReorderListContextValue {
  const context = useContext(ReorderListContext);
  if (context == null) throw new Error(`[WMDS ReorderList] <ReorderList.${part}> must be inside <ReorderList>.`);
  return context;
}

/** How long a row takes to slide: 0 for a reader who prefers reduced motion, so it jumps. */
function slideTransition(reduce: boolean) {
  return reduce ? { duration: 0 } : motionTransitionProp("fast-max");
}

type ItemElement = ReactElement<ReorderListItemProps>;
type FixedElement = ReactElement<ReorderListFixedProps>;

function readParts(children: ReactNode, items: ItemElement[] = [], fixed: FixedElement[] = []) {
  for (const child of Children.toArray(children)) {
    if (!isValidElement(child)) continue;
    if (child.type === Fragment) readParts((child.props as { children?: ReactNode }).children, items, fixed);
    else if (child.type === ReorderListFixed) fixed.push(child as FixedElement);
    else if (child.type === ReorderListItem) items.push(child as ItemElement);
    else console.warn("[WMDS ReorderList] Children are <ReorderList.Item> and <ReorderList.Fixed> only.");
  }
  return { items, fixed };
}

function ReorderListRoot({
  order,
  onOrderChange,
  children,
  announce = true,
  labels: labelsProp,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  className,
}: ReorderListProps) {
  const labels = { ...reorderListDefaultLabels, ...labelsProp };
  const reduce = useReducedMotion() ?? false;
  const listRef = useRef<HTMLUListElement>(null);
  const spaceRef = useRef<HTMLDivElement>(null);
  const settleTimer = useRef<number | undefined>(undefined);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [settling, setSettling] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const { items, fixed } = readParts(children);
  const byValue = new Map(items.map((item) => [item.props.value, item]));
  const values = reorderListSort(order, [...byValue.keys()]);

  // A drag is a row and a place, not an order: whatever the app does to the rows meanwhile, the drag applies to them
  // as they are now. When its row is gone, so is the drag.
  const from = drag == null ? -1 : values.indexOf(drag.value);
  const dragging = from === -1 ? null : drag;
  if (drag != null && dragging == null) setDrag(null);
  const rows = dragging == null ? values : reorderListMove(values, from, Math.min(dragging.place, values.length - 1));
  const lifted = dragging?.moving ? dragging.value : settling;

  useEffect(() => () => window.clearTimeout(settleTimer.current), []);

  function rowElements() {
    return Array.from(listRef.current?.querySelectorAll<HTMLElement>(":scope > [data-reorder-row]") ?? []);
  }

  // The grey space sits in the lifted row's slot (its layout box, whatever its transform).
  useLayoutEffect(() => {
    const space = spaceRef.current;
    const row = lifted == null ? null : rowElements()[rows.indexOf(lifted)];
    if (space == null || row == null) return;
    space.style.top = `${row.offsetTop}px`;
    space.style.height = `${row.offsetHeight}px`;
  });

  /** Keep the row lifted while it slides into place, then bring it into view if a scroller hides it. */
  function settle(value: string, reveal: boolean) {
    window.clearTimeout(settleTimer.current);
    const { duration } = slideTransition(reduce);
    setSettling(reduce ? null : value);
    settleTimer.current = window.setTimeout(
      () => {
        setSettling(null);
        if (!reveal) return;
        rowElements()
          .find((row) => row.dataset.reorderRow === value)
          ?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
      },
      Number(duration) * 1000,
    );
  }

  function report(value: string, to: number) {
    const start = values.indexOf(value);
    const item = byValue.get(value);
    if (item == null || to === start || to < 0 || to >= values.length) return;
    const move: ReorderListMove = { value, name: item.props.name, from: start, to, count: values.length };
    onOrderChange(reorderListMerge(order, reorderListMove(values, start, to)), move);
    if (!announce) return;
    const text = labels.moved(move);
    // The same words twice are no change to a live region, so a repeat gets a trailing no-break space.
    setMessage((previous) => (previous === text ? `${text}\u00a0` : text));
  }

  const context: ReorderListContextValue = {
    rows,
    dragging,
    lifted,
    layoutKey: `${rows.join("\n")}|${dragging?.value ?? ""}`,
    listRef,
    labels,
    step: (value, by) => {
      if (dragging != null) return;
      report(value, values.indexOf(value) + by);
      settle(value, true);
    },
    grab: (value) => {
      window.clearTimeout(settleTimer.current);
      setSettling(null);
      setDrag({ value, place: values.indexOf(value), moving: false });
    },
    startDrag: (value) => setDrag((current) => (current?.value === value ? { ...current, moving: true } : current)),
    moveDrag: (value, offset) => {
      const boxes = rowElements().map((row) => ({ top: row.offsetTop, height: row.offsetHeight }));
      const place = reorderListPlace(boxes, rows.indexOf(value), offset);
      setDrag((current) => (current?.value === value && current.place !== place ? { ...current, place } : current));
    },
    drop: (value) => {
      if (dragging?.value !== value) return;
      setDrag(null);
      settle(value, false);
      report(value, rows.indexOf(value));
    },
    cancelDrag: () => {
      if (dragging == null) return;
      setDrag(null);
      if (dragging.moving) settle(dragging.value, false);
    },
  };

  // One flat, keyed list, so the fixed rows keep their element while others move around them.
  const fixedRows = fixed.map((element, index) => ({
    after: Math.min(Math.max(0, element.props.after), values.length),
    element: cloneElement(element, { key: `fixed:${index}` }),
  }));
  const fixedAt = (count: number) => fixedRows.filter(({ after }) => after === count).map(({ element }) => element);

  return (
    <ReorderListContext.Provider value={context}>
      <div className={cn(reorderListRootClasses, className)}>
        {lifted != null ? <div ref={spaceRef} aria-hidden className={reorderListSpaceClasses} /> : null}
        {/* Reorder drags, scrolls a panel at its edges and slides the rows. The place comes from `moveDrag`, which also
            holds while the pointer rests and the panel scrolls, so its own `onReorder` has nothing to do. */}
        <Reorder.Group
          ref={listRef}
          axis="y"
          values={rows}
          onReorder={() => {}}
          // Safari drops the list role from a list without markers.
          role="list"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          className={reorderListClasses}
        >
          {fixedAt(0)}
          {rows.flatMap((value, index) => [
            cloneElement(byValue.get(value)!, { key: `row:${value}` }),
            ...fixedAt(index + 1),
          ])}
        </Reorder.Group>
        {announce ? (
          <p role="status" className="sr-only">
            {message}
          </p>
        ) : null}
      </div>
    </ReorderListContext.Provider>
  );
}

function ReorderListItem({ value, name, children, end }: ReorderListItemProps) {
  const list = useReorderListContext("Item");
  const reduce = useReducedMotion() ?? false;
  const controls = useDragControls();
  const y = useMotionValue(0);
  const index = list.rows.indexOf(value);
  const alone = list.rows.length < 2;
  const held = list.dragging?.value === value;
  const moving = held && list.dragging?.moving === true;
  const transition = slideTransition(reduce);

  const { cancelDrag } = list;
  const cancelRef = useRef(() => {});
  useLayoutEffect(() => {
    cancelRef.current = () => {
      controls.cancel();
      animate(y, 0, transition);
      cancelDrag();
    };
  });

  // Taken away mid-drag (the app dropped the row, or the panel closed): Motion only lets go of its page-wide drag lock
  // when the drag ends, so end it here or no list on the page can be dragged again.
  useLayoutEffect(() => () => controls.cancel(), [controls]);

  useEffect(() => {
    if (!held) return undefined;
    const cancel = () => cancelRef.current();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // Capture on the window, and stop it there: the Popover or Sheet around the list must not close.
      event.preventDefault();
      event.stopImmediatePropagation();
      cancel();
    };
    // A release the page never saw (outside the window, under a system menu): the next move has no button down.
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.buttons === 0) cancel();
    };
    // A press that never became a drag. After a drag, `onDragEnd` drops the row.
    const onPointerUp = () => {
      if (!moving) cancel();
    };
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("pointermove", onPointerMove, true);
    window.addEventListener("pointerup", onPointerUp, true);
    window.addEventListener("pointercancel", cancel, true);
    window.addEventListener("blur", cancel);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("pointermove", onPointerMove, true);
      window.removeEventListener("pointerup", onPointerUp, true);
      window.removeEventListener("pointercancel", cancel, true);
      window.removeEventListener("blur", cancel);
    };
  }, [held, moving]);

  const grab = (event: ReactPointerEvent) => {
    if (event.pointerType !== "mouse" || event.button !== 0 || event.ctrlKey || alone) return;
    list.grab(value);
    controls.start(event);
  };

  const press = (by: -1 | 1) => (event: MouseEvent<HTMLButtonElement>) => {
    // Safari doesn't focus a button on click.
    event.currentTarget.focus({ preventScroll: true });
    list.step(value, by);
  };

  return (
    <Reorder.Item
      value={value}
      data-reorder-row={value}
      data-lifted={list.lifted === value ? "" : undefined}
      data-dragging={moving ? "" : undefined}
      layout="position"
      layoutDependency={list.layoutKey}
      transition={{ layout: transition }}
      style={{ y }}
      dragListener={false}
      dragControls={controls}
      // Kept inside the list, so a dragged row never makes the panel around it longer. Only while held: Motion rescales
      // the offset of a constrained row whenever the list changes size.
      dragConstraints={held ? list.listRef : undefined}
      dragElastic={0}
      dragMomentum={false}
      dragTransition={{ type: "tween", ...transition } as InertiaOptions}
      onDragStart={() => list.startDrag(value)}
      onDrag={() => list.moveDrag(value, y.get())}
      // Motion ends a cancelled pointer's drag the way it ends a drop.
      onDragEnd={(event) => (event.type === "pointercancel" ? cancelRef.current() : list.drop(value))}
      className={reorderListRowClasses}
    >
      <span aria-hidden className={reorderListLiftClasses} />
      <span
        aria-hidden
        data-reorder-handle=""
        className={cn(reorderListHandleClasses, alone && reorderListHandleIdleClasses)}
        onPointerDown={grab}
      >
        <GripVertical />
      </span>
      <div className={reorderListBodyClasses}>
        <div className={reorderListContentClasses}>{children}</div>
        <div className={reorderListControlsClasses}>
          <div className={reorderListStepsClasses}>
            <IconButton
              icon={<ArrowUp />}
              size="sm"
              title=""
              aria-label={list.labels.moveUp(name)}
              disabled={index <= 0}
              onClick={press(-1)}
              className={reorderListStepClasses}
            />
            <IconButton
              icon={<ArrowDown />}
              size="sm"
              title=""
              aria-label={list.labels.moveDown(name)}
              disabled={index >= list.rows.length - 1}
              onClick={press(1)}
              className={reorderListStepClasses}
            />
          </div>
          {end != null ? <div className={reorderListEndClasses}>{end}</div> : null}
        </div>
      </div>
    </Reorder.Item>
  );
}

/** `after` is read by the list, which puts the row in its place. */
function ReorderListFixed({ children }: ReorderListFixedProps) {
  const list = useReorderListContext("Fixed");
  const reduce = useReducedMotion() ?? false;
  return (
    <motion.li
      layout="position"
      layoutDependency={list.layoutKey}
      transition={{ layout: slideTransition(reduce) }}
      className={reorderListFixedClasses}
    >
      <span aria-hidden className={reorderListFixedFillClasses} />
      <span className="relative min-w-0 wrap-anywhere">{children}</span>
    </motion.li>
  );
}

/**
 * A list people put in their own order: up and down buttons on every row, a drag handle for a mouse, and
 * rows of the app's own content. Controlled: `order` in, `onOrderChange` out.
 */
export const ReorderList = Object.assign(ReorderListRoot, {
  Item: ReorderListItem,
  Fixed: ReorderListFixed,
});
