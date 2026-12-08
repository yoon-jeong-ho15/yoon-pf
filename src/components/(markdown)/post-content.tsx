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
    <div className="flex-1 flex justify-center p-4 sm:py-10 mb-16">
      <main className="w-full max-w-3xl h-fit bg-surface border border-muted rounded-xl shadow-sm p-6 sm:p-12 flex flex-col gap-10">
        <Link href="/blogs" className="font-mono text-xs text-text-muted hover:text-foreground">
          ← blogs
        </Link>

        <header className="flex flex-col gap-3">
          <div className="flex items-center justify-between font-mono text-xs text-text-muted">
            <time>{frontmatter.date}</time>
            <CopyLinkButton />
          </div>
          <h1 className="text-3xl font-semibold tracking-tight leading-tight">{frontmatter.title}</h1>
          {(byline || rating) && (
            <p className="text-sm text-text-muted">
              {byline}
              {rating && (
                <span className="ml-2 text-amber-600 dark:text-amber-400">{rating}</span>
              )}
            </p>
          )}
        </header>

        <article
          className="prose dark:prose-invert prose-p:leading-8 text-base max-w-none"
          dangerouslySetInnerHTML={{ __html: content }}
        />

        {frontmatter.tags && frontmatter.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {frontmatter.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-tag-bg px-2.5 py-0.5 text-xs text-text-muted">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {related.length > 0 && (
          <section className="flex flex-col gap-2 border-t border-muted pt-6 text-sm">
            <h2 className="font-mono text-xs tracking-widest text-text-muted">RELATED</h2>
            {related.map((item) => (
              <Link key={item.href} href={item.href} className="hover:underline">
                {item.title}
              </Link>
            ))}
          </section>
        )}

        <nav className="grid grid-cols-2 gap-3 text-sm">
          {newer ? (
            <Link href={newer.href} className="rounded-lg border border-muted p-3 hover:bg-hover-bg truncate">
              ← {newer.title}
            </Link>
          ) : (
            <span />
          )}
          {older ? (
            <Link href={older.href} className="rounded-lg border border-muted p-3 hover:bg-hover-bg truncate text-right col-start-2">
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
