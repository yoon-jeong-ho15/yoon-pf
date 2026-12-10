import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Shared look for `--flag` style filters and links. */
function flagClassName(isActive: boolean, className?: string) {
  return cn(
    "inline-flex min-h-10 items-center rounded border px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
    isActive
      ? "border-foreground bg-foreground text-background"
      : "border-default text-text-secondary hover:bg-hover-bg hover:text-foreground",
    className,
  );
}

interface FlagOwnProps {
  isActive?: boolean;
  /** Small number after the label, such as how many posts the filter shows. */
  count?: number;
  children: ReactNode;
}

function FlagLabel({ isActive, count, children }: FlagOwnProps) {
  return (
    <>
      {children}
      {count !== undefined && (
        <span className={cn("ml-2 text-xs", isActive ? "opacity-70" : "text-text-muted")}>
          {count}
        </span>
      )}
    </>
  );
}

/** A `--flag` that navigates, e.g. a category route or `cd ..`. */
export function FlagLink({
  isActive = false,
  count,
  children,
  className,
  ...props
}: FlagOwnProps & Omit<ComponentProps<typeof Link>, "children">) {
  return (
    <Link {...props} className={flagClassName(isActive, className)}>
      <FlagLabel isActive={isActive} count={count}>
        {children}
      </FlagLabel>
    </Link>
  );
}

/** A `--flag` toggle that filters in place; `isActive` is exposed as `aria-pressed`. */
export function FlagButton({
  isActive = false,
  count,
  children,
  className,
  ...props
}: FlagOwnProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">) {
  return (
    <button
      type="button"
      aria-pressed={isActive}
      {...props}
      className={flagClassName(isActive, className)}
    >
      <FlagLabel isActive={isActive} count={count}>
        {children}
      </FlagLabel>
    </button>
  );
}
