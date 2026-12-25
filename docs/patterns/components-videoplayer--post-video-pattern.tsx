// @thewhatmatters/wmds@0.11.11 · Pattern — post video
// Storybook: Components/VideoPlayer → Pattern — post video (?path=/story/components-videoplayer--post-video-pattern)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { SquareArrowOutUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, VideoPlayer, type VideoPlayerSource } from "@thewhatmatters/wmds";

export interface PostVideoProps {
  name: string;
  cover: string;
  /** Where to watch it when there is no video here. */
  postHref: string;
  /** Asks your server for the address; `null` when there is none. Keep the same function between renders. */
  askForVideo: () => Promise<string | null>;
}

export function PostVideo({ name, cover, postHref, askForVideo }: PostVideoProps) {
  const [source, setSource] = useState<VideoPlayerSource>({ status: "pending" });
  const [asked, setAsked] = useState(1);
  const [loading, setLoading] = useState(true);

  // An answer after we gave up changes nothing.
  useEffect(() => {
    let current = true;
    const answer = (next: VideoPlayerSource) => {
      if (current) setSource((last) => (last.status === "pending" ? next : last));
    };
    askForVideo().then(
      (src) => answer(src == null ? { status: "none" } : { status: "ready", src }),
      () => answer({ status: "none" }),
    );
    return () => {
      current = false;
    };
  }, [askForVideo, asked]);

  useEffect(() => {
    if (!loading) return;
    const limit = setTimeout(() => setSource({ status: "none" }), 8000);
    return () => clearTimeout(limit);
  }, [loading]);

  return (
    <VideoPlayer
      aria-label={name}
      source={source}
      poster={cover}
      autoPlay
      loop
      onStateChange={(state) => setLoading(state === "loading")}
      onFail={() => {
        // An address can run out: ask for a new one, once.
        setSource({ status: asked < 2 ? "pending" : "none" });
        setAsked(2);
      }}
      action={
        <Button
          role="ghost"
          icon={<SquareArrowOutUpRight />}
          external
          externalIcon={false}
          render={<a href={postHref} />}
        >
          Watch on Instagram
        </Button>
      }
    />
  );
}
