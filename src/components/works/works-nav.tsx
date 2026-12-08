"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { WORK_CATEGORIES, WORKS } from "@/data/works";
import { TerminalPrompt } from "@/components/ui/terminal";
import { flagClassName } from "@/components/ui/window-chrome";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/works", flag: "--all", path: "./works", count: WORKS.length },
  ...WORK_CATEGORIES.map((category) => ({
    href: `/works/${category.slug}`,
    flag: `--${category.slug}`,
    path: `./works/${category.slug}`,
    count: WORKS.filter((work) => work.category === category.slug).length,
  })),
];

export default function WorksNav() {
  const pathname = usePathname();
  const active = LINKS.find((link) => link.href === pathname) ?? LINKS[0];
  const command = `ls ${active.path}`;

  return (
    <header className="flex flex-col gap-4 border-b border-default pb-5">
      <h1 className="sr-only">Works</h1>
      <TerminalPrompt command={command} result={`${active.count} items`} />
      <nav aria-label="작업 분류" className="flex flex-wrap gap-2 text-sm">
        {LINKS.map((link) => {
          const isActive = link.href === active.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={flagClassName(isActive)}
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
