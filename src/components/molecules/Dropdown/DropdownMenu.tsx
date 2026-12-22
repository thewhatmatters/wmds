import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/cn";
import { dropdownMenuClasses, dropdownMenuListClasses, dropdownMenuScrollerClasses } from "./dropdownStyles";

/** Layout-only — width and positioning come from the anchor or inline style. */
export type DropdownMenuLayoutClassName = string;

export interface DropdownMenuProps extends HTMLAttributes<HTMLUListElement> {
  children: ReactNode;
  className?: DropdownMenuLayoutClassName;
}

/**
 * Floating list shell — compose **Dropdown.Item** rows inside. Two elements: the panel (edge, corners,
 * fill, shadow; `className` and `style` — the position and max height — land here) clips the list, which
 * scrolls and takes every other prop (`id`, `ref`, role, name, handlers), so its scrollbar keeps the
 * panel's rounded corners.
 */
export function DropdownMenu({ children, className, style, ...props }: DropdownMenuProps) {
  return (
    <div data-dropdown-panel="" style={style} className={cn(dropdownMenuClasses, className)}>
      <ul {...props} className={cn(dropdownMenuScrollerClasses, dropdownMenuListClasses)}>
        {children}
      </ul>
    </div>
  );
}
