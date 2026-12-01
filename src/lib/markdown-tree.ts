import fs from "fs";
import Path from "path";
import matter from "gray-matter";
import { cache } from "react";
import {
  CategoryFrontmatter,
  CategoryTree,
  NoteMeta,
} from "@/types";
import {
  normalizeFrontmatter,
  normalizeNoteFrontmatter,
} from "@/lib/frontmatter";
import { resolveThumbnail } from "@/lib/image-resolver";

export const CONTENT_ROOT_PATH = Path.join(process.cwd(), "md");

const CATEGORY_INDEX_FILE = "index.md";

/** Hidden (`.`) and template (`_`) entries are not part of the content tree. */
export const isContentEntry = (name: string) =>
  !name.startsWith(".") && !name.startsWith("_");

/**
 * Builds a slug from a content path, dropping the leading content type segment
 * (e.g. `<root>/blogs/review/book.md` → `["review", "book"]`).
 */
function toSlug(rootPath: string, fullPath: string): string[] {
  return Path.relative(rootPath, fullPath)
    .replace(/\.md$/, "")
    .split(Path.sep)
    .slice(1);
}

export function isMissingPathError(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}

async function readContentEntries(dirPath: string) {
  const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });
  return entries.filter((entry) => isContentEntry(entry.name));
}

/** Explicit `order` first (ascending), then title alphabetically. */
function compareNotes(a: NoteMeta, b: NoteMeta): number {
  const orderA = a.frontmatter.order;
  const orderB = b.frontmatter.order;

  if (orderA !== undefined && orderB !== undefined) {
    return Number(orderA) - Number(orderB);
  }
  if (orderA !== undefined) return -1;
  if (orderB !== undefined) return 1;
  return a.frontmatter.title.localeCompare(b.frontmatter.title);
}

async function parseNoteFile(
  fullPath: string,
  rootPath: string,
): Promise<NoteMeta> {
  const { data } = matter(await fs.promises.readFile(fullPath, "utf8"));
  const slug = toSlug(rootPath, fullPath);
  const fileName = slug[slug.length - 1];

  const [thumbnail, itemImage] = await Promise.all([
    resolveThumbnail(fileName, "thumbnail"),
    resolveThumbnail(fileName, "item"),
  ]);

  return {
    frontmatter: normalizeNoteFrontmatter(data, fileName),
    slug,
    thumbnail,
    itemImage,
  };
}

async function parseCategoryIndex(
  dirPath: string,
  dirName: string,
): Promise<{ frontmatter: CategoryFrontmatter; description?: string }> {
  const indexPath = Path.join(dirPath, CATEGORY_INDEX_FILE);

  let fileContent: string;
  try {
    fileContent = await fs.promises.readFile(indexPath, "utf8");
  } catch (error) {
    if (isMissingPathError(error)) return { frontmatter: { title: dirName } };
    throw error;
  }

  const { data, content } = matter(fileContent);
  return {
    frontmatter: normalizeFrontmatter(data, dirName),
    description: content,
  };
}

async function parseCategoryDirectory(
  dirPath: string,
  rootPath: string,
): Promise<CategoryTree> {
  const dirName = Path.basename(dirPath);
  const entries = await readContentEntries(dirPath);

  const childDirs = entries.filter((entry) => entry.isDirectory());
  const noteFiles = entries.filter(
    (entry) =>
      entry.isFile() &&
      entry.name.endsWith(".md") &&
      entry.name !== CATEGORY_INDEX_FILE,
  );

  const [index, children, notes] = await Promise.all([
    parseCategoryIndex(dirPath, dirName),
    Promise.all(
      childDirs.map((entry) =>
        parseCategoryDirectory(Path.join(dirPath, entry.name), rootPath),
      ),
    ),
    Promise.all(
      noteFiles.map((entry) =>
        parseNoteFile(Path.join(dirPath, entry.name), rootPath),
      ),
    ),
  ]);

  return {
    slug: toSlug(rootPath, dirPath),
    children,
    notes: notes.sort(compareNotes),
    frontmatter: index.frontmatter,
    description: index.description,
  };
}

export const getMDTree = cache(async (
  type: string,
  rootPath = CONTENT_ROOT_PATH,
): Promise<CategoryTree[]> => {
  const typePath = Path.join(rootPath, type);

  let entries: fs.Dirent[];
  try {
    entries = await readContentEntries(typePath);
  } catch (error) {
    if (isMissingPathError(error)) return [];
    throw error;
  }

  return Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map((entry) =>
        parseCategoryDirectory(Path.join(typePath, entry.name), rootPath),
      ),
  );
});
