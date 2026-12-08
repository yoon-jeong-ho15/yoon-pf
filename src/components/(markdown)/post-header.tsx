"use client";

import { TerminalPrompt } from "@/components/ui/terminal";

export default function PostHeader({ path, date }: { path: string; date: string }) {
  return (
    <header className="flex flex-col gap-4 border-b border-default pb-5">
      <TerminalPrompt command={`cat ${path}`} result={date} />
    </header>
  );
}
