"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import { MacWindow } from "@/components/ui/mac-window";
import { PostByline } from "@/components/(markdown)/post-meta";
import { FlagButton } from "@/components/ui/flag";
import { TerminalHeader } from "@/components/ui/terminal";

export type TimelineEntry = {
  href: string;
  category: string;
  file: string;
  title: string;
  date: string;
  tags: string[];
  byline: string;
  rating: string;
};

export default function PostTimeline({ entries }: { entries: TimelineEntry[] }) {
  const [active, setActive] = useState<string | null>(null);

  const categories = [...new Set(entries.map((entry) => entry.category))];
  const flags = [
    { key: null, label: "--all", count: entries.length },
    ...categories.map((category) => ({
      key: category,
      label: `--${category}`,
      count: entries.filter((entry) => entry.category === category).length,
    })),
  ];
  const visible = active ? entries.filter((entry) => entry.category === active) : entries;

  return (
    <>
      <TerminalHeader
        title="Blogs"
        command={active ? `ls ./blogs/${active}` : "ls ./blogs"}
        result={`${visible.length} posts`}
      >
        <nav aria-label="글 분류" className="flex flex-wrap gap-2">
          {flags.map((flag) => (
            <FlagButton
              key={flag.label}
              isActive={flag.key === active}
              count={flag.count}
              onClick={() => setActive(flag.key)}
            >
              {flag.label}
            </FlagButton>
          ))}
        </nav>
      </TerminalHeader>

      <MacWindow title={active ? `blogs/${active}` : "blogs"} meta={`${visible.length} posts`}>
        {visible.length === 0 && (
          <p className="p-5 text-sm text-text-muted">아직 올린 글이 없어요.</p>
        )}
        <ol className="divide-y divide-muted">
          {visible.map((entry) => (
            <li key={entry.href}>
              <article className="flex flex-col gap-3 px-4 py-5 md:px-6">
                <div className="flex items-center justify-between gap-3 text-xs text-text-muted">
                  <span className="truncate">{entry.file}.md</span>
                  <time className="shrink-0 tabular-nums">{entry.date}</time>
                </div>
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h2 className="text-lg font-bold">
                    <Link href={entry.href} className="underline-offset-4 hover:underline">
                      {entry.title}
                    </Link>
                  </h2>
                  <PostByline as="span" byline={entry.byline} rating={entry.rating} className="text-xs" />
                </div>
                {entry.tags.length > 0 && (
                  <ul aria-label="태그" className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-text-secondary">
                    {entry.tags.map((tag) => (
                      <li key={tag}>#{tag}</li>
                    ))}
                  </ul>
                )}
                <div className="flex items-center justify-between gap-3 text-xs text-text-muted">
                  <span className="uppercase">{entry.category}</span>
                  <Link href={entry.href} className="group flex shrink-0 items-center gap-1 text-badge-text">
                    open
                    <ArrowRightIcon
                      aria-hidden="true"
                      className="size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
                    />
                  </Link>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </MacWindow>
    </>
  );
}
