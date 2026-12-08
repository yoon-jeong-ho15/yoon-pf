import { expect, test } from "vitest";
import { getPostInfo, toMonthKey } from "./post-info";

test("builds byline and rating from review extras", () => {
  expect(
    getPostInfo({ title: "t", date: "2026-01-01", director: "셀린 송", year: 2023, rating: 4.5 } as never),
  ).toEqual({ byline: "셀린 송 · 2023", rating: "★ 4.5" });
});

test("is empty without extras", () => {
  expect(getPostInfo({ title: "t", date: "2026-01-01" })).toEqual({ byline: "", rating: "" });
});

test("formats a month key", () => {
  expect(toMonthKey("2026-12-06")).toBe("2026.12");
});

test("uses platform for games", () => {
  expect(
    getPostInfo({ title: "t", date: "2026-01-01", platform: "PC", year: 2020 } as never).byline,
  ).toBe("PC · 2020");
});
