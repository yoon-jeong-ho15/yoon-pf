import { expect, test } from "vitest";
import { getPostExcerpt, markdownToPlainText } from "./excerpt";

test("strips markdown syntax to plain text", () => {
  expect(
    markdownToPlainText("# 제목\n\n**굵게** [링크](http://a.b) `code`"),
  ).toBe("제목\n\n굵게 링크 code");
});

test("returns short posts whole", () => {
  expect(getPostExcerpt("한 줄\n\n두 줄")).toEqual({
    paragraphs: ["한 줄", "두 줄"],
    isComplete: true,
  });
});

test("returns an empty complete excerpt for an empty body", () => {
  expect(getPostExcerpt("")).toEqual({ paragraphs: [], isComplete: true });
});

test("cuts long posts at a paragraph boundary", () => {
  const first = "가".repeat(100);
  const second = "나".repeat(100);
  expect(getPostExcerpt(`${first}\n\n${second}`, 150)).toEqual({
    paragraphs: [first],
    isComplete: false,
  });
});

test("truncates a single over-long paragraph", () => {
  const result = getPostExcerpt("가".repeat(300), 100);
  expect(result.isComplete).toBe(false);
  expect(result.paragraphs[0]).toBe(`${"가".repeat(100)}…`);
});
