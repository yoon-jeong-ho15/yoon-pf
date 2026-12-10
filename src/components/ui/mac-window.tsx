"use client";

import type { ReactNode, Ref } from "react";
import { DraggableCard } from "@/components/ui/draggable-card";
import { TrafficLights, type TrafficLightsProps } from "@/components/ui/traffic-lights";
import type { UseDraggableOptions } from "@/hooks/useDraggable";
import { cn } from "@/lib/utils";

type TitleTag = "h1" | "h2" | "h3" | "span";

const BAR_PADDING = { sm: "px-3 py-2", md: "px-4 py-2.5" } as const;

export interface MacWindowTitleBarProps extends TrafficLightsProps {
  title: ReactNode;
  /** Small text on the right, such as a year or a count. */
  meta?: ReactNode;
  /** Replaces the traffic lights entirely, e.g. a component that wires its own handlers. */
  lights?: ReactNode;
  titleAs?: TitleTag;
  /** Id for the title, so a dialog can point `aria-labelledby` at it. */
  titleId?: string;
  className?: string;
}

/**
 * The title bar of a macOS window: traffic lights on the left, a centred title and optional
 * meta on the right. Use it alone inside a container that already draws the window frame,
 * such as a modal panel; otherwise use `MacWindow`.
 */
export function MacWindowTitleBar({
  title,
  meta,
  lights,
  titleAs: Title = "span",
  titleId,
  className,
  size = "sm",
  ...lightProps
}: MacWindowTitleBarProps) {
  return (
    <div
      className={cn(
        "grid w-full grid-cols-[1fr_minmax(0,auto)_1fr] items-center gap-3 border-b border-default bg-layout-bg",
        BAR_PADDING[size],
        className,
      )}
    >
      <div className="flex">{lights ?? <TrafficLights size={size} {...lightProps} />}</div>
      <Title id={titleId} className="truncate text-center text-sm font-bold text-text-secondary">
        {title}
      </Title>
      <span className="whitespace-nowrap text-right text-xs text-text-muted tabular-nums">{meta}</span>
    </div>
  );
}

export interface MacWindowProps extends MacWindowTitleBarProps {
  children: ReactNode;
  /**
   * Makes the window draggable by its title bar. Pass `true`, or the drag options
   * (`randomizePosition`, `containerSelector`). Omit for a fixed window.
   */
  draggable?: boolean | UseDraggableOptions;
  /** Classes for the outermost element: the drag wrapper when draggable, otherwise the frame. */
  className?: string;
  /** Classes for the title bar. */
  titleBarClassName?: string;
  /** Ref to the window frame, e.g. as the origin of a view transition. */
  windowRef?: Ref<HTMLDivElement>;
}

const FRAME_CLASS = "flex flex-col overflow-hidden rounded-lg border border-default bg-surface shadow-md";

/**
 * A macOS-style window. Each use decides whether it can be dragged (`draggable`) and which
 * traffic lights do something (`onClose`, `onMinimize`, `onExpand`); lights without a handler
 * still look pressable but do nothing.
 */
export function MacWindow({
  children,
  draggable,
  className,
  titleBarClassName,
  windowRef,
  ...titleBarProps
}: MacWindowProps) {
  if (!draggable) {
    return (
      <div ref={windowRef} className={cn(FRAME_CLASS, className)}>
        <MacWindowTitleBar {...titleBarProps} className={titleBarClassName} />
        {children}
      </div>
    );
  }

  const dragOptions = draggable === true ? {} : draggable;

  return (
    <DraggableCard {...dragOptions} className={className}>
      <div ref={windowRef} className={cn(FRAME_CLASS, "size-full")}>
        <DraggableCard.Handle>
          <MacWindowTitleBar {...titleBarProps} className={titleBarClassName} />
        </DraggableCard.Handle>
        {children}
      </div>
    </DraggableCard>
  );
}
