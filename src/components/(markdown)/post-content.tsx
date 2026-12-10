import Link from "next/link";
import type { PostMeta } from "@/types";
import TopButton from "@/components/top-button";
import CopyLinkButton from "@/components/(markdown)/copy-link-button";
import BackTrafficLights from "@/components/(markdown)/back-traffic-lights";
import { PostByline, PostTags } from "@/components/(markdown)/post-meta";
import { FlagLink } from "@/components/ui/flag";
import { MacWindow } from "@/components/ui/mac-window";
import { TerminalHeader } from "@/components/ui/terminal";
import { getPostInfo } from "@/lib/post-info";
import { postFilePath, type PostLink } from "@/lib/post-links";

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
  const { frontmatter, slug } = post;
  const { byline, rating } = getPostInfo(frontmatter);

  return (
    <>
      <TerminalHeader command={`cat ${postFilePath(slug)}`} result={frontmatter.date} />

      <MacWindow
        title={`${slug[slug.length - 1]}.md`}
        meta={frontmatter.date}
        lights={<BackTrafficLights />}
      >
        <div className="flex flex-col gap-6 p-5 md:p-8">
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold md:text-3xl">{frontmatter.title}</h1>
            <PostByline byline={byline} rating={rating} className="text-sm" />
          </div>
          <article
            className="prose dark:prose-invert max-w-none text-[0.95rem] prose-p:leading-8"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-muted px-5 py-2.5 text-xs text-text-muted md:px-8">
          <PostTags category={slug[0]} tags={frontmatter.tags} />
          <CopyLinkButton />
        </div>
      </MacWindow>

      {related.length > 0 && (
        <section className="flex flex-col gap-2 text-sm">
          <h2 className="text-text-muted">## related</h2>
          <ul className="flex flex-col gap-1">
            {related.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-text-secondary underline-offset-4 hover:text-foreground hover:underline"
                >
                  <span className="text-text-muted">&gt; </span>
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label="이전/다음 글" className="flex flex-wrap justify-between gap-2">
        <FlagLink href="/blogs">cd ..</FlagLink>
        <span className="flex flex-wrap gap-2">
          {newer && (
            <FlagLink href={newer.href}>
              --prev
              <span className="ml-2 max-w-48 truncate text-xs text-text-muted">{newer.title}</span>
            </FlagLink>
          )}
          {older && (
            <FlagLink href={older.href}>
              --next
              <span className="ml-2 max-w-48 truncate text-xs text-text-muted">{older.title}</span>
            </FlagLink>
          )}
        </span>
      </nav>
      <TopButton />
    </>
  );
}
