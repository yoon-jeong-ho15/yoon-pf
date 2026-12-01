"use client";

import { useId, useRef } from "react";
import { Bars3Icon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { useNav } from "@/hooks/useNav";
import { useMobileMenu } from "@/hooks/useMobileMenu";
import { cn } from "@/lib/utils";

export function MobileMenu() {
  const { navTabs, selectedNavTab } = useNav();
  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const { isOpen, isOverlayRendered, toggle, close, handleOverlayAnimationEnd } =
    useMobileMenu(triggerRef, overlayRef);

  return (
    <>
      <div>
        <button
          ref={triggerRef}
          type="button"
          onClick={toggle}
          className="p-2"
          aria-label={isOpen ? "메뉴 닫기" : "메뉴 열기"}
          aria-expanded={isOpen}
          aria-controls={menuId}
        >
          <Bars3Icon className="size-6" />
        </button>
      </div>

      {isOverlayRendered && (
        <div
          ref={overlayRef}
          id={menuId}
          inert={!isOpen}
          className={cn(
            "md:hidden fixed inset-0 top-13 z-50 bg-black/30 overflow-hidden",
            isOpen ? "animate-fade-in" : "animate-fade-out",
          )}
          onClick={close}
          onAnimationEnd={handleOverlayAnimationEnd}
        >
          <div
            className={cn(
              "relative w-full bg-surface shadow-xl p-5",
              isOpen ? "animate-slide-down" : "animate-slide-up",
            )}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col space-y-5">
              {navTabs.map((tab) => (
                <Link
                  key={tab.title}
                  href={tab.href}
                  onClick={close}
                  className={cn(
                    "text-2xl text-center py-3 rounded-lg transition-colors",
                    selectedNavTab?.title === tab.title
                      ? "bg-foreground text-background"
                      : "text-foreground hover:bg-hover-bg",
                  )}
                >
                  {tab.title}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
