import fs from "fs";
import Path from "path";
import { DEFAULT_IMAGE_FALLBACK } from "@/lib/image-fallback";

/** Folders under `public/` that hold per-post images, named after the post file. */
export type PostImageDir = "thumbnails" | "item";

const POST_IMAGE_DIRS: PostImageDir[] = ["thumbnails", "item"];
const IMAGE_EXTENSIONS = [".jpg", ".webp", ".png", ".jpeg", ".gif"];

let imageIndexPromise: Promise<Record<PostImageDir, Set<string>>> | null = null;

async function listPublicDir(dirName: string): Promise<Set<string>> {
  try {
    const files = await fs.promises.readdir(Path.join(process.cwd(), "public", dirName));
    return new Set(files);
  } catch {
    return new Set();
  }
}

/** Reads each image folder once per process and reuses the file listing. */
function getImageIndex() {
  imageIndexPromise ??= (async () => {
    const [thumbnails, item] = await Promise.all(POST_IMAGE_DIRS.map(listPublicDir));
    return { thumbnails, item };
  })();
  return imageIndexPromise;
}

/**
 * Finds the public URL of a post image, looking in `preferredDir` first and then the other
 * folders. Images are matched by file name only, so post file names must be unique across
 * categories. Falls back to the default image when nothing matches.
 */
export async function resolvePostImage(
  fileName: string,
  preferredDir: PostImageDir,
): Promise<string> {
  const index = await getImageIndex();
  const searchOrder = [
    preferredDir,
    ...POST_IMAGE_DIRS.filter((dir) => dir !== preferredDir),
  ];

  for (const dir of searchOrder) {
    for (const ext of IMAGE_EXTENSIONS) {
      const candidate = `${fileName}${ext}`;
      if (index[dir].has(candidate)) return `/${dir}/${candidate}`;
    }
  }
  return DEFAULT_IMAGE_FALLBACK;
}
