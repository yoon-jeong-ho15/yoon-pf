import type { Metadata } from "next";
import { notFound } from "next/navigation";
import WorksBento from "@/components/works/works-bento";
import { WORK_CATEGORIES, getWorksByCategory } from "@/data/works";

type Props = { params: Promise<{ category: string }> };

function getCategory(slug: string) {
  const category = WORK_CATEGORIES.find((category) => category.slug === slug);
  if (!category) notFound();
  return category;
}

export function generateStaticParams() {
  return WORK_CATEGORIES.map(({ slug }) => ({ category: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = getCategory((await params).category);
  return {
    title: `${category.title} | Works | 윤정호`,
    description: category.description,
  };
}

export default async function WorkCategoryPage({ params }: Props) {
  const category = getCategory((await params).category);
  const works = getWorksByCategory(category.slug);

  return (
    <section aria-labelledby="category-title">
      <h2 id="category-title" className="sr-only">{category.title}</h2>
      <WorksBento works={works} />
    </section>
  );
}
