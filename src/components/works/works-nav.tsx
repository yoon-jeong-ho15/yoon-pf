"use client";

import { usePathname } from "next/navigation";
import { WORK_CATEGORIES, WORKS } from "@/data/works";
import { FlagLink } from "@/components/ui/flag";
import { TerminalHeader } from "@/components/ui/terminal";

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
    <TerminalHeader title="Works" command={command} result={`${active.count} items`}>
      <nav aria-label="작업 분류" className="flex flex-wrap gap-2">
        {LINKS.map((link) => (
          <FlagLink
            key={link.href}
            href={link.href}
            isActive={link.href === active.href}
            count={link.count}
            aria-current={pathname === link.href ? "page" : undefined}
          >
            {link.flag}
          </FlagLink>
        ))}
      </nav>
    </TerminalHeader>
  );
}
