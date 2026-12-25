/** A page that never comes to rest (a loop drawn by script) is checked as it is after this long. */
const limitMs = 5000;

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

/** The browser has run what was waiting, such as a React render that a scroll asked for. WebKit has no idle callback. */
const nextIdle = () =>
  new Promise<void>((resolve) => {
    if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(() => resolve(), { timeout: 1000 });
    else setTimeout(resolve, 0);
  });

/** Animations and transitions that end. A loop, such as a spinner, is part of the page at rest. */
const runningAnimations = () =>
  document
    .getAnimations()
    .filter((animation) => animation.playState === "running" && animation.effect?.getTiming().iterations !== Infinity);

/**
 * Waits until the page is at rest: no animation that ends is running, and two frames in a row passed with no scroll and
 * no change to the document.
 *
 * `.storybook/preview.tsx` runs it after every play function, before the accessibility check reads colours: half-way
 * through a fade a text has a contrast it never has at rest. Looking at the running animations alone is not enough. One
 * that a scroll starts comes a few frames later (the scroll event, the render, the first frame of the animation), and
 * each of those steps is a scroll or a change that this sees.
 */
export async function pageAtRest() {
  const deadline = performance.now() + limitMs;
  let changed = false;
  const change = () => {
    changed = true;
  };
  const observer = new MutationObserver(change);
  observer.observe(document.documentElement, { attributes: true, characterData: true, childList: true, subtree: true });
  document.addEventListener("scroll", change, { capture: true, passive: true });
  try {
    let quiet = 0;
    while (quiet < 2 && performance.now() < deadline) {
      changed = false;
      await nextFrame();
      await nextIdle();
      const running = runningAnimations();
      if (running.length > 0) {
        await Promise.race([
          Promise.allSettled(running.map((animation) => animation.finished)),
          new Promise((resolve) => setTimeout(resolve, deadline - performance.now())),
        ]);
      }
      quiet = changed || running.length > 0 ? 0 : quiet + 1;
    }
  } finally {
    observer.disconnect();
    document.removeEventListener("scroll", change, { capture: true });
  }
}
