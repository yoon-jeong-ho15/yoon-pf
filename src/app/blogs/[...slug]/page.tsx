import {
  compareByNewest,
  getPostBySlug,
  getPosts,
  generatePostStaticParams,
} from "@/lib/posts";
import { markdownToHtml } from "@/lib/markdown";
import { notFound } from "next/navigation";
import { MetadataProvider } from "@/hooks/useMetadata";
import { getLinkMetadataMap } from "@/lib/metadata";
import PostContent from "@/components/(markdown)/post-content";
import type { PostMeta } from "@/types";

export async function generateStaticParams() {
  return generatePostStaticParams("blogs");
}

const toLink = (post: PostMeta) => ({
  href: `/blogs/${post.slug.join("/")}`,
  title: post.frontmatter.title,
});

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;

  const post = await getPostBySlug("blogs", slug);
  if (!post) return notFound();

  const { meta, body } = post;
  const [content, metadataMap, allPosts] = await Promise.all([
    markdownToHtml(body),
    getLinkMetadataMap(meta.frontmatter.link),
    getPosts("blogs"),
  ]);

  const sorted = allPosts.sort(compareByNewest);
  const index = sorted.findIndex((p) => p.slug.join("/") === meta.slug.join("/"));
  const newer = index > 0 ? toLink(sorted[index - 1]) : null;
  const older = index < sorted.length - 1 ? toLink(sorted[index + 1]) : null;

  const tags = new Set(meta.frontmatter.tags ?? []);
  const related = sorted
    .filter(
      (p) =>
        p !== sorted[index] &&
        p.slug.join("/") !== meta.slug.join("/") &&
        p.frontmatter.tags?.some((tag) => tags.has(tag)),
    )
    .slice(0, 3)
    .map(toLink);

  return (
    <MetadataProvider metadataMap={metadataMap}>
      <PostContent
        post={meta}
        content={content}
        newer={newer}
        older={older}
        related={related}
      />
    </MetadataProvider>
  );
}
