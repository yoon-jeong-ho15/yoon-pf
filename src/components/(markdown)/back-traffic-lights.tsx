"use client";

import { ChevronLeftIcon } from "@heroicons/react/24/outline";
import { useRouter } from "next/navigation";

/**
 * Traffic lights whose red button goes back to the previous page, or to the blog list when the
 * post was opened directly, e.g. from a shared link.
 */
export default function BackTrafficLights() {
  const router = useRouter();

  const goBack = () => {
    const cameFromThisSite = document.referrer.startsWith(window.location.origin);
    if (cameFromThisSite) router.back();
    else router.push("/blogs");
  };

  return (
    <div className="flex shrink-0 gap-1.5">
      <button
        type="button"
        onClick={goBack}
        aria-label="뒤로 가기"
        title="뒤로 가기"
        className="group/back animate-hint-ring flex size-3 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-[#ff5f56] transition-transform hover:scale-125 focus-visible:scale-125 active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      >
        <ChevronLeftIcon
          aria-hidden="true"
          strokeWidth={4}
          className="size-2 text-black/60 opacity-0 transition-opacity group-hover/back:opacity-100 group-focus-visible/back:opacity-100"
        />
      </button>
      <span aria-hidden="true" className="size-3 rounded-full border border-black/10 bg-[#ffbd2e]" />
      <span aria-hidden="true" className="size-3 rounded-full border border-black/10 bg-[#27c93f]" />
    </div>
  );
}
