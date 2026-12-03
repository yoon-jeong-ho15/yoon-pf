"use client";

import { useId, useState } from "react";
import { ArrowUpRightIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { ModalDialog } from "@/components/ui/modal";
import { DraggableCard } from "@/components/ui/draggable-card";
import ImageWithFallback from "@/components/ui/image-with-fallback";
import { WORKS_BOUNDARY_ID, isWebWork, type WebWorkItem, type WorkItem } from "@/data/works";
import { getDisplayHost } from "@/lib/url";
import { cn } from "@/lib/utils";

/**
 * Column spans (out of 12) for each pair of cards, alternating per row so the grid reads as a
 * bento layout: a wide card next to a narrow one, then the reverse. A card left alone in the
 * last row spans the full width.
 */
const ROW_SPANS = [
  ["md:col-span-8", "md:col-span-4"],
  ["md:col-span-5", "md:col-span-7"],
] as const;

function getSpanClass(index: number, total: number) {
  const isLastAlone = index === total - 1 && total % 2 === 1;
  if (isLastAlone) return "md:col-span-12";
  const row = Math.floor(index / 2);
  return ROW_SPANS[row % ROW_SPANS.length][index % 2];
}


/** Red / yellow / green window controls, matching the about page's macOS cards. */
function TrafficLights() {
  return (
    <div aria-hidden="true" className="flex shrink-0 gap-1.5">
      <span className="size-3 rounded-full border border-black/10 bg-[#ff5f56]" />
      <span className="size-3 rounded-full border border-black/10 bg-[#ffbd2e]" />
      <span className="size-3 rounded-full border border-black/10 bg-[#27c93f]" />
    </div>
  );
}

/**
 * A draggable macOS-style window that fills one bento cell. Dragging starts from the title
 * bar; double-clicking it snaps the window back into its cell.
 */
function WorkWindow({
  title,
  meta,
  className,
  children,
}: {
  title: string;
  meta?: string;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <DraggableCard containerSelector={`#${WORKS_BOUNDARY_ID}`} className={cn("h-full", className)}>
      <div className="group flex h-full flex-col overflow-hidden rounded-lg border border-default bg-surface shadow-md transition-shadow hover:shadow-lg">
        <DraggableCard.Handle className="flex items-center gap-3 border-b border-default bg-layout-bg px-3 py-2">
          <TrafficLights />
          <span className="min-w-0 flex-1 truncate text-center text-sm font-bold text-text-secondary">
            {title}
          </span>
          <span className="w-[54px] shrink-0 text-right text-xs text-text-muted">{meta}</span>
        </DraggableCard.Handle>
        {children}
      </div>
    </DraggableCard>
  );
}

const bodyFocusClassName =
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground";

function WebCard({ work, className }: { work: WebWorkItem; className: string }) {
  const host = getDisplayHost(work.url);

  return (
    <WorkWindow title={host} meta="WEB" className={className}>
      <a
        href={work.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${work.title} 사이트 방문 (새 탭)`}
        className={cn("flex flex-1 flex-col min-h-0", bodyFocusClassName)}
      >
        <div className="relative aspect-video overflow-hidden border-b border-muted bg-white md:aspect-auto md:min-h-0 md:flex-1">
          <ImageWithFallback
            src={work.image}
            alt=""
            fill
            draggable={false}
            className="object-contain transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transform-none"
            sizes="(max-width: 767px) 100vw, 800px"
          />
        </div>
        <div className="flex items-end justify-between gap-4 p-4">
          <div className="flex min-w-0 flex-col gap-1">
            <h3 className="text-lg font-bold">{work.title}</h3>
            <p className="text-sm leading-relaxed text-text-secondary">
              <span aria-hidden="true" className="text-text-muted">&gt; </span>
              {work.description}
            </p>
          </div>
          <span className="flex shrink-0 items-center gap-1 text-sm text-badge-text">
            open
            <ArrowUpRightIcon
              aria-hidden="true"
              className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none"
            />
          </span>
        </div>
      </a>
    </WorkWindow>
  );
}

function ImageCard({
  work,
  className,
  onSelect,
}: {
  work: WorkItem;
  className: string;
  onSelect: () => void;
}) {
  return (
    <WorkWindow title={`${work.title}.png`} meta={work.year} className={className}>
      <button
        type="button"
        onClick={onSelect}
        aria-label={`${work.title} 크게 보기`}
        className={cn("flex flex-1 cursor-zoom-in flex-col min-h-0 text-left", bodyFocusClassName)}
      >
        <div className="aspect-[4/3] w-full p-4 md:aspect-auto md:min-h-0 md:flex-1">
          <div className="relative size-full">
            <ImageWithFallback
              src={work.image}
              alt={work.title}
              fill
              draggable={false}
              className="object-contain transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transform-none"
              sizes="(max-width: 767px) 100vw, 600px"
            />
          </div>
        </div>
        <div className="flex w-full items-center justify-between gap-3 border-t border-muted px-4 py-2.5 text-xs text-text-muted">
          <span>IMAGE</span>
          <span>click to preview</span>
        </div>
      </button>
    </WorkWindow>
  );
}

function WorkDetailModal({ work, onClose }: { work: WorkItem | null; onClose: () => void }) {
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
              {work.year && <span className="text-xs text-muted font-mono">{work.year}</span>}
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

export default function WorksBento({ works }: { works: WorkItem[] }) {
  const [selectedWork, setSelectedWork] = useState<WorkItem | null>(null);

  if (works.length === 0) {
    return <p className="py-20 text-center text-text-muted">등록된 작업물이 없습니다.</p>;
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:auto-rows-[420px] md:grid-cols-12">
        {works.map((work, index) => {
          const className = getSpanClass(index, works.length);
          return isWebWork(work) ? (
            <WebCard key={work.url} work={work} className={className} />
          ) : (
            <ImageCard
              key={work.image}
              work={work}
              className={className}
              onSelect={() => setSelectedWork(work)}
            />
          );
        })}
      </div>
      <WorkDetailModal work={selectedWork} onClose={() => setSelectedWork(null)} />
    </>
  );
}
