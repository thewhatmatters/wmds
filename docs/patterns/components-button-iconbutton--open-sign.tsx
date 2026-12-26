// @thewhatmatters/wmds@0.11.14 · Pattern — open sign on a picture
// Storybook: Components/Button/IconButton → Pattern — open sign on a picture (?path=/story/components-button-iconbutton--open-sign)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { Maximize2 } from "lucide-react";
import { IconButton, Media } from "@thewhatmatters/wmds";

export interface PostPictureProps {
  src: string;
  alt: string;
  /** "Open post 1: Five breakfast tacos". */
  openLabel: string;
  onOpen: () => void;
}

export function PostPicture({ src, alt, openLabel, onOpen }: PostPictureProps) {
  return (
    <div className="relative w-56">
      <Media src={src} alt={alt} ratio="4/5" />
      <IconButton
        emphasis="surface"
        size="2xs"
        className="absolute bottom-2.5 left-2.5"
        icon={<Maximize2 strokeWidth={2} />}
        aria-label={openLabel}
        aria-haspopup="dialog"
        title=""
        onClick={onOpen}
      />
    </div>
  );
}
