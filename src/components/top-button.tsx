"use client";

import { ChevronUpIcon } from "@heroicons/react/24/outline";
import { Button } from "./ui/button";

export default function TopButton() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="fixed bottom-8 right-8 z-50">
      <Button
        variant="default"
        size="icon"
        onClick={scrollToTop}
        className="w-8 h-8 md:w-12 md:h-12 shadow-lg hover:scale-110"
        aria-label="맨 위로 올라가기"
      >
        <ChevronUpIcon aria-hidden="true" strokeWidth={2} className="w-5 h-5" />
      </Button>
    </div>
  );
}
