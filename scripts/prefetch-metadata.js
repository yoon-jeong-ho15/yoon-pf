import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import matter from "gray-matter";
import {
  BUILD_FETCH_TIMEOUT_MS,
  DEFAULT_CACHE_TTL_MS,
  refreshMetadataCache,
} from "../src/lib/metadata-extractor.js";

const MD_DIR = path.join(process.cwd(), "md");
const CACHE_PATH = path.join(process.cwd(), "src/cache/metadata-cache.json");

// Helper to filter out hidden or template files/folders
const isValidPath = (name) => !name.startsWith(".") && !name.startsWith("_");

/** Normalizes a frontmatter `link` value (string or list) into trimmed, non-empty URLs. */
function toLinkList(value) {
  const values = Array.isArray(value) ? value : [value];
  return values
    .filter((link) => typeof link === "string")
    .map((link) => link.trim())
    .filter(Boolean);
}

// Recursive markdown scanner
export function scanMarkdownFiles(dir, allLinks = new Set()) {
  if (!fs.existsSync(dir)) return allLinks;

  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    if (!isValidPath(entry.name)) continue;

    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanMarkdownFiles(fullPath, allLinks);
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      try {
        const fileContent = fs.readFileSync(fullPath, "utf8");
        const { data } = matter(fileContent);
        for (const link of toLinkList(data.link)) {
          allLinks.add(link);
        }
      } catch (err) {
        console.error(`[Prefetch] Failed to parse frontmatter for ${fullPath}:`, err.message);
      }
    }
  }

  return allLinks;
}

function loadExistingCache(cachePath) {
  if (!fs.existsSync(cachePath)) return {};
  console.log(`[Prefetch] Loading existing cache from ${cachePath}`);
  return JSON.parse(fs.readFileSync(cachePath, "utf8"));
}

export async function prefetchMetadata({
  mdDir = MD_DIR,
  cachePath = CACHE_PATH,
  ttlMs = DEFAULT_CACHE_TTL_MS,
  timeoutMs = BUILD_FETCH_TIMEOUT_MS,
  fetchFn = globalThis.fetch,
  now = Date.now,
} = {}) {
  console.log("[Prefetch] Scanning markdown files for external links...");
  const allLinks = scanMarkdownFiles(mdDir);
  console.log(`[Prefetch] Found ${allLinks.size} unique links.`);

  // 1. Load existing cache
  const cache = loadExistingCache(cachePath);

  // 2. Resolve missing or expired metadata, one link at a time
  const { updatedCount, failures } = await refreshMetadataCache(allLinks, cache, {
    sequential: true,
    timeoutMs,
    ttlMs,
    fetchFn,
    now,
  });

  for (const { url, error } of failures) {
    console.error(`[Prefetch] Failed to fetch metadata for ${url}:`, error);
  }
  console.log(`[Prefetch] Completed. ${updatedCount} links updated.`);

  // 3. Save new cache
  fs.mkdirSync(path.dirname(cachePath), { recursive: true });
  fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2), "utf8");
  console.log(`[Prefetch] Cache successfully saved to ${cachePath}`);

  return {
    cache,
    updatedCount,
    failedCount: failures.length,
    totalLinks: allLinks.size,
  };
}

const isDirectExecution = (() => {
  if (!process.argv[1]) return false;
  try {
    return (
      fs.realpathSync(process.argv[1]) ===
      fs.realpathSync(fileURLToPath(import.meta.url))
    );
  } catch {
    return path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
})();

if (isDirectExecution) {
  prefetchMetadata().catch((err) => {
    console.error("[Prefetch] Fatal error during prefetch:", err);
    process.exit(1);
  });
}
