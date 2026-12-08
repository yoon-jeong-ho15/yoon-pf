import fs from "fs";
import Path from "path";
import matter from "gray-matter";
import type { ContentSection, PostMeta } from "@/types";
import { collectPosts } from "@/lib/tree";
import {
  CONTENT_ROOT_PATH,
  getCategoryTree,
  isMissingPathError,
} from "@/lib/markdown-tree";

const REVIEW_CATEGORY = "review";

/** Reads a post's markdown body (frontmatter stripped); null when the file does not exist. */
async function readPostBody(
  section: ContentSection,
  slug: string[],
  rootPath = CONTENT_ROOT_PATH,
): Promise<string | null> {
  const fullPath = Path.join(rootPath, section, ...slug) + ".md";
  const relativePath = Path.relative(rootPath, fullPath);

  if (
    relativePath === ".." ||
    relativePath.startsWith(`..${Path.sep}`) ||
    Path.isAbsolute(relativePath)
  ) {
    console.warn(`Prevented directory traversal attempt: ${fullPath}`);
    return null;
  }

  let content: string;
  try {
    content = await fs.promises.readFile(fullPath, "utf8");
  } catch (error) {
    if (isMissingPathError(error)) return null;
    throw new Error(`Failed to read Markdown post body: ${fullPath}`, { cause: error });
  }

  return matter(content).content;
}

/** Every post in a section, in tree order (category first, then its sub-categories). */
export async function getPosts(
  section: ContentSection,
  rootPath?: string,
): Promise<PostMeta[]> {
  return collectPosts(await getCategoryTree(section, rootPath));
}

/** Every post with its markdown body, for list views that preview content. */
export async function getPostEntries(
  section: ContentSection,
  rootPath?: string,
): Promise<{ meta: PostMeta; body: string }[]> {
  const posts = await getPosts(section, rootPath);
  const entries = await Promise.all(
    posts.map(async (meta) => ({
      meta,
      body: (await readPostBody(section, meta.slug, rootPath)) ?? "",
    })),
  );
  return entries;
}

/** Sort comparator: most recent `date` first. */
export function compareByNewest(a: PostMeta, b: PostMeta): number {
  return b.frontmatter.date.localeCompare(a.frontmatter.date);
}

/** Posts under the top-level `review` category render the ReviewItem summary. */
export function isReviewPost(post: PostMeta): boolean {
  return post.slug[0] === REVIEW_CATEGORY;
}

export async function getPostBySlug(
  section: ContentSection,
  slug: string[],
  rootPath?: string,
): Promise<{ meta: PostMeta; body: string } | null> {
  const targetSlug = slug.join("/");
  const meta = (await getPosts(section, rootPath)).find(
    (post) => post.slug.join("/") === targetSlug,
  );

  if (!meta) return null;

  const body = await readPostBody(section, meta.slug, rootPath);
  return body === null ? null : { meta, body };
}

export async function generatePostStaticParams(
  section: ContentSection,
  rootPath?: string,
) {
  return (await getPosts(section, rootPath)).map(({ slug }) => ({ slug }));
}
