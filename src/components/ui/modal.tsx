"use client";

import React, { createContext, useContext, useState, useLayoutEffect, useRef, useId, useCallback } from "react";
import { cn } from "@/lib/utils";

interface ModalContextType {
  titleId: string;
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

const ModalContext = createContext<ModalContextType | null>(null);

export function useModal() {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error("useModal must be used within a Modal parent");
  }
  return context;
}

export function Modal({ children, defaultOpen = false }: { children: React.ReactNode; defaultOpen?: boolean }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const titleId = useId();
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  return (
    <ModalContext.Provider value={{ isOpen, open, close, titleId }}>
      {children}
    </ModalContext.Provider>
  );
}

type ClickableChildProps = {
  onClick?: React.MouseEventHandler;
  className?: string;
};

interface ModalActionProps {
  children: React.ReactNode;
  asChild?: boolean;
  className?: string;
}

/**
 * Runs `action` on click. With `asChild`, merges the handler and className into the single
 * child element instead of wrapping it in a button; the child's own onClick runs first and
 * can cancel the action with `preventDefault()`.
 */
function ModalAction({
  children,
  asChild,
  className,
  action,
}: ModalActionProps & { action: () => void }) {
  if (asChild && React.isValidElement<ClickableChildProps>(children)) {
    const childProps = children.props;
    return React.cloneElement(children, {
      onClick: (e: React.MouseEvent) => {
        childProps.onClick?.(e);
        if (!e.defaultPrevented) action();
      },
      className: cn(childProps.className, className),
    });
  }

  return (
    <button type="button" onClick={action} className={className}>
      {children}
    </button>
  );
}

export function ModalTrigger(props: ModalActionProps) {
  const { open } = useModal();
  return <ModalAction {...props} action={open} />;
}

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

export function ModalContent({ children, className }: { children: React.ReactNode; className?: string }) {
  const { isOpen, close, titleId } = useModal();
  return (
    <ModalDialog isOpen={isOpen} onClose={close} aria-labelledby={titleId} className={className}>
      {isOpen && children}
    </ModalDialog>
  );
}

export function ModalHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex flex-col gap-1.5 mb-4", className)}>{children}</div>;
}

export function ModalTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  const { titleId } = useModal();
  return <h2 id={titleId} className={cn("text-lg font-semibold tracking-tight text-foreground", className)}>{children}</h2>;
}

export function ModalDescription({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("text-sm text-text-muted mt-2", className)}>{children}</div>;
}

export function ModalClose(props: ModalActionProps) {
  const { close } = useModal();
  return <ModalAction {...props} action={close} />;
}
