/** Top-level folders under `md/` that hold a category tree of posts. */
export type ContentSection = "blogs";

type MarkdownFrontmatter = {
  title: string;
  link?: string[];
  tags?: string[];
};

export type CategoryFrontmatter = MarkdownFrontmatter;

export type PostFrontmatter = MarkdownFrontmatter & {
  date: string;
  order?: string | number;
  /** Optional review extras shown in the byline: "director · platform · year ★ rating". */
  director?: string;
  platform?: string;
  year?: string | number;
  rating?: string | number;
};

export type PostMeta = {
  frontmatter: PostFrontmatter;
  slug: string[];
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
