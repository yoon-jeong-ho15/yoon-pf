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
import { getAdjacentPosts, getRelatedPosts } from "@/lib/post-links";

export async function generateStaticParams() {
  return generatePostStaticParams("blogs");
}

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
  const { newer, older } = getAdjacentPosts(sorted, meta);
  const related = getRelatedPosts(sorted, meta);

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
