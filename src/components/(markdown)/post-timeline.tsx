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
    <div className="flex flex-col gap-8">
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2 text-xs" aria-label="태그 필터">
          {[null, ...tags].map((tag) => (
            <button
              key={tag ?? "all"}
              type="button"
              aria-pressed={activeTag === tag}
              onClick={() => setActiveTag(tag)}
              className={cn(
                "px-2 py-0.5 border border-muted rounded hover:bg-hover-bg",
                activeTag === tag && "bg-tag-bg text-tag-text border-default",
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
          <h2 className="text-xs text-text-muted border-b border-muted pb-1">
            {month}
          </h2>
          <ol className="flex flex-col gap-8">
            {items.map((entry) => (
              <li key={entry.href}>
                <article className="flex flex-col gap-2">
                  <div className="flex items-baseline gap-3 flex-wrap">
                    <time className="text-xs text-text-muted tabular-nums">
                      {entry.date}
                    </time>
                    <h3 className="text-lg font-bold">
                      <Link href={entry.href} className="hover:underline">
                        {entry.title}
                      </Link>
                    </h3>
                    {(entry.byline || entry.rating) && (
                      <span className="text-xs text-text-muted">
                        {[entry.byline, entry.rating].filter(Boolean).join("  ")}
                      </span>
                    )}
                  </div>
                  <div className="text-sm leading-relaxed text-text-secondary flex flex-col gap-2">
                    {entry.paragraphs.map((paragraph, i) => (
                      <p key={i} className="whitespace-pre-line">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-text-muted">
                    {!entry.isComplete && (
                      <Link href={entry.href} className="underline underline-offset-2">
                        더 보기
                      </Link>
                    )}
                    {entry.tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setActiveTag(tag)}
                        className="hover:underline"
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
