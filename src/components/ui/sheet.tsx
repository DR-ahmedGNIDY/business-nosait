"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Bottom sheet — the mobile counterpart of a dropdown menu. Slides up from the
 * bottom edge, keeps its content clear of the home indicator, and closes on
 * backdrop tap, Escape, or a downward drag on the grabber.
 */
export function Sheet({
  open,
  onClose,
  title,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const [dragY, setDragY] = React.useState(0);
  const startY = React.useRef<number | null>(null);

  // Escape closes, and the body is locked so the page behind cannot scroll.
  //
  // The panel is `lg:hidden`, but CSS alone does not stop the effects: a
  // caller that also has a desktop confirm (DeleteButton, RowDelete) opens
  // this at every width, and locking the body for an invisible sheet would
  // freeze the desktop page. So the lock is gated on the same breakpoint.
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);

    const visible = !window.matchMedia("(min-width: 1024px)").matches;
    const prevOverflow = document.body.style.overflow;
    if (visible) document.body.style.overflow = "hidden";

    return () => {
      if (visible) document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  // Reset the drag offset whenever the sheet is reopened.
  React.useEffect(() => {
    if (open) setDragY(0);
  }, [open]);

  if (!open) return null;

  function onTouchStart(e: React.TouchEvent) {
    startY.current = e.touches[0].clientY;
  }
  function onTouchMove(e: React.TouchEvent) {
    if (startY.current === null) return;
    // Only track downward drags; upward ones would detach the sheet from the edge.
    setDragY(Math.max(0, e.touches[0].clientY - startY.current));
  }
  function onTouchEnd() {
    // Past ~90px of travel the gesture reads as "dismiss" rather than "peek".
    if (dragY > 90) onClose();
    else setDragY(0);
    startY.current = null;
  }

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 animate-overlay-in bg-black/40" onClick={onClose} />
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 max-h-[85vh] animate-sheet-in overflow-y-auto rounded-t-2xl border-t border-border bg-card pb-safe-bottom shadow-pop",
          className
        )}
        style={dragY ? { transform: `translateY(${dragY}px)`, transition: "none" } : undefined}
      >
        <div
          className="no-select sticky top-0 z-10 bg-card pt-2"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          <div className="mx-auto h-1 w-9 rounded-full bg-border" />
          {title && <p className="px-5 pb-2 pt-3 text-sm font-semibold text-muted-foreground">{title}</p>}
        </div>
        <div className="px-2 pb-3">{children}</div>
      </div>
    </div>
  );
}

/** A single tappable row inside a Sheet. Renders as <a> when `href` is given. */
export function SheetItem({
  href,
  onClick,
  icon,
  children,
  active,
  destructive,
}: {
  href?: string;
  onClick?: () => void;
  icon?: React.ReactNode;
  children: React.ReactNode;
  active?: boolean;
  destructive?: boolean;
}) {
  const cls = cn(
    "flex min-h-touch w-full items-center gap-3 rounded-xl px-3 py-3 text-base font-medium transition-colors active:bg-muted",
    destructive ? "text-danger" : active ? "bg-primary/10 text-primary" : "text-foreground"
  );
  const inner = (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center">{icon}</span>
      <span className="truncate">{children}</span>
    </>
  );
  if (href) {
    return (
      <a href={href} onClick={onClick} className={cls}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}
