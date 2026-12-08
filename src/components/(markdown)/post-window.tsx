import type { ReactNode } from "react";
import { TrafficLights } from "@/components/ui/traffic-lights";
import { cn } from "@/lib/utils";

/** Static macOS-style window, the same chrome as the works and about cards. */
export default function PostWindow({
  title,
  meta,
  lights,
  children,
  className,
}: {
  title: string;
  meta?: ReactNode;
  /** Replaces the default decorative traffic lights. */
  lights?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-lg border border-default bg-surface shadow-md",
        className,
      )}
    >
      <div className="flex items-center gap-3 border-b border-default bg-layout-bg px-3 py-2">
        {lights ?? <TrafficLights />}
        <span className="min-w-0 flex-1 truncate text-center text-sm font-bold text-text-secondary">
          {title}
        </span>
        <span className="shrink-0 text-right text-xs text-text-muted tabular-nums">{meta}</span>
      </div>
      {children}
    </div>
  );
}
