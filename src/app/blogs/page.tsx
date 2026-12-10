import PostTimeline, { type TimelineEntry } from "@/components/(markdown)/post-timeline";
import { getPostExcerpt } from "@/lib/excerpt";
import { getPostInfo } from "@/lib/post-info";
import { postHref } from "@/lib/post-links";
import { compareByNewest, getPostEntries } from "@/lib/posts";

export const metadata = {
  title: "Blogs | 윤정호",
  description: "짧은 생각과 기록",
};

export default async function Page() {
  const entries = (await getPostEntries("blogs")).sort((a, b) => compareByNewest(a.meta, b.meta));

  const timeline: TimelineEntry[] = entries.map(({ meta, body }) => {
    const { frontmatter, slug } = meta;
    const { paragraphs, isComplete } = getPostExcerpt(body);
    return {
      href: postHref(slug),
      category: slug[0],
      file: slug[slug.length - 1],
      title: frontmatter.title,
      date: frontmatter.date,
      tags: frontmatter.tags ?? [],
      ...getPostInfo(frontmatter),
      paragraphs,
      isComplete,
    };
  });

  return <PostTimeline entries={timeline} />;
}
