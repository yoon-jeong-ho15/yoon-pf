import WorksNav from "@/components/works/works-nav";
import { SectionLayout } from "@/components/section-layout";

export default function WorksLayout({ children }: { children: React.ReactNode }) {
  return (
    <SectionLayout width="wide">
      <WorksNav />
      {children}
    </SectionLayout>
  );
}
