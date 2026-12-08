import { cn } from "@/lib/utils";

/** Shared button look for `--flag` style filters and links. */
export function flagClassName(isActive: boolean) {
  return cn(
    "inline-flex min-h-10 items-center rounded border px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
    isActive
      ? "border-foreground bg-foreground text-background"
      : "border-default text-text-secondary hover:bg-hover-bg hover:text-foreground",
  );
}
