"use client";

import { useEffect, useState, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const TYPING_INTERVAL_MS = 70;
export const PROMPT = "yoon@pf:~$";

/**
 * Types `text` out one character at a time, like the landing page intro, then calls
 * `onDone`. Users who prefer reduced motion see the full text at once.
 */
export function TypedCommand({ text, onDone }: { text: string; onDone: () => void }) {
  const [charCount, setCharCount] = useState(0);
  const isComplete = charCount >= text.length;

  useEffect(() => {
    if (prefersReducedMotion()) {
      setCharCount(text.length);
      return;
    }
    const interval = setInterval(() => {
      setCharCount((count) => Math.min(count + 1, text.length));
    }, TYPING_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [text]);

  useEffect(() => {
    if (isComplete) onDone();
  }, [isComplete, onDone]);

  return <span>{text.slice(0, charCount)}</span>;
}

export function Cursor() {
  return <span aria-hidden="true" className="ml-1 inline-block h-[1.1em] w-2 bg-foreground animate-blink" />;
}

/**
 * `yoon@pf:~$ <command>` typed out, followed by a result line once typing finishes.
 * Changing `command` replays the animation.
 */
export function TerminalPrompt({ command, result }: { command: string; result: ReactNode }) {
  // Keyed by the command so a new command resets the "typed" state along with the animation.
  const [typedCommand, setTypedCommand] = useState<string | null>(null);
  const isTyped = typedCommand === command;

  return (
    <div className="flex min-h-[4.5rem] flex-col gap-1 text-lg md:text-2xl" aria-hidden="true">
      <p className="flex flex-wrap items-center gap-x-3">
        <span className="text-text-muted">{PROMPT}</span>
        <span className="flex items-center break-all">
          <TypedCommand key={command} text={command} onDone={() => setTypedCommand(command)} />
          {!isTyped && <Cursor />}
        </span>
      </p>
      {isTyped && (
        <p className="flex items-center text-sm text-text-secondary md:text-base">
          {result}
          <Cursor />
        </p>
      )}
    </div>
  );
}

/**
 * Page header in the terminal style: a typed `command` with its `result`, and optional
 * controls below such as `--flag` filters. `title` becomes a visually hidden h1.
 */
export function TerminalHeader({
  title,
  command,
  result,
  children,
}: {
  title?: string;
  command: string;
  result: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 border-b border-default pb-5">
      {title && <h1 className="sr-only">{title}</h1>}
      <TerminalPrompt command={command} result={result} />
      {children}
    </header>
  );
}
