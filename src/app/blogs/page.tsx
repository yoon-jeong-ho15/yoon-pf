import PostTimeline, {
  type TimelineEntry,
} from "@/components/(markdown)/post-timeline";
import { getPostInfo } from "@/lib/post-info";
import { postHref } from "@/lib/post-links";
import { compareByNewest, getPosts } from "@/lib/posts";

export const metadata = {
  title: "Blogs | 윤정호",
  description: "짧은 생각과 기록",
};

export default async function Page() {
  const posts = (await getPosts("blogs")).sort(compareByNewest);

  const timeline: TimelineEntry[] = posts.map(({ frontmatter, slug }) => ({
    href: postHref(slug),
    category: slug[0],
    file: slug[slug.length - 1],
    title: frontmatter.title,
    date: frontmatter.date,
    tags: frontmatter.tags ?? [],
    ...getPostInfo(frontmatter),
  }));

  return <PostTimeline entries={timeline} />;
}
