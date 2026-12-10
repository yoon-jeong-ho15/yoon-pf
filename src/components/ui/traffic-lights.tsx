"use client";

import { MinusIcon, PlusIcon, XMarkIcon } from "@heroicons/react/24/outline";
import type { ComponentType, SVGProps } from "react";
import { cn } from "@/lib/utils";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

export type TrafficLightSize = "sm" | "md";

export interface TrafficLightsProps {
  /** Red button. Without a handler it still shows its hover icon and pointer, but does nothing. */
  onClose?: () => void;
  /** Yellow button. Without a handler a press does nothing. */
  onMinimize?: () => void;
  /** Green button. Without a handler a press does nothing. */
  onExpand?: () => void;
  closeLabel?: string;
  minimizeLabel?: string;
  expandLabel?: string;
  /** Icon shown on the red button while hovered or focused. */
  closeIcon?: IconComponent;
  minimizeIcon?: IconComponent;
  expandIcon?: IconComponent;
  size?: TrafficLightSize;
}

const SIZE_CLASS = { sm: "size-3", md: "size-3.5" } as const;
const LIGHT_CLASS = "flex shrink-0 items-center justify-center rounded-full border border-black/10";

/** Stops a press from reaching a drag handle or double-click handler around the lights. */
const stopPropagation = (event: { stopPropagation: () => void }) => event.stopPropagation();

function Light({
  color,
  label,
  onPress,
  icon: Icon,
  size,
}: {
  color: string;
  label: string;
  onPress?: () => void;
  icon: IconComponent;
  size: TrafficLightSize;
}) {
  return (
    <button
      type="button"
      // A light without a handler still reacts to the pointer but does nothing, so keep it
      // out of the tab order and away from screen readers.
      aria-label={onPress ? label : undefined}
      aria-hidden={onPress ? undefined : true}
      tabIndex={onPress ? undefined : -1}
      title={onPress ? label : undefined}
      onClick={onPress}
      onPointerDown={stopPropagation}
      onDoubleClick={stopPropagation}
      style={{ backgroundColor: color }}
      className={cn(
        LIGHT_CLASS,
        "group/light cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
        SIZE_CLASS[size],
      )}
    >
      <Icon
        aria-hidden="true"
        strokeWidth={4}
        className="size-2 text-black/60 opacity-0 transition-opacity group-hover/light:opacity-100 group-focus-visible/light:opacity-100"
      />
    </button>
  );
}

/**
 * Red / yellow / green macOS window controls. Every light looks and feels pressable (hover icon,
 * pointer cursor); only the ones given a handler actually do something.
 */
export function TrafficLights({
  onClose,
  onMinimize,
  onExpand,
  closeLabel = "닫기",
  minimizeLabel = "최소화",
  expandLabel = "확대",
  closeIcon = XMarkIcon,
  minimizeIcon = MinusIcon,
  expandIcon = PlusIcon,
  size = "sm",
}: TrafficLightsProps) {
  return (
    <div className="flex shrink-0 gap-1.5">
      <Light color="#ff5f56" label={closeLabel} onPress={onClose} icon={closeIcon} size={size} />
      <Light color="#ffbd2e" label={minimizeLabel} onPress={onMinimize} icon={minimizeIcon} size={size} />
      <Light color="#27c93f" label={expandLabel} onPress={onExpand} icon={expandIcon} size={size} />
    </div>
  );
}
