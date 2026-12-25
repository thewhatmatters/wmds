// @thewhatmatters/wmds@0.11.12 · Pattern — reorder list
// Storybook: Components/ReorderList → Pattern — reorder list (?path=/story/components-reorderlist--basic-pattern)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { useState } from "react";
import { ReorderList } from "@thewhatmatters/wmds";

export interface Chapter {
  id: string;
  name: string;
  detail: string;
}

export function ChapterOrder({ chapters }: { chapters: Chapter[] }) {
  const [order, setOrder] = useState(() => chapters.map((chapter) => chapter.id));

  return (
    <ReorderList aria-label="Chapters" order={order} onOrderChange={setOrder}>
      {chapters.map((chapter) => (
        <ReorderList.Item key={chapter.id} value={chapter.id} name={chapter.name}>
          <p className="type-label">{chapter.name}</p>
          <p className="type-supporting text-muted">{chapter.detail}</p>
        </ReorderList.Item>
      ))}
    </ReorderList>
  );
}
