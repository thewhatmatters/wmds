import { useRender } from "@base-ui/react/use-render";
import { useId, type AnchorHTMLAttributes, type MouseEvent, type ReactElement, type ReactNode } from "react";
import { SquareArrowOutUpRight } from "lucide-react";
import { cn } from "../../../lib/cn";
import { DisabledReason } from "../Tooltip/DisabledReason";
import {
  textLinkClassesFor,
  textLinkDisabledClassesFor,
  textLinkExternalIconClasses,
  type TextLinkTone,
  type TextLinkVariant,
} from "./textLinkStyles";

export { textLinkTones, textLinkVariants, type TextLinkTone, type TextLinkVariant } from "./textLinkStyles";

/** Layout-only — margin or placement; not for changing the link treatment. */
export type TextLinkLayoutClassName = string;

export interface TextLinkProps
  extends Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    "children" | "className" | "href" | "target"
  > {
  /** Where the link goes. Leave it out when `render` carries the destination. */
  href?: string;
  /**
   * Compose the link onto another element (Base UI `render`) — `render={<Link href="/blog/post" />}`
   * for a router link. The treatment, the focus ring, and `external` stay the same.
   */
  render?: ReactElement;
  children: ReactNode;
  /**
   * `prose` (default) — medium weight with a solid underline, for links inside body copy.
   * `quiet` — no underline at rest, an underline on hover and focus; inherits the surrounding size
   * and weight. For headline-size text and list titles.
   */
  variant?: TextLinkVariant;
  /**
   * The link's ink: `default` (the text colour) or `brand` (`--color-brand`, for example a footer's
   * nav links). The underline and the focus ring stay the variant's.
   */
  tone?: TextLinkTone;
  /**
   * Marks a link that leaves the site: appends the external-destination icon. Opens in the same tab unless
   * `newTab` is set (Links rule K9).
   */
  external?: boolean;
  /**
   * Opt-in: open in a new tab. Adds "(opens in a new tab)" to the accessible name and `rel="noopener noreferrer"`.
   * Use it only when leaving the page would lose the reader's work.
   */
  newTab?: boolean;
  /**
   * The link can't be followed yet. It stays in the tab order as a link (`aria-disabled`, no `href`, so nothing opens
   * it), dimmed to 70% with no hover change; `render` and `onClick` are left out. Say why in `disabledReason`.
   */
  disabled?: boolean;
  /**
   * Why it is disabled: a **Tooltip** on the link (hover, keyboard focus, a tap), and read with it. Pass it all the
   * time, not only while `disabled`, and the link keeps the focus when it is enabled.
   */
  disabledReason?: ReactNode;
  /** Layout-only: margin or placement. */
  className?: TextLinkLayoutClassName;
}

/** Swallows a press on a disabled link, as a disabled **Button** does. */
function preventActivation(event: MouseEvent) {
  event.preventDefault();
  event.stopPropagation();
}

/** Inline text navigation — the solid-underline prose link, or a quiet link for titles. */
export function TextLink({
  href,
  render,
  children,
  variant = "prose",
  tone = "default",
  external = false,
  newTab = false,
  disabled = false,
  disabledReason,
  className,
  rel,
  ...anchorProps
}: TextLinkProps) {
  const reasonId = useId();
  const opensNewTab = newTab && !disabled;
  const safeRel = opensNewTab && rel == null ? "noopener noreferrer" : rel;

  if (href == null && render == null) {
    console.warn("[WMDS TextLink] Pass `href`, or `render` with a link that carries it.");
  }

  const link = useRender({
    render: disabled ? undefined : render,
    defaultTagName: "a",
    props: {
      ...anchorProps,
      ...(href != null && !disabled ? { href } : null),
      ...(opensNewTab ? { target: "_blank" } : null),
      ...(safeRel != null ? { rel: safeRel } : null),
      ...(disabled
        ? {
            role: "link",
            tabIndex: anchorProps.tabIndex ?? 0,
            "aria-disabled": true,
            "aria-describedby":
              [anchorProps["aria-describedby"], disabledReason != null && reasonId].filter(Boolean).join(" ") || undefined,
            onClick: preventActivation,
          }
        : null),
      className: cn(disabled ? textLinkDisabledClassesFor(variant) : textLinkClassesFor(variant, tone), className),
      children: (
        <>
          {children}
          {external ? <SquareArrowOutUpRight className={textLinkExternalIconClasses} strokeWidth={2} aria-hidden /> : null}
          {opensNewTab ? <span className="sr-only"> (opens in a new tab)</span> : null}
        </>
      ),
    },
  });

  // A router's link is another element than the disabled one, and may not take the tooltip's ref: it stays as it is.
  if (disabledReason == null || (render != null && !disabled)) return link;
  return (
    <DisabledReason id={reasonId} reason={disabled ? disabledReason : null}>
      {link}
    </DisabledReason>
  );
}
