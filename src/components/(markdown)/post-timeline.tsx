"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import PostWindow from "@/components/(markdown)/post-window";
import { TerminalPrompt } from "@/components/ui/terminal";
import { flagClassName } from "@/components/ui/window-chrome";

export type TimelineEntry = {
  href: string;
  category: string;
  file: string;
  title: string;
  date: string;
  tags: string[];
  byline: string;
  rating: string;
  paragraphs: string[];
  isComplete: boolean;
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
      <header className="flex flex-col gap-4 border-b border-default pb-5">
        <h1 className="sr-only">Blogs</h1>
        <TerminalPrompt
          command={active ? `ls ./blogs/${active}` : "ls ./blogs"}
          result={`${visible.length} posts`}
        />
        <nav aria-label="글 분류" className="flex flex-wrap gap-2">
          {flags.map((flag) => {
            const isActive = flag.key === active;
            return (
              <button
                key={flag.label}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActive(flag.key)}
                className={flagClassName(isActive)}
              >
                {flag.label}
                <span className={isActive ? "ml-2 text-xs opacity-70" : "ml-2 text-xs text-text-muted"}>
                  {flag.count}
                </span>
              </button>
            );
          })}
        </nav>
      </header>

      <PostWindow title={active ? `blogs/${active}` : "blogs"} meta={`${visible.length} posts`}>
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
                  {(entry.byline || entry.rating) && (
                    <span className="text-xs text-text-muted">
                      {entry.byline}
                      {entry.rating && <span className="ml-2 text-text-secondary">{entry.rating}</span>}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-2 text-sm leading-relaxed text-text-secondary">
                  {entry.paragraphs.map((paragraph, i) => (
                    <p key={i} className="whitespace-pre-line">
                      {i === 0 && (
                        <span aria-hidden="true" className="text-text-muted">
                          &gt;{" "}
                        </span>
                      )}
                      {paragraph}
                    </p>
                  ))}
                </div>
                <div className="flex items-center justify-between gap-3 text-xs text-text-muted">
                  <span className="flex flex-wrap gap-x-3 gap-y-1">
                    <span className="uppercase">{entry.category}</span>
                    {entry.tags.map((tag) => (
                      <span key={tag}>#{tag}</span>
                    ))}
                  </span>
                  <Link href={entry.href} className="group flex shrink-0 items-center gap-1 text-badge-text">
                    {entry.isComplete ? "open" : "read more"}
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
      </PostWindow>
    </>
  );
}
