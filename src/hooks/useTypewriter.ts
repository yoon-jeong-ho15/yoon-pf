"use client";

import { useEffect, useMemo, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Reveals `text` one Unicode code point per `intervalMs`, so emoji and hieroglyphs never show
 * half a surrogate pair. A newline counts as one step. Changing `text` starts over, and users
 * who prefer reduced motion get the whole text at once.
 */
export function useTypewriter(text: string, intervalMs: number) {
  const codePoints = useMemo(() => Array.from(text), [text]);
  // Keyed by text so a new text resets the count during render rather than one frame later.
  const [progress, setProgress] = useState({ text, count: 0 });
  const count = progress.text === text ? progress.count : 0;
  const isComplete = count >= codePoints.length;

  useEffect(() => {
    if (isComplete) return;
    if (prefersReducedMotion()) {
      setProgress({ text, count: codePoints.length });
      return;
    }
    const interval = setInterval(() => {
      setProgress((prev) => ({
        text,
        count: Math.min((prev.text === text ? prev.count : 0) + 1, codePoints.length),
      }));
    }, intervalMs);
    return () => clearInterval(interval);
  }, [text, codePoints.length, intervalMs, isComplete]);

  return { typed: codePoints.slice(0, count).join(""), isComplete };
}
