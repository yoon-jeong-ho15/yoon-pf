"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { WORK_CATEGORIES, WORKS } from "@/data/works";
import { cn } from "@/lib/utils";

const TYPING_INTERVAL_MS = 70;
const PROMPT = "yoon@pf:~$";

const LINKS = [
  { href: "/works", flag: "--all", path: "./works", count: WORKS.length },
  ...WORK_CATEGORIES.map((category) => ({
    href: `/works/${category.slug}`,
    flag: `--${category.slug}`,
    path: `./works/${category.slug}`,
    count: WORKS.filter((work) => work.category === category.slug).length,
  })),
];

/**
 * Types `text` out one character at a time, like the landing page intro, then calls
 * `onDone`. Users who prefer reduced motion see the full text at once.
 */
function TypedCommand({ text, onDone }: { text: string; onDone: () => void }) {
  const [charCount, setCharCount] = useState(0);
  const isComplete = charCount >= text.length;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCharCount(text.length);
      return;
    }
    const interval = setInterval(() => {
      setCharCount((count) => Math.min(count + 1, text.length));
    }, TYPING_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [text]);

  useEffect(() => {
    if (isComplete) onDone();
  }, [isComplete, onDone]);

  return <span>{text.slice(0, charCount)}</span>;
}

export default function WorksNav() {
  const pathname = usePathname();
  const active = LINKS.find((link) => link.href === pathname) ?? LINKS[0];
  const command = `ls ${active.path}`;
  // Keyed by the command so switching tabs resets the "typed" state along with the animation.
  const [typedCommand, setTypedCommand] = useState<string | null>(null);
  const isTyped = typedCommand === command;

  return (
    <header className="flex flex-col gap-4 border-b border-default pb-5">
      <h1 className="sr-only">Works</h1>
      <div className="flex min-h-[4.5rem] flex-col gap-1 text-lg md:text-2xl" aria-hidden="true">
        <p className="flex flex-wrap items-center gap-x-3">
          <span className="text-text-muted">{PROMPT}</span>
          <span className="flex items-center">
            <TypedCommand key={command} text={command} onDone={() => setTypedCommand(command)} />
            {!isTyped && <Cursor />}
          </span>
        </p>
        {isTyped && (
          <p className="flex items-center text-sm text-text-secondary md:text-base">
            {active.count} items
            <Cursor />
          </p>
        )}
      </div>
      <nav aria-label="작업 분류" className="flex flex-wrap gap-2 text-sm">
        {LINKS.map((link) => {
          const isActive = link.href === active.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={cn(
                "inline-flex min-h-10 items-center rounded border px-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                isActive
                  ? "border-foreground bg-foreground text-background"
                  : "border-default text-text-secondary hover:bg-hover-bg hover:text-foreground",
              )}
            >
              {link.flag}
              <span className={cn("ml-2 text-xs", isActive ? "opacity-70" : "text-text-muted")}>
                {link.count}
              </span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

function Cursor() {
  return <span aria-hidden="true" className="ml-1 inline-block h-[1.1em] w-2 bg-foreground animate-blink" />;
}
