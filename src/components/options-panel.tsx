"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  Cog6ToothIcon,
  ComputerDesktopIcon,
  MoonIcon,
  SunIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { useClickOutside } from "@/hooks/useClickOutside";
import { cn } from "@/lib/utils";

const THEME_OPTIONS = [
  { value: "light", label: "Light Theme", Icon: SunIcon },
  { value: "dark", label: "Dark Theme", Icon: MoonIcon },
  { value: "system", label: "System Theme", Icon: ComputerDesktopIcon },
] as const;

function ThemeSelector() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex bg-layout-bg rounded-lg p-1 border border-muted gap-1">
      {THEME_OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          onClick={() => setTheme(value)}
          className={cn(
            "flex-1 flex justify-center py-1.5 rounded-md text-sm",
            theme === value
              ? "bg-surface shadow-sm border border-default"
              : "text-text-muted hover:text-foreground",
          )}
          aria-label={label}
        >
          <Icon className="w-5 h-5" />
        </button>
      ))}
    </div>
  );
}

export function OptionsPanel() {
  const [isOpen, setIsOpen] = useState(false);
  // The active theme is only known on the client, so render after mount to avoid a mismatch.
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setIsOpen(false), []);

  useEffect(() => setMounted(true), []);
  useClickOutside(panelRef, close, isOpen);

  if (!mounted) return null;

  return (
    <div className="relative flex items-center" ref={panelRef}>
      <button
        onClick={() => setIsOpen((open) => !open)}
        className="p-2 rounded-md hover:bg-hover-bg transition-colors"
        aria-label="Options"
      >
        <Cog6ToothIcon
          className={cn("w-6 h-6 transition-transform duration-300", isOpen && "rotate-90")}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 z-50 p-4 rounded-xl shadow-lg border border-default bg-surface w-64 animate-slide-down">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-lg">Options</h3>
            <button onClick={close} className="p-1 hover:bg-hover-bg rounded-md">
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-sm text-text-secondary mb-2">Theme</p>
              <ThemeSelector />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
