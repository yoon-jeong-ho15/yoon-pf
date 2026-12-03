/** Top-level folders under `md/` that hold a category tree of posts. */
export type ContentSection = "blogs";

type MarkdownFrontmatter = {
  title: string;
  link?: string[];
  tags?: string[];
};

export type CategoryFrontmatter = MarkdownFrontmatter & {
  topic?: string[];
  instructor?: string[];
  chapter?: string;
  provide?: string[];
};

export type PostFrontmatter = MarkdownFrontmatter & {
  date: string;
  order?: string | number;
};

export type PostMeta = {
  frontmatter: PostFrontmatter;
  slug: string[];
  /** Resolved by resolvePostImage; always a usable URL (falls back to the default image). */
  thumbnail: string;
  itemImage: string;
};

export type CategoryTree = {
  frontmatter: CategoryFrontmatter;
  slug: string[];
  children: CategoryTree[];
  posts: PostMeta[];
  description?: string;
};

export type LinkMetadata = {
  url: string;
  title?: string;
  description?: string;
  image?: string;
  icon?: string;
  fetchedAt?: number;
};
