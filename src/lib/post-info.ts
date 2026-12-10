import type { PostFrontmatter } from "@/types";

export type PostInfo = {
  /** e.g. "셀린 송 · 2023" — whichever of director/platform/year exist. */
  byline: string;
  /** e.g. "★ 4.5"; empty when the post has no rating. */
  rating: string;
};

/** Pulls the optional review-style extras (director, year, rating) out of frontmatter. */
export function getPostInfo(frontmatter: PostFrontmatter): PostInfo {
  const { director, platform, year, rating: score } = frontmatter;
  const byline = [director, platform, year]
    .filter((v) => typeof v === "string" || typeof v === "number")
    .join(" · ");
  const rating = typeof score === "number" || typeof score === "string" ? `★ ${score}` : "";
  return { byline, rating };
}
