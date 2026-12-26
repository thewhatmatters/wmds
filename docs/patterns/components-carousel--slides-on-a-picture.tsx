// @thewhatmatters/wmds@0.11.13 · Pattern — slides on a picture
// Storybook: Components/Carousel → Pattern — slides on a picture (?path=/story/components-carousel--slides-on-a-picture)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { useState } from "react";
import { Carousel } from "@thewhatmatters/wmds";
import { Image as ImageIcon } from "lucide-react";

export interface PostSlide {
  id: string;
  /** `null` when the post came without a picture for this slide. */
  src: string | null;
}

export function PostSlides({ caption, slides }: { caption: string; slides: PostSlide[] }) {
  const [loadedTo, setLoadedTo] = useState(0);
  const [failed, setFailed] = useState<readonly string[]>([]);
  const loadThrough = (index: number) => setLoadedTo((current) => Math.max(current, index));
  const markFailed = (id: string) => setFailed((current) => (current.includes(id) ? current : [...current, id]));
  const isMissing = (slide: PostSlide) => slide.src == null || failed.includes(slide.id);

  return (
    <div
      className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-card-body)] bg-neutral md:aspect-[7/5]"
      onPointerEnter={() => loadThrough(1)}
      onFocus={() => loadThrough(1)}
    >
      <Carousel
        controls="overlay"
        aria-label={`${caption}, carousel`}
        onIndexChange={(index) => loadThrough(index + 1)}
        labels={{
          announcement: (position, count) =>
            isMissing(slides[position - 1])
              ? `Slide ${position} of ${count}, picture not available`
              : `Slide ${position} of ${count}`,
        }}
      >
        {slides.map((slide, index) => (
          <Carousel.Item key={slide.id}>
            {isMissing(slide) ? (
              <div
                role="img"
                aria-label={`Slide ${index + 1} of ${slides.length}, picture not available`}
                className="flex size-full items-center justify-center text-muted"
              >
                <ImageIcon className="size-6" aria-hidden="true" />
              </div>
            ) : index <= loadedTo ? (
              <img
                className="size-full object-cover"
                src={slide.src ?? undefined}
                alt={`${caption}, slide ${index + 1} of ${slides.length}`}
                ref={(image) => {
                  // It can fail before the page hydrates, when no error event reaches React.
                  if (image?.complete && image.naturalWidth === 0) markFailed(slide.id);
                }}
                onError={() => markFailed(slide.id)}
              />
            ) : null}
          </Carousel.Item>
        ))}
      </Carousel>
    </div>
  );
}
