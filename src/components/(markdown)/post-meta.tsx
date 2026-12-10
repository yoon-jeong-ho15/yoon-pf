import { cn } from "@/lib/utils";

/** "감독 · 연도" with an optional "★ 4.5" after it; renders nothing when both are empty. */
export function PostByline({
  byline,
  rating,
  as: Tag = "p",
  className,
}: {
  byline: string;
  rating: string;
  as?: "p" | "span";
  className?: string;
}) {
  if (!byline && !rating) return null;
  return (
    <Tag className={cn("text-text-muted", className)}>
      {byline}
      {rating && <span className="ml-2 text-text-secondary">{rating}</span>}
    </Tag>
  );
}

/** The post's category in capitals followed by its `#tags`. */
export function PostTags({ category, tags = [] }: { category: string; tags?: string[] }) {
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-1">
      <span className="uppercase">{category}</span>
      {tags.map((tag) => (
        <span key={tag}>#{tag}</span>
      ))}
    </span>
  );
}
