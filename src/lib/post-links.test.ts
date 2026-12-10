import { describe, expect, test } from "vitest";
import type { PostMeta } from "@/types";
import { getAdjacentPosts, getRelatedPosts, postFilePath, postHref } from "./post-links";

const post = (slug: string, date: string, tags?: string[]): PostMeta => ({
  slug: slug.split("/"),
  frontmatter: { title: slug, date, tags },
  thumbnail: "",
  itemImage: "",
});

// Newest first, as the post page passes them.
const a = post("movie/a", "2026-03-01", ["film", "drama"]);
const b = post("game/b", "2026-02-01", ["game"]);
const c = post("movie/c", "2026-01-01", ["film"]);
const d = post("thought/d", "2025-12-01");
const posts = [a, b, c, d];

test("builds hrefs and file paths from slugs", () => {
  expect(postHref(["movie", "a"])).toBe("/blogs/movie/a");
  expect(postFilePath(["movie", "a"])).toBe("./blogs/movie/a.md");
});

describe("getAdjacentPosts", () => {
  test("returns the newer and older neighbours", () => {
    expect(getAdjacentPosts(posts, b)).toEqual({
      newer: { href: "/blogs/movie/a", title: "movie/a" },
      older: { href: "/blogs/movie/c", title: "movie/c" },
    });
  });

  test("has no newer post for the newest and no older post for the oldest", () => {
    expect(getAdjacentPosts(posts, a).newer).toBeNull();
    expect(getAdjacentPosts(posts, d).older).toBeNull();
  });

  test("matches by slug, not by object identity", () => {
    expect(getAdjacentPosts(posts, { ...b }).newer?.href).toBe("/blogs/movie/a");
  });

  test("returns nothing for a post that is not in the list", () => {
    expect(getAdjacentPosts(posts, post("x/y", "2026-01-01"))).toEqual({ newer: null, older: null });
  });
});

describe("getRelatedPosts", () => {
  test("returns other posts that share a tag, excluding the post itself", () => {
    expect(getRelatedPosts(posts, a).map((link) => link.href)).toEqual(["/blogs/movie/c"]);
  });

  test("returns nothing for a post without tags", () => {
    expect(getRelatedPosts(posts, d)).toEqual([]);
  });

  test("stops at the limit", () => {
    const many = Array.from({ length: 5 }, (_, i) => post(`movie/m${i}`, "2026-01-01", ["film"]));
    expect(getRelatedPosts([a, ...many], a)).toHaveLength(3);
  });
});
