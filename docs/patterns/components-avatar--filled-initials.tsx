// @thewhatmatters/wmds@0.11.15 · Pattern — filled initials
// Storybook: Components/Avatar → Pattern — filled initials (?path=/story/components-avatar--filled-initials)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { Avatar } from "@thewhatmatters/wmds";

export function BrandList({ brands }: { brands: { id: string; name: string; src?: string }[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {brands.map((brand) => (
        <li key={brand.id} className="flex items-center gap-3">
          <Avatar name={brand.name} src={brand.src} size="smd" appearance="filled" fallback="empty" decorative />
          <span>{brand.name || "Unnamed brand"}</span>
        </li>
      ))}
    </ul>
  );
}
