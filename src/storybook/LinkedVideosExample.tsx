/** The live twin of **Pattern — linked videos in a dialog**, also drawn by the checks (`EmbedPlayerInteractions`). */
import { useState } from "react";
import { ChevronLeft, ChevronRight, SquareArrowOutUpRight } from "lucide-react";
import { Button } from "../components/atoms/Button/Button";
import { IconButton } from "../components/atoms/IconButton/IconButton";
import { EmbedPlayer } from "../components/molecules/EmbedPlayer/EmbedPlayer";
import { Dialog } from "../components/organisms/Dialog/Dialog";

export interface LinkedVideo {
  id: string;
  /** The video's own title. */
  title: string;
  /** Its picture, served from your own address. */
  picture: string;
  /** Upright (9:16); a wide video is 16:9. */
  upright?: boolean;
  /** The player's address, or `null` when the video can't play on your site. */
  playerSrc: string | null;
  /** Where to watch it. */
  href: string;
}

export interface LinkedVideosProps {
  videos: LinkedVideo[];
  /** The other site's name: "Acme". */
  site: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LinkedVideos({ videos, site, open, onOpenChange }: LinkedVideosProps) {
  const [index, setIndex] = useState(0);
  const video = videos[index];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Dialog.Content size="xl" title={`${site} video`} initialFocus="dialog">
        <Dialog.Body
          label="About the video"
          media={
            <div
              className={
                video.upright
                  ? "h-[62dvh] rounded-[var(--radius-card-body)] bg-neutral"
                  : "grid grid-cols-[minmax(0,1fr)] items-center rounded-[var(--radius-card-body)] bg-neutral h-[62dvh] max-sm:h-auto"
              }
            >
              <EmbedPlayer
                title={video.title}
                src={video.playerSrc ?? undefined}
                poster={video.picture}
                ratio={video.upright ? 9 / 16 : 16 / 9}
                fit={video.upright ? "box" : "width"}
                ground={false}
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
              />
            </div>
          }
        >
          <p>{video.title}</p>
        </Dialog.Body>
        <Dialog.Footer
          start={
            <div className="-ms-3 flex items-center gap-1">
              <IconButton
                icon={<ChevronLeft strokeWidth={2} />}
                aria-label="Previous video"
                disabled={index === 0}
                onClick={() => setIndex(index - 1)}
              />
              <IconButton
                icon={<ChevronRight strokeWidth={2} />}
                aria-label="Next video"
                disabled={index === videos.length - 1}
                onClick={() => setIndex(index + 1)}
              />
              <p aria-live="polite" className="type-supporting ms-1 text-muted">
                <span className="max-sm:sr-only">Video </span>
                {index + 1} of {videos.length}
              </p>
            </div>
          }
        >
          <Button
            role="ghost"
            external
            externalIcon={false}
            icon={<SquareArrowOutUpRight strokeWidth={2} />}
            render={<a href={video.href} />}
            className="max-sm:!w-auto max-sm:justify-self-end -me-4 !pe-4 max-sm:-ms-2 max-sm:justify-end"
          >
            {video.playerSrc != null ? "View" : "Watch"} on {site}
          </Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog>
  );
}
