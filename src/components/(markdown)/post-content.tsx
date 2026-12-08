import Link from "next/link";
import type { PostMeta } from "@/types";
import TopButton from "@/components/top-button";
import CopyLinkButton from "@/components/(markdown)/copy-link-button";
import { getPostInfo } from "@/lib/post-info";

type PostLink = { href: string; title: string };

export default function PostContent({
  post,
  content,
  newer,
  older,
  related = [],
}: {
  post: PostMeta;
  content: string;
  newer?: PostLink | null;
  older?: PostLink | null;
  related?: PostLink[];
}) {
  const { frontmatter } = post;
  const { byline, rating } = getPostInfo(frontmatter);

  return (
    <div className="flex-1 flex justify-center min-h-screen p-4 mb-16">
      <main className="w-full max-w-3xl bg-surface border border-default p-6 sm:p-8 flex flex-col gap-8">
        <Link href="/blogs" className="font-mono text-xs text-text-muted hover:underline">
          ← cd ..
        </Link>

        <header className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <time>{frontmatter.date}</time>
            <CopyLinkButton />
          </div>
          <h1 className="text-2xl font-bold">{frontmatter.title}</h1>
          {(byline || rating) && (
            <p className="text-xs text-text-muted">
              {[byline, rating].filter(Boolean).join("  ")}
            </p>
          )}
        </header>

        <article
          className="prose dark:prose-invert text-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: content }}
        />

        {frontmatter.tags && frontmatter.tags.length > 0 && (
          <div className="flex gap-2 text-xs text-text-muted">
            {frontmatter.tags.map((tag) => (
              <span key={tag}>#{tag}</span>
            ))}
          </div>
        )}

        {related.length > 0 && (
          <section className="flex flex-col gap-2 border-t border-muted pt-4 text-sm">
            <h2 className="text-xs text-text-muted">비슷한 글</h2>
            {related.map((item) => (
              <Link key={item.href} href={item.href} className="hover:underline">
                {item.title}
              </Link>
            ))}
          </section>
        )}

        <nav className="flex justify-between gap-4 border-t border-muted pt-4 text-sm">
          {newer ? (
            <Link href={newer.href} className="hover:underline">
              ← {newer.title}
            </Link>
          ) : (
            <span />
          )}
          {older ? (
            <Link href={older.href} className="hover:underline text-right">
              {older.title} →
            </Link>
          ) : (
            <span />
          )}
        </nav>
        <TopButton />
      </main>
    </div>
  );
}
