"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { robotoMono } from "@/app/fonts";
import { Cursor, TYPING_INTERVAL_MS } from "@/components/ui/terminal";
import { useTypewriter } from "@/hooks/useTypewriter";
import { prefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const FISH = ["𓆝", "𓆟", "𓆞", "𓆝", "𓆟"];
const PEOPLE = ["𓀇", "𓀡", "𓀄", "𓀩", "𓀦", "𓀔", "𓀋"];
/** Poses a person can switch to once the intro has finished typing. */
const POSES = [...new Set([...PEOPLE, "𓀀", "𓀃", "𓀅", "𓀉", "𓀊", "𓀏", "𓀐", "𓀠", "𓀢", "𓀤"])];
const POSE_SWAP_MS = 2000;

const TEXT = [FISH.join(" "), "안녕하세요?", "저는 윤정호입니다.", PEOPLE.join(" ")].join("\n");
const FISH_LINE = 0;
const PEOPLE_LINE = 3;

export default function IntroMotion() {
  const { typed, isComplete } = useTypewriter(TEXT, TYPING_INTERVAL_MS);
  const lines = typed.split("\n");

  return (
    <div className={cn("w-full h-full flex items-center", robotoMono.className)}>
      <div className="text-2xl md:text-4xl space-y-2">
        {lines.map((line, index) => (
          <div key={index} className="flex items-center">
            {isComplete && index === FISH_LINE ? (
              <SwimmingFish />
            ) : isComplete && index === PEOPLE_LINE ? (
              <ShiftingPeople />
            ) : (
              line
            )}
            {index === lines.length - 1 && <Cursor className="ml-2 h-[1.1em] w-[0.5em]" />}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Glyphs joined by plain spaces, so the line reads the same as the typed text. */
function GlyphLine({ glyphs, render }: { glyphs: string[]; render: (glyph: string, index: number) => React.ReactNode }) {
  return glyphs.flatMap((glyph, index) => [index > 0 ? " " : null, render(glyph, index)]);
}

/** Each fish swims back and forth a little, out of step with its neighbours. */
function SwimmingFish() {
  return (
    <span className="animate-swim-school inline-block">
      <GlyphLine
        glyphs={FISH}
        render={(glyph, index) => (
          <span
            key={index}
            className="animate-swim inline-block"
            style={{ "--delay": `${index * -0.7}s` } as CSSProperties}
          >
            {glyph}
          </span>
        )}
      />
    </span>
  );
}

/** Every couple of seconds one person strikes a new pose. Skipped for reduced motion. */
function ShiftingPeople() {
  const [people, setPeople] = useState(PEOPLE);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const interval = setInterval(() => {
      setPeople((prev) => {
        const target = Math.floor(Math.random() * prev.length);
        const choices = POSES.filter((pose) => pose !== prev[target]);
        const next = [...prev];
        next[target] = choices[Math.floor(Math.random() * choices.length)];
        return next;
      });
    }, POSE_SWAP_MS);
    return () => clearInterval(interval);
  }, []);

  // Wrapped in one span: as direct children of the flex line, the spaces between glyphs
  // would be dropped as whitespace-only flex items.
  return (
    <span>
      <GlyphLine
        glyphs={people}
        render={(glyph, index) => (
          // Keyed by glyph so a new pose remounts and fades in.
          <span key={`${index}-${glyph}`} className="animate-pose inline-block">
            {glyph}
          </span>
        )}
      />
    </span>
  );
}
