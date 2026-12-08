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
    <div className="flex-1 flex flex-col items-center p-4 sm:py-10 mb-16">
      <main className="w-full max-w-4xl bg-surface border border-muted rounded-xl shadow-sm p-6 sm:p-12 flex flex-col gap-10">
        <header className="flex flex-col gap-2">
          <h1 className="font-mono text-2xl font-semibold tracking-tight">
            blogs
          </h1>
          <p className="text-sm text-text-muted">
            짧은 생각과 기록 · {timeline.length}개의 글
          </p>
        </header>
        <PostTimeline entries={timeline} />
      </main>
    </div>
  );
}
