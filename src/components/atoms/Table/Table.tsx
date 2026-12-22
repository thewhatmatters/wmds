import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { cn } from "../../../lib/cn";
import {
  tableAlignClasses,
  tableBodyClasses,
  tableCaptionClasses,
  tableCellClasses,
  tableClasses,
  tableFitClasses,
  tableFooterClasses,
  tableGridRulesClasses,
  tableHeadWrapClasses,
  tableHeadClasses,
  tableHeaderClasses,
  tableHeaderMutedClasses,
  tableInsetClasses,
  type TableHeaderTone,
  tableRowClasses,
  tableScrollClasses,
  tableStickyClasses,
  tableStickyHeaderClasses,
  tableStickyHeaderScrollClasses,
  type TableAlign,
} from "./tableStyles";

export { tableAligns, tableHeaderTones, type TableAlign, type TableHeaderTone } from "./tableStyles";

/** Layout-only — width, margin, or grid placement. */
export type TableLayoutClassName = string;

export interface TableProps {
  /** `TableCaption`, `TableHeader`, `TableBody`, and `TableFooter`. */
  children: ReactNode;
  /** Names the scrolling region and the table. One of `aria-label` or `aria-labelledby` is required. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /**
   * `rows` (default): a rule under each row. `grid`: rules between the columns and round the outside too, so every
   * cell is a ruled box. Pair it with a `colgroup` for equal columns (a pricing grid whose packages head the columns).
   */
  rules?: "rows" | "grid";
  /**
   * Pin the header row to the top of the page while the rows scroll under it, so a long comparison keeps its
   * column heads in view (a pricing grid's packages). Needs `rules="grid"`: only a table that fits its box can let
   * go of the sideways scroll that would otherwise trap the header. Offset it under a fixed nav with
   * `--table-sticky-top` on a parent.
   */
  stickyHeader?: boolean;
  /**
   * Fit the box: the table is as wide as its box, not its content, and its cells wrap, so it never scrolls
   * sideways inside a narrow box (a bento cell, a card on a phone). Keep it to a few short columns; a wide data
   * table should scroll instead. `rules="grid"` already fits its box.
   */
  fit?: boolean;
  /**
   * In a panel (**Card.Inset** `padding="none"` of a `band` card): the first and last columns sit 20px from the
   * panel's edges. The region and its sideways scroll are unchanged.
   */
  inset?: boolean;
  /** Layout-only — applies to the scroll box. */
  className?: TableLayoutClassName;
}

export interface TableSectionProps {
  children?: ReactNode;
  className?: TableLayoutClassName;
}

export interface TableHeaderProps extends TableSectionProps {
  /** `muted`: a grey column header row (40px, caption labels in the secondary ink). Default `default`. */
  tone?: TableHeaderTone;
}

export interface TableRowProps extends Omit<HTMLAttributes<HTMLTableRowElement>, "className"> {
  children?: ReactNode;
  className?: TableLayoutClassName;
}

export interface TableHeadProps extends Omit<ThHTMLAttributes<HTMLTableCellElement>, "className" | "align"> {
  /** Text alignment of the column. Default `start`. */
  align?: TableAlign;
  /** Pin the column to the start edge while the table scrolls sideways. Set it on every cell of the column. */
  sticky?: boolean;
  /** Content richer than a label (a heading, a price, a button): it wraps, sits at the top of the cell and gets more room. */
  wrap?: boolean;
  className?: TableLayoutClassName;
}

export interface TableCellProps extends Omit<TdHTMLAttributes<HTMLTableCellElement>, "className" | "align"> {
  /** Text alignment of the column. Default `start`. `end` sets tabular figures. */
  align?: TableAlign;
  /** Pin the column to the start edge while the table scrolls sideways. Set it on every cell of the column. */
  sticky?: boolean;
  className?: TableLayoutClassName;
}

export interface TableCaptionProps {
  children: ReactNode;
  className?: TableLayoutClassName;
}

/**
 * Semantic table in a horizontal-scroll box. The box is a focusable `region` named by the table's
 * label, so a keyboard can scroll it; the table never squeezes its columns below their content, unless `fit`.
 */
function Table({ children, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, rules = "rows", stickyHeader, fit, inset, className }: TableProps) {
  const pinHeader = stickyHeader === true && rules === "grid";
  return (
    <div
      role="region"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className={cn(tableScrollClasses, pinHeader && tableStickyHeaderScrollClasses, className)}
    >
      <table className={cn(tableClasses, rules === "grid" && tableGridRulesClasses, fit && tableFitClasses, inset && tableInsetClasses, pinHeader && tableStickyHeaderClasses)} data-rules={rules} data-fit={fit ? "" : undefined} data-inset={inset ? "" : undefined}>
        {children}
      </table>
    </div>
  );
}

function TableHeader({ children, tone = "default", className }: TableHeaderProps) {
  return (
    <thead className={cn(tableHeaderClasses, tone === "muted" && tableHeaderMutedClasses, className)} data-tone={tone === "muted" ? "muted" : undefined}>
      {children}
    </thead>
  );
}

function TableBody({ children, className }: TableSectionProps) {
  return <tbody className={cn(tableBodyClasses, className)}>{children}</tbody>;
}

function TableFooter({ children, className }: TableSectionProps) {
  return <tfoot className={cn(tableFooterClasses, className)}>{children}</tfoot>;
}

function TableRow({ children, className, ...rest }: TableRowProps) {
  return (
    <tr {...rest} className={cn(tableRowClasses, className)}>
      {children}
    </tr>
  );
}

function TableHead({ align = "start", sticky, wrap, scope = "col", className, children, ...rest }: TableHeadProps) {
  return (
    <th {...rest} scope={scope} className={cn(tableHeadClasses, tableAlignClasses[align], sticky && tableStickyClasses, wrap && tableHeadWrapClasses, className)}>
      {children}
    </th>
  );
}

function TableCell({ align = "start", sticky, className, children, ...rest }: TableCellProps) {
  return (
    <td {...rest} className={cn(tableCellClasses, tableAlignClasses[align], sticky && tableStickyClasses, className)}>
      {children}
    </td>
  );
}

function TableCaption({ children, className }: TableCaptionProps) {
  return <caption className={cn(tableCaptionClasses, className)}>{children}</caption>;
}

export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow };
