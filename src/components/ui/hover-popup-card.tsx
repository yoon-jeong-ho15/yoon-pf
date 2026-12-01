"use client";

import { useState, useRef, ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

// Popup placement budget, sized for the link preview card (w-64 ≈ 256px wide).
const POPUP_GAP_PX = 8;
const POPUP_MAX_HEIGHT_PX = 200;
const POPUP_HALF_WIDTH_PX = 130;

/** Places the popup centered below the anchor, kept inside the viewport. */
function getPopupPosition(anchor: DOMRect) {
  const centerX = anchor.left + anchor.width / 2;
  return {
    top: Math.min(anchor.bottom + POPUP_GAP_PX, window.innerHeight - POPUP_MAX_HEIGHT_PX),
    left: Math.min(
      Math.max(centerX, POPUP_HALF_WIDTH_PX),
      window.innerWidth - POPUP_HALF_WIDTH_PX,
    ),
  };
}

interface HoverPopupCardProps {
  children: ReactNode;
  content: ReactNode;
  className?: string;
  as?: React.ElementType;
}

export function HoverPopupCard({ children, content, className = "", as: Component = "span" }: HoverPopupCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const wrapperRef = useRef<HTMLElement>(null);

  const handleMouseEnter = () => {
    if (wrapperRef.current) {
      setRect(wrapperRef.current.getBoundingClientRect());
    }
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  if (!content) {
    return <>{children}</>;
  }

  return (
    <>
      <Component
        ref={wrapperRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={cn("relative inline-block", className)}
      >
        {children}
      </Component>
      {isHovered && rect && createPortal(
        <div
          className="fixed z-50 pointer-events-none"
          style={{ ...getPopupPosition(rect), transform: "translateX(-50%)" }}
        >
          {content}
        </div>,
        document.body
      )}
    </>
  );
}
