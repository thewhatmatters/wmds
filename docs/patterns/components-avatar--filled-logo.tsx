// @thewhatmatters/wmds@0.11.15 · Pattern — one-colour logo
// Storybook: Components/Avatar → Pattern — one-colour logo (?path=/story/components-avatar--filled-logo)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { Avatar } from "@thewhatmatters/wmds";

export function BrandLogoList({ brands }: { brands: { id: string; name: string; logo?: string }[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {brands.map((brand) => (
        <li key={brand.id} className="flex items-center gap-3">
          <Avatar name={brand.name} logo={brand.logo} size="smd" appearance="filled" decorative />
          <span>{brand.name}</span>
        </li>
      ))}
    </ul>
  );
}
