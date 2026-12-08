"use client";

import { PlusIcon, XMarkIcon } from "@heroicons/react/24/outline";
import type { ComponentType, SVGProps } from "react";
import { cn } from "@/lib/utils";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

interface TrafficLightsProps {
  /** Runs when the red button is pressed. Pressing it does nothing when omitted. */
  onClose?: () => void;
  /** Runs when the green button is pressed. Pressing it does nothing when omitted. */
  onExpand?: () => void;
  closeLabel?: string;
  expandLabel?: string;
  /** Icon shown on the red button while hovered or focused. */
  closeIcon?: IconComponent;
  /** Ring the red button twice on mount to hint that it is clickable. */
  hintClose?: boolean;
  size?: "sm" | "md";
}

const SIZE_CLASS = { sm: "size-3", md: "size-3.5" } as const;

/** Stops a press from reaching a drag handle or double-click handler around the lights. */
const stopPropagation = (event: { stopPropagation: () => void }) => event.stopPropagation();

function LightButton({
  color,
  label,
  onPress,
  icon: Icon,
  hint = false,
  size,
}: {
  color: string;
  label: string;
  onPress?: () => void;
  icon: IconComponent;
  hint?: boolean;
  size: "sm" | "md";
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onPress}
      onPointerDown={stopPropagation}
      onDoubleClick={stopPropagation}
      style={{ backgroundColor: color }}
      className={cn(
        "group/light flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/10 transition-transform hover:scale-125 focus-visible:scale-125 active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
        SIZE_CLASS[size],
        hint && "animate-hint-ring",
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
 * Red / yellow / green macOS window controls. Red and green are real buttons so every window
 * can react to them; the yellow one is decorative.
 */
export function TrafficLights({
  onClose,
  onExpand,
  closeLabel = "닫기",
  expandLabel = "확대",
  closeIcon = XMarkIcon,
  hintClose = false,
  size = "sm",
}: TrafficLightsProps) {
  return (
    <div className="flex shrink-0 gap-1.5">
      <LightButton
        color="#ff5f56"
        label={closeLabel}
        onPress={onClose}
        icon={closeIcon}
        hint={hintClose}
        size={size}
      />
      <span
        aria-hidden="true"
        style={{ backgroundColor: "#ffbd2e" }}
        className={cn("rounded-full border border-black/10", SIZE_CLASS[size])}
      />
      <LightButton color="#27c93f" label={expandLabel} onPress={onExpand} icon={PlusIcon} size={size} />
    </div>
  );
}
