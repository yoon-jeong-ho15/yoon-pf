"use client";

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
        className="size-3 cursor-pointer rounded-full border border-black/10 bg-[#ff5f56] hover:brightness-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      />
      <span aria-hidden="true" className="size-3 rounded-full border border-black/10 bg-[#ffbd2e]" />
      <span aria-hidden="true" className="size-3 rounded-full border border-black/10 bg-[#27c93f]" />
    </div>
  );
}
