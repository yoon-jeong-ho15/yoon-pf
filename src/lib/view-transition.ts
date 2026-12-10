import { flushSync } from "react-dom";
import { prefersReducedMotion } from "@/lib/motion";

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { finished: Promise<unknown> };
};

/**
 * Runs `update` (a React state change) inside a View Transition so the elements that share a
 * `view-transition-name` morph into each other. Browsers without the API, and users who prefer
 * reduced motion, just get the update. `onFinish` runs once the transition ends either way.
 */
export function runViewTransition(update: () => void, onFinish?: () => void) {
  const doc = document as ViewTransitionDocument;
  const canAnimate =
    typeof doc.startViewTransition === "function" &&
    !prefersReducedMotion();

  if (!canAnimate) {
    update();
    onFinish?.();
    return;
  }

  const transition = doc.startViewTransition!(() => flushSync(update));
  if (onFinish) transition.finished.then(onFinish, onFinish);
}
