import { SectionLayout } from "@/components/section-layout";

export default function BlogsLayout({ children }: { children: React.ReactNode }) {
  return <SectionLayout width="narrow">{children}</SectionLayout>;
}
