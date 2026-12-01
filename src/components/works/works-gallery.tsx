"use client";

import { useId, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { ModalDialog } from "@/components/ui/modal";
import ImageWithFallback from "@/components/ui/image-with-fallback";
import type { WorkItem } from "@/data/works";

function WorkCard({ work, onSelect }: { work: WorkItem; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="group cursor-pointer border border-default bg-surface rounded overflow-hidden flex flex-col text-left transition-all duration-200 hover:border-muted hover:shadow-md focus:outline-none focus:ring-1 focus:ring-default"
    >
      <div className="relative w-full aspect-square bg-layout-bg overflow-hidden border-b border-default">
        <ImageWithFallback
          src={work.image}
          alt={work.title}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
      </div>
      <div className="p-3 flex items-center justify-between gap-2">
        <span className="font-medium text-sm truncate group-hover:text-foreground">
          {work.title}
        </span>
        {work.year && (
          <span className="text-xs text-muted font-mono shrink-0">{work.year}</span>
        )}
      </div>
    </button>
  );
}

function WorkDetailModal({
  work,
  onClose,
}: {
  work: WorkItem | null;
  onClose: () => void;
}) {
  const titleId = useId();

  return (
    <ModalDialog
      isOpen={work !== null}
      onClose={onClose}
      aria-labelledby={titleId}
      className="max-w-5xl max-h-[92vh] border-default"
      bodyClassName="p-0 flex flex-col items-center w-full"
    >
      {work && (
        <>
          <div className="w-full flex items-center justify-between px-4 py-3 border-b border-default bg-layout-bg/50">
            <div className="flex items-baseline gap-2.5 truncate">
              <h2 id={titleId} className="font-bold text-base md:text-lg truncate">
                {work.title}
              </h2>
              {work.year && (
                <span className="text-xs text-muted font-mono">{work.year}</span>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded text-muted hover:text-foreground hover:bg-surface transition-colors cursor-pointer"
              aria-label="닫기"
            >
              <XMarkIcon className="size-6" />
            </button>
          </div>

          {/* Clicking the backdrop around the enlarged image closes the modal. */}
          <div
            className="relative w-full flex-1 flex items-center justify-center p-2 md:p-4 bg-layout-bg min-h-[50vh] max-h-[80vh]"
            onClick={onClose}
          >
            <div className="relative w-full h-[75vh] max-h-[75vh]">
              <ImageWithFallback
                src={work.image}
                alt={work.title}
                fill
                className="object-contain"
                sizes="90vw"
                priority
              />
            </div>
          </div>
        </>
      )}
    </ModalDialog>
  );
}

export default function WorksGallery({ works }: { works: WorkItem[] }) {
  const [selectedWork, setSelectedWork] = useState<WorkItem | null>(null);
  const closeDetail = () => setSelectedWork(null);

  if (works.length === 0) {
    return <div className="py-20 text-center text-muted">등록된 작업물이 없습니다.</div>;
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 w-full">
        {works.map((work) => (
          <WorkCard key={work.image} work={work} onSelect={() => setSelectedWork(work)} />
        ))}
      </div>
      <WorkDetailModal work={selectedWork} onClose={closeDetail} />
    </>
  );
}
