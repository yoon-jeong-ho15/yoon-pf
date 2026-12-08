import { d2Coding } from "@/app/fonts";
import WorksNav from "@/components/works/works-nav";
import { cn } from "@/lib/utils";

export default function WorksLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={cn(
        d2Coding.className,
        "flex-1 flex flex-col gap-6 min-h-screen px-4 md:px-8 pb-16 max-w-7xl w-full mx-auto",
      )}
    >
      <WorksNav />
      {children}
    </div>
  );
}
