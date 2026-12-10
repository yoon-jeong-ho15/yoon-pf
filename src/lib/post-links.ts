import type { PostMeta } from "@/types";

export type PostLink = { href: string; title: string };

/** URL of a blog post, e.g. `["movie", "past-lives"]` → `/blogs/movie/past-lives`. */
export const postHref = (slug: string[]) => `/blogs/${slug.join("/")}`;

/** Path of the post's markdown file as shown in the terminal header. */
export const postFilePath = (slug: string[]) => `./blogs/${slug.join("/")}.md`;

export const isSameSlug = (a: string[], b: string[]) => a.join("/") === b.join("/");

export const toPostLink = (post: PostMeta): PostLink => ({
  href: postHref(post.slug),
  title: post.frontmatter.title,
});

/**
 * The posts right before and after `current` in `posts`, which must be sorted newest first.
 * Both are null when `current` is not in the list.
 */
export function getAdjacentPosts(
  posts: PostMeta[],
  current: PostMeta,
): { newer: PostLink | null; older: PostLink | null } {
  const index = posts.findIndex((post) => isSameSlug(post.slug, current.slug));
  if (index === -1) return { newer: null, older: null };
  return {
    newer: index > 0 ? toPostLink(posts[index - 1]) : null,
    older: index < posts.length - 1 ? toPostLink(posts[index + 1]) : null,
  };
}

/** Up to `limit` other posts that share at least one tag with `current`, in the order of `posts`. */
export function getRelatedPosts(posts: PostMeta[], current: PostMeta, limit = 3): PostLink[] {
  const tags = new Set(current.frontmatter.tags ?? []);
  if (tags.size === 0) return [];
  return posts
    .filter(
      (post) =>
        !isSameSlug(post.slug, current.slug) &&
        post.frontmatter.tags?.some((tag) => tags.has(tag)),
    )
    .slice(0, limit)
    .map(toPostLink);
}
