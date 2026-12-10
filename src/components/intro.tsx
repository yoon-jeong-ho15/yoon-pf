"use client";

import { robotoMono } from "@/app/fonts";
import { Cursor } from "@/components/ui/terminal";
import { useTypewriter } from "@/hooks/useTypewriter";
import { cn } from "@/lib/utils";

const TEXT = ["𓆝 𓆟 𓆞 𓆝 𓆟", "안녕하세요?", "저는 윤정호입니다.", "𓀇 𓀡 𓀄 𓀩 𓀦 𓀔 𓀋"].join("\n");
const TYPING_INTERVAL_MS = 90;

export default function IntroMotion() {
  const { typed } = useTypewriter(TEXT, TYPING_INTERVAL_MS);
  const lines = typed.split("\n");

  return (
    <div className={cn("w-full h-full flex items-center", robotoMono.className)}>
      <div className="text-2xl md:text-4xl space-y-2">
        {lines.map((line, index) => (
          <div key={index} className="flex items-center">
            {line}
            {index === lines.length - 1 && <Cursor className="ml-2 h-8 w-1 md:h-10" />}
          </div>
        ))}
      </div>
    </div>
  );
}
