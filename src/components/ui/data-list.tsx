import * as React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Mobile counterpart of <Table>.
 *
 * A table with 6-10 columns cannot be read on a 375px screen — it either
 * scrolls sideways or silently hides its right-hand columns. On mobile the
 * same records are rendered as a grouped list instead: one tappable row per
 * record, the two identifying fields stacked on the leading side and the
 * value/status on the trailing side.
 *
 * Pair it with `<Table desktopOnly>` so exactly one of the two is visible at
 * any width.
 */
export function MobileList({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("divide-y divide-border overflow-hidden rounded-lg border border-border bg-card lg:hidden", className)}>
      {children}
    </div>
  );
}

/**
 * One record in a MobileList.
 *
 * - `title` / `subtitle` — what identifies the record.
 * - `trailing` — the value the row is scanned for (amount, status badge).
 * - `meta` — a secondary trailing line (date, method).
 * - `actions` — replaces the chevron when the row has its own controls.
 */
export function ListRow({
  href,
  leading,
  title,
  subtitle,
  meta,
  trailing,
  actions,
}: {
  href?: string;
  leading?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  meta?: React.ReactNode;
  trailing?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  const body = (
    <>
      {leading && <div className="shrink-0">{leading}</div>}
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{title}</div>
        {subtitle && <div className="mt-0.5 truncate text-xs text-muted-foreground">{subtitle}</div>}
      </div>
      {(trailing || meta) && (
        <div className="flex shrink-0 flex-col items-end gap-1 text-end">
          {trailing}
          {meta && <span className="text-[11px] text-muted-foreground">{meta}</span>}
        </div>
      )}
    </>
  );

  // A row that navigates is a link end-to-end; a row that only holds controls
  // stays a plain container so the controls remain the only tap targets.
  if (href && !actions) {
    return (
      <Link
        href={href}
        className="flex min-h-[64px] items-center gap-3 px-4 py-3 transition-colors active:bg-muted"
      >
        {body}
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:hidden" />
        <ChevronLeft className="hidden h-4 w-4 shrink-0 text-muted-foreground rtl:block" />
      </Link>
    );
  }

  // The vertical padding lives on the children, not the row: with it on the
  // row the link only wrapped its own text and gave a 41px tap target inside a
  // 65px row. `self-stretch` + `py-3` makes the link the full row height.
  return (
    <div className="flex min-h-[64px] items-center gap-3 px-4">
      {href ? (
        <Link
          href={href}
          className="flex min-w-0 flex-1 items-center gap-3 self-stretch py-3 transition-colors active:opacity-60"
        >
          {body}
        </Link>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-3 self-stretch py-3">{body}</div>
      )}
      {actions && <div className="shrink-0">{actions}</div>}
    </div>
  );
}
