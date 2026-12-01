import fs from "fs";
import Path from "path";
import bundledMetadataCache from "@/cache/metadata-cache.json";
import type { LinkMetadata } from "@/types";
import {
  DEFAULT_CACHE_TTL_MS,
  SERVER_FETCH_TIMEOUT_MS,
  fetchUrlMetadata,
  refreshMetadataCache,
} from "./metadata-extractor.js";

const CACHE_PATH = Path.join(
  process.cwd(),
  "src/cache/metadata-cache.json",
);

// Memory cache initialized with statically bundled build cache
const inMemoryCache: Record<string, LinkMetadata> = {
  ...(bundledMetadataCache as Record<string, LinkMetadata>),
};

export type GetLinkMetadataMapOptions = {
  cache?: Record<string, LinkMetadata>;
  cachePath?: string;
  persist?: boolean;
  timeoutMs?: number;
  ttlMs?: number;
  fetchFn?: typeof fetch;
  now?: () => number;
};

export type GetUrlMetadataOptions = {
  timeoutMs?: number;
  fetchFn?: typeof fetch;
  now?: () => number;
};

async function saveCache(
  cache: Record<string, LinkMetadata>,
  cachePath = CACHE_PATH,
) {
  if (process.env.NODE_ENV === "production") return;
  try {
    const dir = Path.dirname(cachePath);
    await fs.promises.mkdir(dir, { recursive: true });
    await fs.promises.writeFile(cachePath, JSON.stringify(cache, null, 2), "utf8");
  } catch (e) {
    console.error("Failed to save metadata cache", e);
  }
}

/**
 * Tests only touch the disk when they pass an explicit cache path; production never writes.
 */
function shouldPersistByDefault(hasCustomCachePath: boolean): boolean {
  const env = process.env.NODE_ENV;
  if (env === "production") return false;
  return hasCustomCachePath || env !== "test";
}

export async function getLinkMetadataMap(
  links?: string | string[],
  options: GetLinkMetadataMapOptions = {},
): Promise<Record<string, LinkMetadata>> {
  if (!links) return {};
  const rawLinks = Array.isArray(links) ? links : [links];
  const uniqueLinks = new Set(rawLinks.filter(Boolean));

  const cache = options.cache ?? inMemoryCache;
  const shouldPersist =
    options.persist ?? shouldPersistByDefault(options.cachePath !== undefined);

  const { metadataMap, updatedCount, failures } = await refreshMetadataCache(
    uniqueLinks,
    cache,
    {
      timeoutMs: options.timeoutMs ?? SERVER_FETCH_TIMEOUT_MS,
      ttlMs: options.ttlMs ?? DEFAULT_CACHE_TTL_MS,
      fetchFn: options.fetchFn ?? globalThis.fetch,
      now: options.now ?? Date.now,
    },
  );

  for (const { url, error } of failures) {
    console.error(`Failed to fetch metadata for ${url}:`, error);
  }

  if (updatedCount > 0 && shouldPersist) {
    await saveCache(cache, options.cachePath ?? CACHE_PATH);
  }

  return metadataMap;
}

export async function getUrlMetadata(
  url: string,
  options: GetUrlMetadataOptions = {},
): Promise<LinkMetadata> {
  const result = await fetchUrlMetadata(url, {
    timeoutMs: options.timeoutMs ?? SERVER_FETCH_TIMEOUT_MS,
    fetchFn: options.fetchFn ?? globalThis.fetch,
    now: options.now ?? Date.now,
  });

  if (result.ok) {
    return result.metadata;
  }

  console.error(`Failed to fetch metadata for ${url}:`, result.error);
  return { url, title: url };
}
