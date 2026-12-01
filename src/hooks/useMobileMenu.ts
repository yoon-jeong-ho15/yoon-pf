"use client";

import {
  type AnimationEvent,
  type RefObject,
  useCallback,
  useEffect,
  useState,
} from "react";

/** `closing` keeps the overlay mounted while its exit animation plays. */
type MobileMenuState = "closed" | "open" | "closing";

const DESKTOP_MEDIA_QUERY = "(min-width: 768px)";
const EXIT_ANIMATION_NAME = "fadeOut";

function hasActiveAnimation(element: HTMLElement): boolean {
  const style = getComputedStyle(element);
  if (style.display === "none" || style.animationName === "none") {
    return false;
  }

  return style.animationDuration
    .split(",")
    .some((duration) => (Number.parseFloat(duration) || 0) > 0);
}

/** True for animation events fired by the overlay itself for its exit animation. */
function isOverlayExitAnimation(
  event: { target: EventTarget | null; animationName: string },
  overlay: HTMLElement | null,
): boolean {
  if (event.target !== overlay) return false;
  return !event.animationName || event.animationName === EXIT_ANIMATION_NAME;
}

/** Locks body scroll and closes on Escape (returning focus to the trigger) while open. */
function useOpenMenuEffects(
  isOpen: boolean,
  close: () => void,
  triggerRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      triggerRef.current?.focus();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, close, triggerRef]);
}

/** Unmounts the menu immediately once the viewport reaches the desktop breakpoint. */
function useCloseOnDesktop(isRendered: boolean, unmount: () => void) {
  useEffect(() => {
    if (!isRendered) return;

    const desktopQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);
    if (desktopQuery.matches) {
      unmount();
      return;
    }

    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) unmount();
    };
    desktopQuery.addEventListener("change", handleChange);
    return () => desktopQuery.removeEventListener("change", handleChange);
  }, [isRendered, unmount]);
}

/**
 * Makes sure `closing` always ends: immediately when no exit animation runs
 * (reduced motion, hidden overlay), or when the animation is cancelled.
 * The normal path, `animationend`, is handled by the overlay's own listener.
 */
function useFinishClosingWithoutAnimationEnd(
  isClosing: boolean,
  finishClosing: () => void,
  overlayRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!isClosing || !overlay) return;

    if (!hasActiveAnimation(overlay)) {
      finishClosing();
      return;
    }

    const handleCancel = (event: globalThis.AnimationEvent) => {
      if (isOverlayExitAnimation(event, overlay)) finishClosing();
    };
    overlay.addEventListener("animationcancel", handleCancel);
    return () => overlay.removeEventListener("animationcancel", handleCancel);
  }, [isClosing, finishClosing, overlayRef]);
}

export function useMobileMenu(
  triggerRef: RefObject<HTMLElement | null>,
  overlayRef: RefObject<HTMLElement | null>,
) {
  const [menuState, setMenuState] = useState<MobileMenuState>("closed");

  const isOpen = menuState === "open";
  const isOverlayRendered = menuState !== "closed";

  const toggle = useCallback(() => {
    setMenuState((state) => (state === "open" ? "closing" : "open"));
  }, []);
  const close = useCallback(() => setMenuState("closing"), []);
  const unmount = useCallback(() => setMenuState("closed"), []);
  const finishClosing = useCallback(() => {
    setMenuState((state) => (state === "closing" ? "closed" : state));
  }, []);

  useOpenMenuEffects(isOpen, close, triggerRef);
  useCloseOnDesktop(isOverlayRendered, unmount);
  useFinishClosingWithoutAnimationEnd(
    menuState === "closing",
    finishClosing,
    overlayRef,
  );

  const handleOverlayAnimationEnd = (event: AnimationEvent<HTMLElement>) => {
    if (isOverlayExitAnimation(event, event.currentTarget)) finishClosing();
  };

  return { isOpen, isOverlayRendered, toggle, close, handleOverlayAnimationEnd };
}
