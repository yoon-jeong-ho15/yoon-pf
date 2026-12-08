"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";

export type TimelineEntry = {
  href: string;
  title: string;
  date: string;
  month: string;
  tags: string[];
  byline: string;
  rating: string;
  paragraphs: string[];
  isComplete: boolean;
};

const pill =
  "rounded-full px-2.5 py-0.5 text-xs transition-colors";

export default function PostTimeline({ entries }: { entries: TimelineEntry[] }) {
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const tags = useMemo(
    () => [...new Set(entries.flatMap((entry) => entry.tags))].sort(),
    [entries],
  );
  const visible = activeTag
    ? entries.filter((entry) => entry.tags.includes(activeTag))
    : entries;

  const groups: { month: string; items: TimelineEntry[] }[] = [];
  for (const entry of visible) {
    const last = groups[groups.length - 1];
    if (last?.month === entry.month) last.items.push(entry);
    else groups.push({ month: entry.month, items: [entry] });
  }

  return (
    <div className="flex flex-col gap-10">
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5" aria-label="태그 필터">
          {[null, ...tags].map((tag) => (
            <button
              key={tag ?? "all"}
              type="button"
              aria-pressed={activeTag === tag}
              onClick={() => setActiveTag(tag)}
              className={cn(
                pill,
                activeTag === tag
                  ? "bg-foreground text-surface"
                  : "bg-tag-bg text-text-secondary hover:bg-hover-bg",
              )}
            >
              {tag ? `#${tag}` : "all"}
            </button>
          ))}
        </div>
      )}

      {groups.length === 0 && (
        <p className="text-sm text-text-muted">아직 올린 글이 없어요.</p>
      )}

      {groups.map(({ month, items }) => (
        <section key={month} className="flex flex-col gap-6">
          <h2 className="font-mono text-xs tracking-widest text-text-muted flex items-center gap-3">
            {month}
            <span className="h-px flex-1 bg-muted" />
          </h2>
          <ol className="flex flex-col">
            {items.map((entry) => (
              <li
                key={entry.href}
                className="group grid gap-1 sm:gap-6 sm:grid-cols-[4.5rem_1fr] py-5 border-b border-muted/60 last:border-b-0"
              >
                <time className="font-mono text-xs text-text-muted tabular-nums sm:pt-1.5">
                  {entry.date.slice(5).replace("-", ".")}
                </time>
                <article className="flex flex-col gap-2 min-w-0">
                  <div className="flex items-baseline gap-x-3 gap-y-1 flex-wrap">
                    <h3 className="text-lg font-semibold tracking-tight">
                      <Link
                        href={entry.href}
                        className="underline-offset-4 decoration-muted group-hover:underline"
                      >
                        {entry.title}
                      </Link>
                    </h3>
                    {(entry.byline || entry.rating) && (
                      <span className="text-xs text-text-muted">
                        {entry.byline}
                        {entry.rating && (
                          <span className="ml-2 text-amber-600 dark:text-amber-400">
                            {entry.rating}
                          </span>
                        )}
                      </span>
                    )}
                  </div>
                  <div className="text-[0.95rem] leading-7 text-text-secondary flex flex-col gap-2">
                    {entry.paragraphs.map((paragraph, i) => (
                      <p key={i} className="whitespace-pre-line">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {!entry.isComplete && (
                      <Link
                        href={entry.href}
                        className="mr-1 text-xs font-medium text-foreground underline underline-offset-4 decoration-muted hover:decoration-foreground"
                      >
                        더 보기
                      </Link>
                    )}
                    {entry.tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setActiveTag(tag)}
                        className={cn(
                          pill,
                          "bg-tag-bg text-text-muted hover:text-foreground",
                        )}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
