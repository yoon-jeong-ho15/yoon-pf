import Link from "next/link";
import type { PostMeta } from "@/types";
import ImageWithFallback from "@/components/ui/image-with-fallback";
import { DEFAULT_IMAGE_FALLBACK } from "@/lib/image-fallback";

export default function PostCard({
  post,
  href,
}: {
  post: PostMeta;
  href: string;
}) {
  const categoryPath = post.slug.slice(0, -1);

  return (
    <div className="border border-default flex flex-col px-2">
      <div className="text-xs border-b border-muted w-fit p-1 pr-4 flex gap-2 text-muted">
        {categoryPath.map((segment, depth) => (
          <span
            key={depth}
            className="not-last:after:content-['>'] not-last:after:ml-2"
          >
            {segment}
          </span>
        ))}
      </div>

      <Link href={href}>
        <div className="p-1 overflow-hidden relative w-full h-78 bg-layout-bg flex items-center justify-center my-2 shadow">
          <ImageWithFallback
            src={post.thumbnail || DEFAULT_IMAGE_FALLBACK}
            alt={`${post.frontmatter.title} thumbnail`}
            fill
            className="object-cover hover:scale-105 transition-all duration-300"
          />
        </div>
        <span className="text-2xl font-bold">{post.frontmatter.title}</span>
      </Link>
      <span className="text-[0.6rem] text-muted">
        {post.frontmatter.date}
      </span>
      <div className="text-xs p-3">
        {post.frontmatter.tags?.map((tag) => (
          <span
            key={tag}
            className="mr-1 not-last:after:content-[','] bg-tag-bg rounded bg-muted shadow px-1"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
