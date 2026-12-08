"use client";

import { ChevronLeftIcon } from "@heroicons/react/24/outline";
import { useRouter } from "next/navigation";
import { TrafficLights } from "@/components/ui/traffic-lights";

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
    <TrafficLights
      onClose={goBack}
      closeLabel="뒤로 가기"
      closeIcon={ChevronLeftIcon}
      hintClose
    />
  );
}
