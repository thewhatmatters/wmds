// @thewhatmatters/wmds@0.11.14 · Pattern — plain end arrow
// Storybook: Components/Button/Button → Pattern — plain end arrow (?path=/story/components-button-button--plain-end-arrow)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { Button } from "@thewhatmatters/wmds";
import { ArrowRight } from "lucide-react";

export function SeeKitLink({ name, href }: { name: string; href: string }) {
  return (
    <Button role="secondary" render={<a href={href} />} endIcon={<ArrowRight />} endIconAppearance="plain">
      {`See ${name}’s kit`}
    </Button>
  );
}
