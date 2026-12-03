"use client";

import React, { createContext, useContext, useMemo } from "react";
import { cn } from "@/lib/utils";
import { useDraggable } from "@/hooks/useDraggable";

const DRAGGING_TRANSITION = "box-shadow 0.2s ease-out, opacity 0.2s ease-out, scale 0.2s ease-out";
const IDLE_TRANSITION = `transform 0.2s, ${DRAGGING_TRANSITION}`;

interface DraggableCardContextType {
  startDrag: (e: React.PointerEvent<HTMLElement>) => void;
  resetPosition: () => void;
}

const DraggableCardContext = createContext<DraggableCardContextType | null>(null);

/**
 * Custom hook to consume the DraggableCardContext.
 * Ensures sub-components (such as DraggableCard.Handle) are rendered inside <DraggableCard>.
 */
export function useDraggableCard() {
  const context = useContext(DraggableCardContext);
  if (!context) {
    throw new Error("DraggableCard sub-components must be rendered within a <DraggableCard> parent.");
  }
  return context;
}

interface DraggableCardProps {
  children: React.ReactNode;
  className?: string;
  randomizePosition?: boolean;
  containerSelector?: string;
}

/**
 * DraggableCard wraps children with pointer-based drag-and-drop behavior.
 * Dragging starts from a <DraggableCard.Handle>; see useDraggable for the drag mechanics.
 */
export function DraggableCard({
  children,
  className,
  randomizePosition = false,
  containerSelector,
}: DraggableCardProps) {
  const {
    elementRef,
    isDragging,
    zIndex,
    bringToFront,
    startDrag,
    resetPosition,
    dragListeners,
  } = useDraggable<HTMLDivElement>({ randomizePosition, containerSelector });

  const contextValue = useMemo(
    () => ({ startDrag, resetPosition }),
    [startDrag, resetPosition],
  );

  return (
    <DraggableCardContext.Provider value={contextValue}>
      <div
        ref={elementRef}
        {...dragListeners}
        onClick={bringToFront}
        style={{
          zIndex,
          transition: isDragging ? DRAGGING_TRANSITION : IDLE_TRANSITION,
        }}
        className={cn(
          "will-change-transform select-none",
          isDragging && "shadow-2xl opacity-90 scale-[1.01]",
          className,
        )}
      >
        {children}
      </div>
    </DraggableCardContext.Provider>
  );
}

interface DraggableCardHandleProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

/**
 * Drag handle subcomponent that composes consumer pointer/double-click handlers with card drag controls.
 */
export function DraggableCardHandle({
  children,
  className,
  onPointerDown,
  onDoubleClick,
  ...props
}: DraggableCardHandleProps) {
  const { startDrag, resetPosition } = useDraggableCard();

  return (
    <div
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (!event.defaultPrevented) startDrag(event);
      }}
      onDoubleClick={(event) => {
        onDoubleClick?.(event);
        if (!event.defaultPrevented) resetPosition();
      }}
      className={cn("touch-none cursor-grab active:cursor-grabbing select-none", className)}
      {...props}
    >
      {children}
    </div>
  );
}

DraggableCard.Handle = DraggableCardHandle;
