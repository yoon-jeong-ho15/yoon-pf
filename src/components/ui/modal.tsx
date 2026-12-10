"use client";

import React, { useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface ModalDialogProps extends React.AriaAttributes {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  /** Plays the default fade/zoom entrance. Turn off when the caller animates the panel itself. */
  animate?: boolean;
  /** Inline style for the dialog panel, e.g. a `viewTransitionName`. */
  panelStyle?: React.CSSProperties;
}

// Native modal dialogs make the background inert, contain keyboard focus,
// and restore focus to the opener when closed. The dialog opens in a layout effect so callers can
// open it inside a synchronous update, such as a View Transition callback.
export function ModalDialog({
  isOpen,
  onClose,
  children,
  className = "max-w-lg max-h-[90vh] border-muted",
  bodyClassName = "p-6",
  animate = true,
  panelStyle,
  ...ariaProps
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;

    const originalOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";

    return () => {
      dialog.close();
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-modal="true"
      {...ariaProps}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-transparent p-4 text-foreground open:flex items-center justify-center backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div
        style={panelStyle}
        className={cn(
          "relative bg-surface rounded-lg shadow-xl border w-full flex flex-col overflow-hidden",
          animate && "animate-in fade-in zoom-in-95 duration-200",
          className,
        )}
      >
        <div className={cn("overflow-y-auto scrollbar-minimal flex-1 min-h-0", bodyClassName)}>
          {children}
        </div>
      </div>
    </dialog>
  );
}
