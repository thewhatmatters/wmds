// @thewhatmatters/wmds@0.11.13 · Pattern — slides with controls
// Storybook: Components/Carousel → Pattern — slides with controls (?path=/story/components-carousel--slides-with-controls)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { Card, Carousel } from "@thewhatmatters/wmds";

export interface CarouselSlide {
  id: string;
  title: string;
  body: string;
}

export function SlidesWithControls({ label, slides }: { label: string; slides: CarouselSlide[] }) {
  return (
    <Carousel
      aria-label={label}
      itemWidth={{ base: 88, sm: 84 }}
      progress="start"
      counter
      controls
      fade={false}
    >
      {slides.map((slide) => (
        <Carousel.Item key={slide.id}>
          <Card variant="muted" padding="md" className="h-full min-h-48">
            <Card.Body>
              <div className="flex max-w-44 flex-col gap-2">
                <h3 className="type-heading-3 text-fg">{slide.title}</h3>
                <p className="type-body text-muted">{slide.body}</p>
              </div>
            </Card.Body>
          </Card>
        </Carousel.Item>
      ))}
    </Carousel>
  );
}
