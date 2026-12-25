import { Play } from "lucide-react";
import {
  forwardRef,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributeReferrerPolicy,
  type ReactNode,
} from "react";
import { cn } from "../../../lib/cn";
import { useFit } from "../../../lib/useFit";
import { Button } from "../../atoms/Button/Button";
import {
  chooseEmbedPlayerButtonFit,
  embedPlayerButtonPillClasses,
  embedPlayerButtonPlaceClasses,
  embedPlayerFrameClasses,
  embedPlayerFrameStyle,
  embedPlayerGroundClasses,
  embedPlayerIframeClasses,
  embedPlayerPosterClasses,
  embedPlayerRootClasses,
  type EmbedPlayerFit,
} from "./embedPlayerStyles";

export { embedPlayerFits, type EmbedPlayerFit } from "./embedPlayerStyles";

/** Layout-only — width, margin, grid placement. */
export type EmbedPlayerLayoutClassName = string;

export interface EmbedPlayerProps {
  /** What the video is called. Names the player, and is read after the play button's own words. */
  title: string;
  /**
   * The address of the other site's player. Nothing is asked of it before the press. A new address brings the still back.
   * Leave it out when the video can't play here: then the still is all there is, with no button on it.
   */
  src?: string;
  /** The still, shown whole. Serve it from your own address, or the visitor's browser contacts the other site for it. */
  poster?: string;
  /** Width divided by height. Default `16 / 9`; an upright video is `9 / 16`. */
  ratio?: number;
  /** `width` (default): as wide as its place. `box`: whole and centred in a place with a set width and height. */
  fit?: EmbedPlayerFit;
  /**
   * The grey behind a picture that doesn't fill the frame, or where there is none. Default `true`. `false` when the box
   * around the player has a ground of its own (`bg-neutral`): the grey is see-through, and two would add up to a darker one.
   */
  ground?: boolean;
  /** The words on the play button. Default "Play video". */
  playLabel?: string;
  /** What the player may do, as the iframe's own `allow`: "autoplay; fullscreen". Nothing extra by default. */
  allow?: string;
  /**
   * How much of the page's address the other site gets. Default `strict-origin-when-cross-origin`: your site's name,
   * never the page. Stated on the iframe, so a setting for the whole page can't change it.
   */
  referrerPolicy?: HTMLAttributeReferrerPolicy;
  id?: string;
  className?: EmbedPlayerLayoutClassName;
}

/** The surface pill around the button. It measures the words, so none of them breaks while there is room to give. */
function ButtonPill({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useFit(ref, chooseEmbedPlayerButtonFit);
  return (
    <div ref={ref} className={embedPlayerButtonPillClasses} data-slot="button">
      {children}
    </div>
  );
}

interface PlayerProps {
  title: string;
  src: string;
  allow?: string;
  referrerPolicy: HTMLAttributeReferrerPolicy;
  /** The player goes, and it had the focus. */
  onFocusLost: (lost: boolean) => void;
}

/** The other site's page. It takes the focus when it comes, because the button that had it is gone. */
function Player({ title, src, allow, referrerPolicy, onFocusLost }: PlayerProps) {
  const ref = useRef<HTMLIFrameElement>(null);
  useLayoutEffect(() => {
    const iframe = ref.current;
    onFocusLost(false);
    iframe?.focus({ preventScroll: true });
    // Runs before React takes the iframe out, so the focus is still where it was.
    return () => onFocusLost(iframe != null && document.activeElement === iframe);
  }, [onFocusLost]);
  return (
    <iframe
      ref={ref}
      title={title}
      allow={allow}
      referrerPolicy={referrerPolicy}
      src={src}
      className={embedPlayerIframeClasses}
      data-slot="player"
    />
  );
}

/**
 * A place for another site's player: your still with a play button, and nothing asked of the other site until someone
 * presses it. Then the player takes the place of both, with nothing over it. For your own files, use a video element.
 */
export const EmbedPlayer = forwardRef<HTMLDivElement, EmbedPlayerProps>(function EmbedPlayer(
  {
    title,
    src,
    poster,
    ratio = 16 / 9,
    fit = "width",
    ground = true,
    playLabel = "Play video",
    allow,
    referrerPolicy = "strict-origin-when-cross-origin",
    id,
    className,
  },
  ref,
) {
  const address = src === "" ? undefined : src;
  /** The address someone pressed play on. Forgotten when it changes, so coming back to a video shows its still. */
  const [pressed, setPressed] = useState<string>();
  if (pressed != null && pressed !== address) setPressed(undefined);
  const playing = address != null && pressed === address;

  const [failedPoster, setFailedPoster] = useState<string>();
  const hasPoster = poster != null && poster !== "" && poster !== failedPoster;
  // A picture can fail before the page's scripts run, and then no event comes.
  const readPoster = useCallback(
    (image: HTMLImageElement | null) => {
      if (image != null && image.complete && image.naturalWidth === 0 && image.currentSrc !== "") setFailedPoster(poster);
    },
    [poster],
  );

  // A player that goes with the focus in it hands it to the button, or the focus would go to the top of the page.
  const buttonRef = useRef<HTMLButtonElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const focusLost = useRef(false);
  const onFocusLost = useCallback((lost: boolean) => {
    focusLost.current = lost;
  }, []);
  useLayoutEffect(() => {
    if (!focusLost.current) return;
    focusLost.current = false;
    const active = document.activeElement;
    if (active != null && active !== document.body) return;
    // No button without an address: the frame keeps the place, out of the tab order.
    (buttonRef.current ?? frameRef.current)?.focus({ preventScroll: true });
  });

  // The play button says what the video is. Without one the still does.
  const stillName = address == null ? title : "";

  return (
    <div
      ref={ref}
      id={id}
      className={cn(embedPlayerRootClasses[fit], className)}
      data-embed-player={playing ? "playing" : "still"}
    >
      <div
        ref={frameRef}
        tabIndex={address == null ? -1 : undefined}
        className={cn(embedPlayerFrameClasses, ground && embedPlayerGroundClasses)}
        style={embedPlayerFrameStyle(fit, ratio, playing)}
        data-slot="frame"
      >
        {playing ? (
          <Player
            key={address}
            title={title}
            src={address}
            allow={allow}
            referrerPolicy={referrerPolicy}
            onFocusLost={onFocusLost}
          />
        ) : (
          <>
            {hasPoster ? (
              <img
                ref={readPoster}
                src={poster}
                alt={stillName}
                className={embedPlayerPosterClasses}
                onError={() => setFailedPoster(poster)}
                data-slot="still"
              />
            ) : stillName !== "" ? (
              <span role="img" aria-label={stillName} className={embedPlayerPosterClasses} />
            ) : null}
            {address != null ? (
              <div className={embedPlayerButtonPlaceClasses}>
                <ButtonPill>
                  <Button
                    ref={buttonRef}
                    role="ghost"
                    icon={<Play />}
                    aria-label={`${playLabel}: ${title}`}
                    onClick={() => setPressed(address)}
                  >
                    {playLabel}
                  </Button>
                </ButtonPill>
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
});
