import type { ReactNode } from "react";
import { d2Coding } from "@/app/fonts";
import { cn } from "@/lib/utils";

const MAX_WIDTH = { narrow: "max-w-4xl", wide: "max-w-7xl" } as const;

/** Centred column in the terminal font, shared by the blogs and works sections. */
export function SectionLayout({
  width,
  children,
}: {
  /** `narrow` for reading text, `wide` for grids. */
  width: keyof typeof MAX_WIDTH;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        d2Coding.className,
        "flex-1 flex flex-col gap-6 min-h-screen px-4 md:px-8 pb-16 w-full mx-auto",
        MAX_WIDTH[width],
      )}
    >
      {children}
    </div>
  );
}
