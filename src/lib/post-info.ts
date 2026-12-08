import type { PostFrontmatter } from "@/types";

export type PostInfo = {
  /** e.g. "셀린 송 · 2023" — whichever of director/platform/year exist. */
  byline: string;
  /** e.g. "★ 4.5"; empty when the post has no rating. */
  rating: string;
};

/** Pulls the optional review-style extras (director, year, rating) out of frontmatter. */
export function getPostInfo(frontmatter: PostFrontmatter): PostInfo {
  const extra = frontmatter as PostFrontmatter & Record<string, unknown>;
  const byline = [extra.director, extra.platform, extra.year]
    .filter((v) => typeof v === "string" || typeof v === "number")
    .join(" · ");
  const rating =
    typeof extra.rating === "number" || typeof extra.rating === "string"
      ? `★ ${extra.rating}`
      : "";
  return { byline, rating };
}

/** "2026-12-06" → "2026.12" (month group key). */
export function toMonthKey(date: string): string {
  return date.slice(0, 7).replace("-", ".");
}
