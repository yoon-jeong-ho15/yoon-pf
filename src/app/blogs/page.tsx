import PostTimeline, {
  type TimelineEntry,
} from "@/components/(markdown)/post-timeline";
import { getPostExcerpt } from "@/lib/excerpt";
import { getPostInfo, toMonthKey } from "@/lib/post-info";
import { compareByNewest, getPostEntries } from "@/lib/posts";

export const metadata = {
  title: "Blogs | 윤정호",
  description: "짧은 생각과 기록",
};

export default async function Page() {
  const entries = (await getPostEntries("blogs")).sort((a, b) =>
    compareByNewest(a.meta, b.meta),
  );

  const timeline: TimelineEntry[] = entries.map(({ meta, body }) => {
    const { frontmatter } = meta;
    const { paragraphs, isComplete } = getPostExcerpt(body);
    return {
      href: `/blogs/${meta.slug.join("/")}`,
      title: frontmatter.title,
      date: frontmatter.date,
      month: toMonthKey(frontmatter.date),
      tags: frontmatter.tags ?? [],
      ...getPostInfo(frontmatter),
      paragraphs,
      isComplete,
    };
  });

  return (
    <div className="flex-1 flex flex-col items-center min-h-screen p-4">
      <main className="w-full max-w-2xl bg-surface border border-default p-6 sm:p-8 flex flex-col gap-8">
        <h1 className="font-mono text-sm text-text-muted">
          $ ls -t blogs <span className="text-text-secondary">({timeline.length})</span>
        </h1>
        <PostTimeline entries={timeline} />
      </main>
    </div>
  );
}
