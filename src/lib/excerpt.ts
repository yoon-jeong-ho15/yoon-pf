/** Posts at or under this many characters are shown in full in the timeline. */
export const SHORT_POST_MAX_CHARS = 160;

/** Strips the most common markdown/HTML syntax so a post body reads as plain text. */
export function markdownToPlainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/(\*\*|__|\*|_|`)/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export type PostExcerpt = {
  /** Plain-text paragraphs to display. */
  paragraphs: string[];
  /** True when the whole body fits, so no "read more" is needed. */
  isComplete: boolean;
};

/** Short posts come back whole; longer ones are cut at the first paragraph(s) that fit. */
export function getPostExcerpt(
  markdown: string,
  maxChars = SHORT_POST_MAX_CHARS,
): PostExcerpt {
  const text = markdownToPlainText(markdown);
  const paragraphs = text ? text.split(/\n{2,}/).map((p) => p.trim()) : [];

  if (text.length <= maxChars) return { paragraphs, isComplete: true };

  const kept: string[] = [];
  let length = 0;
  for (const paragraph of paragraphs) {
    if (length + paragraph.length > maxChars && kept.length > 0) break;
    kept.push(paragraph);
    length += paragraph.length;
  }

  const last = kept.length - 1;
  if (kept[last].length > maxChars) {
    kept[last] = `${kept[last].slice(0, maxChars).trimEnd()}…`;
  }
  return { paragraphs: kept, isComplete: false };
}
