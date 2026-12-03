"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  type CardPosition,
  calculateTranslationBounds,
  clampCardPosition,
  measureDragGeometry,
} from "@/lib/drag-geometry";

const BASE_Z_INDEX = 10;
const INTERACTIVE_SELECTOR = "a, button, input, textarea, select";
const RANDOM_OFFSET_RANGE = { x: 200, y: 160 };

// Module-scoped counter shared by every draggable so the last-touched one stacks on top.
let topZIndex = BASE_Z_INDEX;

type DragStart = {
  pointer: CardPosition;
  offset: CardPosition;
};

function randomOffset(): CardPosition {
  return {
    x: Math.floor(Math.random() * RANDOM_OFFSET_RANGE.x) - RANDOM_OFFSET_RANGE.x / 2,
    y: Math.floor(Math.random() * RANDOM_OFFSET_RANGE.y) - RANDOM_OFFSET_RANGE.y / 2,
  };
}

export interface UseDraggableOptions {
  randomizePosition?: boolean;
  containerSelector?: string;
}

/**
 * Pointer-driven drag state for a single element.
 * The translation offset lives in a ref and is written straight to `style.transform`,
 * so pointer moves never trigger React re-renders.
 */
export function useDraggable<T extends HTMLElement>({
  randomizePosition = false,
  containerSelector,
}: UseDraggableOptions = {}) {
  const [isDragging, setIsDragging] = useState(false);
  const [zIndex, setZIndex] = useState(BASE_Z_INDEX);

  const elementRef = useRef<T>(null);
  const offsetRef = useRef<CardPosition>({ x: 0, y: 0 });
  const dragStartRef = useRef<DragStart | null>(null);

  /** Single path for writing the offset into the ref and the DOM. */
  const applyOffset = useCallback((offset: CardPosition) => {
    offsetRef.current = offset;
    if (elementRef.current) {
      elementRef.current.style.transform = `translate3d(${offset.x}px, ${offset.y}px, 0)`;
    }
  }, []);

  /** Clamps `target` into the container (or viewport) measured from the current DOM. */
  const clampToBoundary = useCallback(
    (target: CardPosition, currentOffset: CardPosition): CardPosition => {
      if (!elementRef.current) return target;

      const { cardRect, boundaryRect } = measureDragGeometry(
        elementRef.current,
        containerSelector,
      );
      const bounds = calculateTranslationBounds(cardRect, currentOffset, boundaryRect);
      return clampCardPosition(target, bounds);
    },
    [containerSelector],
  );

  /** Pulls the current offset back inside the boundary. */
  const snapIntoBounds = useCallback(() => {
    applyOffset(clampToBoundary(offsetRef.current, offsetRef.current));
  }, [applyOffset, clampToBoundary]);

  const bringToFront = useCallback(() => {
    topZIndex += 1;
    setZIndex(topZIndex);
  }, []);

  /** Starts a drag on primary-button press, ignoring presses on interactive controls. */
  const startDrag = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      if ((e.target as HTMLElement).closest(INTERACTIVE_SELECTOR)) return;

      setIsDragging(true);
      bringToFront();
      dragStartRef.current = {
        pointer: { x: e.clientX, y: e.clientY },
        offset: { ...offsetRef.current },
      };

      e.currentTarget.setPointerCapture?.(e.pointerId);
      e.stopPropagation();
    },
    [bringToFront],
  );

  /** Follows the pointer 1:1 without clamping; bounds are applied when the drag ends. */
  const moveDrag = (e: React.PointerEvent<HTMLElement>) => {
    const dragStart = dragStartRef.current;
    if (!dragStart) return;

    applyOffset({
      x: dragStart.offset.x + (e.clientX - dragStart.pointer.x),
      y: dragStart.offset.y + (e.clientY - dragStart.pointer.y),
    });
  };

  const endDrag = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragStartRef.current) return;

    setIsDragging(false);
    const target = e.target as HTMLElement;
    if (target.hasPointerCapture?.(e.pointerId)) {
      target.releasePointerCapture(e.pointerId);
    }
    dragStartRef.current = null;
    snapIntoBounds();
  };

  const resetPosition = useCallback(() => {
    applyOffset({ x: 0, y: 0 });
  }, [applyOffset]);

  useEffect(() => {
    window.addEventListener("resize", snapIntoBounds);
    return () => window.removeEventListener("resize", snapIntoBounds);
  }, [snapIntoBounds]);

  // Write the initial transform, optionally starting from a clamped random offset.
  useEffect(() => {
    if (!randomizePosition) {
      applyOffset(offsetRef.current);
      return;
    }
    applyOffset(clampToBoundary(randomOffset(), { x: 0, y: 0 }));
  }, [randomizePosition, clampToBoundary, applyOffset]);

  return {
    elementRef,
    isDragging,
    zIndex,
    bringToFront,
    startDrag,
    resetPosition,
    dragListeners: {
      onPointerMove: moveDrag,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
    },
  };
}
