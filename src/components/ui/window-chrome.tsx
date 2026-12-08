import { cn } from "@/lib/utils";

/** Red / yellow / green window controls, matching the about page's macOS cards. */
export function TrafficLights() {
  return (
    <div aria-hidden="true" className="flex shrink-0 gap-1.5">
      <span className="size-3 rounded-full border border-black/10 bg-[#ff5f56]" />
      <span className="size-3 rounded-full border border-black/10 bg-[#ffbd2e]" />
      <span className="size-3 rounded-full border border-black/10 bg-[#27c93f]" />
    </div>
  );
}

/** Shared button look for `--flag` style filters and links. */
export function flagClassName(isActive: boolean) {
  return cn(
    "inline-flex min-h-10 items-center rounded border px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
    isActive
      ? "border-foreground bg-foreground text-background"
      : "border-default text-text-secondary hover:bg-hover-bg hover:text-foreground",
  );
}
