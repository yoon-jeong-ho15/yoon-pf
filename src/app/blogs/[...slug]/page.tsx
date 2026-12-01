import ReviewItem from "@/components/(markdown)/review-item";
import {
  generatePostStaticParams,
  getPostBySlug,
  isReviewPost,
} from "@/lib/posts";
import { markdownToHtml } from "@/lib/markdown";
import { notFound } from "next/navigation";
import { MetadataProvider } from "@/hooks/useMetadata";
import { getLinkMetadataMap } from "@/lib/metadata";
import PostContent from "@/components/(markdown)/post-content";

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
  const [content, metadataMap] = await Promise.all([
    markdownToHtml(body),
    getLinkMetadataMap(meta.frontmatter.link),
  ]);

  return (
    <MetadataProvider metadataMap={metadataMap}>
      <PostContent post={meta} content={content}>
        {isReviewPost(meta) && (
          <div className="flex justify-center">
            <ReviewItem post={meta} />
          </div>
        )}
      </PostContent>
    </MetadataProvider>
  );
}

