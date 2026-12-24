import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { MotionConfigContext } from "motion/react";
import {
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { cn } from "../../../lib/cn";
import { resolveReducedMotion } from "../../../lib/reducedMotion";
import { useDelayedLoading } from "../../../lib/useDelayedLoading";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { Slider } from "../../atoms/Slider/Slider";
import { sliderEmptyClasses, sliderRailClasses, sliderTravelClasses } from "../../atoms/Slider/sliderStyles";
import {
  videoPlayerActionClasses,
  videoPlayerActionPlaceClasses,
  videoPlayerBarClasses,
  videoPlayerButtonClasses,
  videoPlayerFrameClasses,
  videoPlayerFrameStyle,
  videoPlayerPositionClasses,
  videoPlayerPosterClasses,
  videoPlayerRootClasses,
  videoPlayerVideoClasses,
  type VideoPlayerFit,
} from "./videoPlayerStyles";
import { videoPlayerClock, videoPlayerStep } from "./videoPlayerTime";

export { videoPlayerFits, type VideoPlayerFit } from "./videoPlayerStyles";

/** Layout-only — width, margin, grid placement. */
export type VideoPlayerLayoutClassName = string;

/** What the app knows about the address: still asking for one (`pending`), has one (`ready`), or there is none (`none`). */
export type VideoPlayerSource = { status: "pending" } | { status: "ready"; src: string } | { status: "none" };

/** What the player shows. `loading` also covers `pending`, and a video that failed until the app gives a new source. */
export type VideoPlayerState = "loading" | "playing" | "paused" | "none";

export interface VideoPlayerLabels {
  /** Default "Play". */
  play: string;
  /** Default "Pause". */
  pause: string;
  /** Default "Mute". */
  mute: string;
  /** Default "Unmute". */
  unmute: string;
  /** Name of the position control. Default "Position". */
  position: string;
  /** The position as it is spoken; both in seconds. Default "0:12 of 0:48". */
  positionValue: (time: number, duration: number) => string;
  /** Said once while the video loads. Default "Loading video". */
  loading: string;
  /** Said once when there is no video. Default "Video not available". */
  none: string;
}

const defaultLabels: VideoPlayerLabels = {
  play: "Play",
  pause: "Pause",
  mute: "Mute",
  unmute: "Unmute",
  position: "Position",
  positionValue: (time, duration) => `${videoPlayerClock(time)} of ${videoPlayerClock(duration)}`,
  loading: "Loading video",
  none: "Video not available",
};

export interface VideoPlayerProps {
  /** What the video is, for screen readers: "Reel: carrots and night vision". */
  "aria-label": string;
  /** The address, or that there is none yet, or none at all. */
  source: VideoPlayerSource;
  /** The cover: shown until the video has a picture, and in full when there is no video. */
  poster?: string;
  /** Width divided by height, held until the cover or the video says its own. Default `9 / 16`. */
  ratio?: number;
  /** `width` (default): as wide as its place. `box`: whole and centred in a place with a set width and height. */
  fit?: VideoPlayerFit;
  /** Start by itself. Never with reduced motion. Leave the sound off, or a browser will. Default `false`. */
  autoPlay?: boolean;
  /** Start again at the end. Default `false`. */
  loop?: boolean;
  /** Sound off, when the app holds the choice (to keep it for the next video). */
  muted?: boolean;
  /** Sound off at the start, when the player holds the choice. Default `true`. */
  defaultMuted?: boolean;
  /** The sound went off or on: a press, or the browser refused sound (then `true`). */
  onMutedChange?: (muted: boolean) => void;
  /**
   * This address can't be loaded or played. Once per address. The player shows loading until you give a new `source`:
   * another address, or `{ status: "none" }`.
   */
  onFail?: (src: string) => void;
  /** The state on screen, at the start and when it changes. For a time limit on loading. */
  onStateChange?: (state: VideoPlayerState) => void;
  /** One action for when there is no video, on a surface pill where the bar would be: a ghost **Button**. */
  action?: ReactNode;
  /** Words. Anything left out keeps its default. */
  labels?: Partial<VideoPlayerLabels>;
  /** The play button, to put the focus on it. As a selector: `[data-video-player-play]`. */
  playRef?: Ref<HTMLButtonElement>;
  id?: string;
  className?: VideoPlayerLayoutClassName;
}

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** What the video element said. Never what we last asked of it. */
interface VideoView {
  /** `waiting`: no answer yet. `failed`: this address is no good. */
  phase: "waiting" | "settled" | "failed";
  paused: boolean;
  /** The video has a picture of its own, so the cover can go. */
  pictured: boolean;
  duration: number | null;
  ratio: number | null;
}

const newView: VideoView = { phase: "waiting", paused: true, pictured: false, duration: null, ratio: null };

/** Tells when it is taken off the page with the focus inside. */
function FocusWatch({
  onLost,
  dir,
  className,
  children,
}: {
  onLost: () => void;
  dir?: "ltr";
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = ref.current;
    // Runs before React takes the element out, so the focus is still where it was.
    return () => {
      if (element?.contains(document.activeElement)) onLost();
    };
  }, [onLost]);
  return (
    <div ref={ref} dir={dir} className={className}>
      {children}
    </div>
  );
}

interface VideoPositionProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  duration: number;
  playing: boolean;
  labels: VideoPlayerLabels;
}

/** Position on the track. Its own component, so only the track draws again while the video plays. */
function VideoPosition({ videoRef, duration, playing, labels }: VideoPositionProps) {
  const [time, setTime] = useState(0);
  /** Where the finger is. While it is down, the video doesn't move the thumb. */
  const [held, setHeld] = useState<number | null>(null);
  const heldNow = useRef<number | null>(null);
  const hold = (value: number | null) => {
    heldNow.current = value;
    setHeld(value);
  };

  /** A still picture follows the finger, one jump at a time. A playing one plays on until the finger lets go. */
  const followFinger = useCallback(() => {
    const video = videoRef.current;
    if (heldNow.current == null || video == null || !video.paused || video.seeking) return;
    if (Math.abs(video.currentTime - heldNow.current) > 0.02) video.currentTime = heldNow.current;
  }, [videoRef]);

  useLayoutEffect(() => {
    const video = videoRef.current;
    if (video == null) return;
    const read = () => setTime(videoPlayerStep(video.currentTime, duration));
    let frame = 0;
    const follow = () => {
      read();
      frame = requestAnimationFrame(follow);
    };
    if (playing) follow();
    else read();
    video.addEventListener("timeupdate", read);
    video.addEventListener("seeked", read);
    video.addEventListener("seeked", followFinger);
    return () => {
      cancelAnimationFrame(frame);
      video.removeEventListener("timeupdate", read);
      video.removeEventListener("seeked", read);
      video.removeEventListener("seeked", followFinger);
    };
  }, [videoRef, duration, playing, followFinger]);

  return (
    <Slider
      aria-label={labels.position}
      value={held ?? time}
      max={duration}
      step={0.01}
      keyStep={1}
      largeStep={10}
      valueText={(value) => labels.positionValue(value, duration)}
      onValueChange={(value) => {
        hold(value);
        followFinger();
      }}
      onValueCommit={(value) => {
        if (videoRef.current != null) videoRef.current.currentTime = value;
        setTime(value);
        hold(null);
      }}
    />
  );
}

/**
 * An upright video someone opened, whole and never cropped, with one bar on the picture: play or pause, position and
 * sound. The buttons follow the video's own events. Not for moving backgrounds.
 */
export const VideoPlayer = forwardRef<HTMLDivElement, VideoPlayerProps>(function VideoPlayer(
  {
    "aria-label": ariaLabel,
    source,
    poster,
    ratio = 9 / 16,
    fit = "width",
    autoPlay = false,
    loop = false,
    muted: mutedProp,
    defaultMuted = true,
    onMutedChange,
    onFail,
    onStateChange,
    action,
    labels: labelsProp,
    playRef,
    id,
    className,
  },
  ref,
) {
  const labels = { ...defaultLabels, ...labelsProp };
  const src = source.status === "ready" ? source.src : null;

  const videoRef = useRef<HTMLVideoElement>(null);
  const barPlayRef = useRef<HTMLButtonElement | null>(null);
  const actionRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState(newView);
  const [ownMuted, setOwnMuted] = useState(defaultMuted);
  const wantedMuted = mutedProp ?? ownMuted;
  /** What the video does, which is not always what was asked. */
  const [videoMuted, setVideoMuted] = useState(wantedMuted);
  const [cover, setCover] = useState<{ src?: string; ratio?: number; failed?: boolean }>({});
  const { reducedMotion: reducedMotionConfig } = useContext(MotionConfigContext);

  /** One per address. `over` once the address has gone, so a late answer about it says nothing. */
  const attempt = useRef<{ src: string; over: boolean; failed: boolean } | null>(null);
  const startedItself = useRef(false);

  const state: VideoPlayerState =
    source.status === "none"
      ? "none"
      : src == null || view.phase !== "settled"
        ? "loading"
        : view.paused
          ? "paused"
          : "playing";

  // The newest props, for handlers that outlive a render.
  const latest = useRef({ autoPlay, wantedMuted, onMutedChange, onFail, onStateChange, reducedMotionConfig });
  useLayoutEffect(() => {
    latest.current = { autoPlay, wantedMuted, onMutedChange, onFail, onStateChange, reducedMotionConfig };
  });

  const fail = () => {
    const current = attempt.current;
    if (current == null || current.failed) return;
    current.failed = true;
    setView((last) => ({ ...last, phase: "failed", paused: true }));
    latest.current.onFail?.(current.src);
  };

  /** The video has answered: from here on it is playing or paused. */
  const settle = () => {
    const video = videoRef.current;
    if (video == null || attempt.current == null) return;
    setView((last) => (last.phase === "failed" ? last : { ...last, phase: "settled", paused: video.paused }));
  };

  /**
   * An iPhone saving data loads nothing before a press: it is idle with no facts, and nothing more is coming, so show
   * play. A bad address goes idle too, just before its error, hence the wait.
   */
  const showPlayIfIdle = () => {
    const video = videoRef.current;
    const mine = attempt.current;
    if (video == null || mine == null || startedItself.current) return;
    setTimeout(() => {
      if (!mine.over && !mine.failed && video.networkState === HTMLMediaElement.NETWORK_IDLE) settle();
    }, 250);
  };

  /** `play` fires before there is a picture, so on its own it doesn't end the loading. */
  const readPaused = () => {
    const video = videoRef.current;
    if (video != null) setView((last) => (last.phase === "settled" ? { ...last, paused: video.paused } : last));
  };

  const play = () => {
    const video = videoRef.current;
    const mine = attempt.current;
    if (video == null || mine == null) return;
    video.play()?.catch((error: unknown) => {
      // The address changed or the player went: play() is rejected then too, and that is not a failure.
      if (mine.over) return;
      const reason = error instanceof Error ? error.name : "";
      if (reason === "NotSupportedError") fail();
      else if (reason === "NotAllowedError" && !video.muted) {
        // Refused with sound: the picture matters more. `volumechange` tells the app.
        video.muted = true;
        play();
      } else settle();
    });
  };

  /** Sound on or off on the element itself. A browser that refuses sound pauses the video: then stay muted and go on. */
  const applyMuted = (next: boolean) => {
    const video = videoRef.current;
    if (video == null || video.muted === next) return;
    const wasPlaying = !video.paused;
    video.muted = next;
    if (!next && wasPlaying && video.paused) {
      video.muted = true;
      play();
    }
  };

  // React writes `muted` as a property only, and iPhone reads the attribute too. The address is set after it (below)
  // and is not in server HTML, so nothing can start with sound.
  useLayoutEffect(() => {
    videoRef.current?.toggleAttribute("muted", wantedMuted);
    applyMuted(wantedMuted);
  }, [wantedMuted]);

  // One address, from start to finish.
  useLayoutEffect(() => {
    const video = videoRef.current;
    if (video == null || src == null) return;
    const mine = { src, over: false, failed: false };
    attempt.current = mine;
    video.src = src;
    startedItself.current =
      latest.current.autoPlay &&
      !resolveReducedMotion(window.matchMedia(reducedMotionQuery).matches, latest.current.reducedMotionConfig);
    if (startedItself.current) play();
    return () => {
      mine.over = true;
      attempt.current = null;
      startedItself.current = false;
      // Without the last two the browser downloads the rest.
      video.pause();
      video.removeAttribute("src");
      video.load();
      setView(newView);
    };
  }, [src]);

  // Reduced motion switched on while it plays by itself: it stops. A video someone started goes on.
  useEffect(() => {
    const query = window.matchMedia(reducedMotionQuery);
    const onChange = () => {
      if (query.matches && startedItself.current) videoRef.current?.pause();
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    latest.current.onStateChange?.(state);
  }, [state]);

  const onPress = () => {
    const video = videoRef.current;
    if (video == null || state === "loading" || state === "none") return;
    startedItself.current = false;
    if (video.paused) play();
    else video.pause();
  };

  const onSoundPress = () => {
    const next = !(videoRef.current?.muted ?? videoMuted);
    setOwnMuted(next);
    latest.current.onMutedChange?.(next);
    // The app asked for this before and the browser refused, so no prop changes now.
    if (latest.current.wantedMuted === next) applyMuted(next);
  };

  const onVolumeChange = () => {
    const video = videoRef.current;
    if (video == null) return;
    setVideoMuted(video.muted);
    if (video.muted !== latest.current.wantedMuted) {
      setOwnMuted(video.muted);
      latest.current.onMutedChange?.(video.muted);
    }
  };

  const readFacts = () => {
    const video = videoRef.current;
    if (video == null) return;
    const { duration, videoWidth, videoHeight } = video;
    setView((last) => ({
      ...last,
      duration: Number.isFinite(duration) && duration > 0 ? duration : null,
      ratio: videoWidth > 0 && videoHeight > 0 ? videoWidth / videoHeight : last.ratio,
    }));
  };

  const showPicture = () => setView((last) => ({ ...last, pictured: true }));

  // A part that goes away with the focus in it hands the focus on: to the action, or back to play.
  const focusLost = useRef(false);
  const onFocusLost = useCallback(() => {
    focusLost.current = true;
  }, []);
  const hasAction = action != null && action !== false;
  const hasPosition = (state === "playing" || state === "paused") && view.duration != null;
  useLayoutEffect(() => {
    const video = videoRef.current;
    const active = document.activeElement;
    const lost = focusLost.current && (active == null || active === document.body);
    focusLost.current = false;
    if (video == null || (!lost && active !== video)) return;
    const target =
      state === "none" ? actionRef.current?.querySelector<HTMLElement>(focusableSelector) : barPlayRef.current;
    if (target != null) target.focus({ preventScroll: true });
    else if (lost) {
      // No action (yet): the video itself takes the focus, or it would go back to the top of the page.
      video.tabIndex = -1;
      video.focus({ preventScroll: true });
    }
  }, [state, hasPosition, hasAction]);

  const setPlayRef = useCallback(
    (button: HTMLButtonElement | null) => {
      barPlayRef.current = button;
      if (typeof playRef === "function") playRef(button);
      else if (playRef != null) playRef.current = button;
    },
    [playRef],
  );

  // Written after it is on the page, or a screen reader misses it; loading only when it takes a moment.
  const longLoading = useDelayedLoading(state === "loading");
  const status = state === "none" ? labels.none : state === "loading" && longLoading ? labels.loading : "";
  const [said, setSaid] = useState("");
  useEffect(() => setSaid(status), [status]);

  const hasCover = poster != null && poster !== "" && !(cover.src === poster && cover.failed);
  const readCover = (image: HTMLImageElement | null) => {
    if (image == null || !image.complete || cover.src === poster) return;
    if (image.naturalWidth > 0) setCover({ src: poster, ratio: image.naturalWidth / image.naturalHeight });
    else if (image.currentSrc !== "") setCover({ src: poster, failed: true });
  };
  const shape = view.ratio ?? (cover.src === poster ? cover.ratio : undefined) ?? ratio;

  return (
    <div ref={ref} id={id} className={cn(videoPlayerRootClasses[fit], className)} data-video-player={state}>
      <div className={videoPlayerFrameClasses} style={videoPlayerFrameStyle(fit, shape)} data-slot="frame">
        <video
          ref={videoRef}
          className={videoPlayerVideoClasses}
          aria-label={ariaLabel}
          aria-hidden={state === "none" || undefined}
          playsInline
          loop={loop}
          preload={autoPlay ? "auto" : "metadata"}
          onClick={onPress}
          onPlay={readPaused}
          onPause={readPaused}
          onPlaying={() => {
            settle();
            showPicture();
          }}
          onSeeked={showPicture}
          onLoadedMetadata={() => {
            readFacts();
            if (!startedItself.current) settle();
          }}
          onDurationChange={readFacts}
          onResize={readFacts}
          onSuspend={showPlayIfIdle}
          onVolumeChange={onVolumeChange}
          onError={() => {
            if (videoRef.current?.error != null) fail();
          }}
        />
        {hasCover && (state === "none" || !view.pictured) ? (
          <img
            ref={readCover}
            src={poster}
            alt={state === "none" ? ariaLabel : ""}
            className={videoPlayerPosterClasses}
            onLoad={(event) => readCover(event.currentTarget)}
            onError={() => setCover({ src: poster, failed: true })}
            data-slot="cover"
          />
        ) : null}
        {state !== "none" ? (
          // Left to right on every page: time runs that way on a player, and the play sign points along it.
          <FocusWatch key="bar" dir="ltr" onLost={onFocusLost} className={videoPlayerBarClasses}>
            <IconButton
              ref={setPlayRef}
              icon={state === "playing" ? <Pause /> : <Play />}
              aria-label={state === "playing" ? labels.pause : labels.play}
              loading={state === "loading"}
              onClick={onPress}
              className={videoPlayerButtonClasses}
              data-video-player-play=""
            />
            {hasPosition && view.duration != null ? (
              <FocusWatch onLost={onFocusLost} className={videoPlayerPositionClasses}>
                <VideoPosition videoRef={videoRef} duration={view.duration} playing={state === "playing"} labels={labels} />
              </FocusWatch>
            ) : (
              <span className={videoPlayerPositionClasses} aria-hidden data-slot="empty-track">
                <span className={sliderEmptyClasses}>
                  <span className={sliderTravelClasses}>
                    <span className={sliderRailClasses} />
                  </span>
                </span>
              </span>
            )}
            <IconButton
              icon={videoMuted ? <VolumeX /> : <Volume2 />}
              aria-label={videoMuted ? labels.unmute : labels.mute}
              onClick={onSoundPress}
              className={videoPlayerButtonClasses}
            />
          </FocusWatch>
        ) : hasAction ? (
          <FocusWatch key="action" onLost={onFocusLost} className={videoPlayerActionPlaceClasses}>
            <div ref={actionRef} className={videoPlayerActionClasses} data-slot="action">
              {action}
            </div>
          </FocusWatch>
        ) : null}
        <span role="status" className="sr-only">
          {said}
        </span>
      </div>
    </div>
  );
});
