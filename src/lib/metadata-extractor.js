import * as cheerio from "cheerio";

export const BUILD_FETCH_TIMEOUT_MS = 5000;
export const SERVER_FETCH_TIMEOUT_MS = 1500;
export const DEFAULT_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Resolves a potentially relative asset URL (image or icon) against the page URL.
 * Preserves http(s), protocol-relative (//), and data URIs as-is.
 */
function resolveAssetUrl(assetUrl, baseUrl) {
  if (typeof assetUrl !== "string") return undefined;
  const trimmed = assetUrl.trim();
  if (!trimmed) return undefined;

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }

  try {
    return new URL(trimmed, baseUrl).href;
  } catch {
    return undefined;
  }
}

const TITLE_SELECTORS = ['meta[property="og:title"]'];
const DESCRIPTION_SELECTORS = [
  'meta[property="description"]',
  'meta[name="description"]',
  'meta[property="og:description"]',
  'meta[name="og:description"]',
];
const IMAGE_SELECTORS = [
  'meta[property="image"]',
  'meta[name="image"]',
  'meta[property="og:image"]',
  'meta[name="og:image"]',
];
const ICON_SELECTORS = [
  'link[rel="icon"]',
  'link[rel="shortcut icon"]',
  'link[rel="apple-touch-icon"]',
];

/**
 * Returns the first non-empty `attribute` value among `selectors`, in priority order.
 */
function firstAttr($, selectors, attribute) {
  for (const selector of selectors) {
    const value = $(selector).attr(attribute)?.trim();
    if (value) return value;
  }
  return undefined;
}

/**
 * Extracts link metadata from an HTML string using the shared selector rules.
 */
export function extractMetadataFromHtml(url, html, fetchedAt = Date.now()) {
  const $ = cheerio.load(html);

  const title =
    firstAttr($, TITLE_SELECTORS, "content") || $("title").text().trim() || url;
  const description = firstAttr($, DESCRIPTION_SELECTORS, "content");
  const image = resolveAssetUrl(firstAttr($, IMAGE_SELECTORS, "content"), url);
  const icon = resolveAssetUrl(firstAttr($, ICON_SELECTORS, "href"), url);

  return {
    url,
    title,
    ...(description !== undefined ? { description } : {}),
    ...(image !== undefined ? { image } : {}),
    ...(icon !== undefined ? { icon } : {}),
    fetchedAt,
  };
}

export function isMetadataExpired(
  entry,
  now = Date.now(),
  ttlMs = DEFAULT_CACHE_TTL_MS,
) {
  if (!entry || typeof entry.fetchedAt !== "number") {
    return true;
  }
  return now - entry.fetchedAt > ttlMs;
}

function isAbortError(error) {
  const name = error && typeof error === "object" && "name" in error ? String(error.name) : "";
  return name === "TimeoutError" || name === "AbortError";
}

/**
 * Fetches and parses metadata for a URL, distinguishing success from failure.
 * The request (headers and body) is aborted once `timeoutMs` elapses.
 */
export async function fetchUrlMetadata(url, options = {}) {
  const {
    timeoutMs = BUILD_FETCH_TIMEOUT_MS,
    fetchFn = globalThis.fetch,
    now = Date.now,
  } = options;

  if (typeof fetchFn !== "function") {
    return {
      ok: false,
      reason: "network",
      error: "Fetch implementation is not available",
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort(
      new DOMException(`Metadata fetch timed out after ${timeoutMs}ms`, "TimeoutError"),
    );
  }, timeoutMs);

  try {
    const res = await fetchFn(url, {
      headers: { "User-Agent": "Twitterbot/1.0" },
      signal: controller.signal,
    });

    if (!res.ok) {
      return {
        ok: false,
        reason: "http",
        status: res.status,
        error: `HTTP ${res.status}`,
      };
    }

    const html = await res.text();
    return { ok: true, metadata: extractMetadataFromHtml(url, html, now()) };
  } catch (error) {
    const timedOut = controller.signal.aborted || isAbortError(error);
    return {
      ok: false,
      reason: timedOut ? "timeout" : "network",
      error: error instanceof Error ? error.message : String(error),
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Resolves metadata for a URL against an optional existing cache entry.
 * - Fresh cache hits return `kind: "cached"` without fetching.
 * - Successful fetches return `kind: "refreshed"` with the new metadata entry.
 * - Refresh failures return `kind: "stale"` preserving the last valid cached entry.
 * - Initial lookup failures return `kind: "failed"` with a URL display fallback.
 */
export async function resolveMetadataEntry(url, cachedEntry, options = {}) {
  const {
    timeoutMs = BUILD_FETCH_TIMEOUT_MS,
    ttlMs = DEFAULT_CACHE_TTL_MS,
    fetchFn = globalThis.fetch,
    now = Date.now,
  } = options;

  const currentTime = now();

  if (cachedEntry && !isMetadataExpired(cachedEntry, currentTime, ttlMs)) {
    return {
      kind: "cached",
      metadata: cachedEntry,
    };
  }

  const result = await fetchUrlMetadata(url, { timeoutMs, fetchFn, now });

  if (result.ok) {
    return {
      kind: "refreshed",
      metadata: result.metadata,
    };
  }

  if (cachedEntry) {
    return {
      kind: "stale",
      metadata: cachedEntry,
      failure: result,
    };
  }

  return {
    kind: "failed",
    metadata: { url, title: url },
    failure: result,
  };
}

/**
 * Resolves metadata for every URL against `cache`, writing refreshed entries back into it.
 * Stale and failed resolutions leave the cache untouched and are reported in `failures`.
 * `sequential: true` resolves one URL at a time (build prefetch); otherwise all run in parallel.
 */
export async function refreshMetadataCache(urls, cache, options = {}) {
  const { sequential = false, ...resolveOptions } = options;

  const metadataMap = {};
  const failures = [];
  let updatedCount = 0;

  const refreshOne = async (url) => {
    const resolution = await resolveMetadataEntry(url, cache[url], resolveOptions);
    metadataMap[url] = resolution.metadata;

    switch (resolution.kind) {
      case "cached":
        break;
      case "refreshed":
        cache[url] = resolution.metadata;
        updatedCount++;
        break;
      case "stale":
      case "failed":
        failures.push({ url, error: resolution.failure.error });
        break;
    }
  };

  if (sequential) {
    for (const url of urls) await refreshOne(url);
  } else {
    await Promise.all(Array.from(urls, refreshOne));
  }

  return { metadataMap, updatedCount, failures };
}
