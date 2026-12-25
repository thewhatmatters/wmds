// @thewhatmatters/wmds@0.11.10 · Pattern — goal bar
// Storybook: Components/Meter → Pattern — goal bar (?path=/story/components-meter--goal-bar)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { Meter } from "@thewhatmatters/wmds";

export function FollowerGoal({ followers, goal }: { followers: number; goal: number }) {
  const text = `${followers} of ${goal} followers`;
  return (
    <div className="flex flex-col gap-2">
      <span className="flex items-baseline justify-between gap-3">
        <span id="follower-goal" className="type-label text-fg">
          Follower goal
        </span>
        <span className="type-supporting tabular-nums text-muted" aria-hidden>
          {text}
        </span>
      </span>
      <Meter value={followers} max={goal} size="lg" pulsing aria-labelledby="follower-goal" valueText={text} />
    </div>
  );
}
