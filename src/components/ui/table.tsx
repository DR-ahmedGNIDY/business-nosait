import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Pass `desktopOnly` on list pages that also render a <MobileList>: the table
 * is then hidden below `lg`, where it would only scroll sideways. Detail pages
 * with no mobile alternative leave it off so their table still shows.
 */
export function Table({
  children,
  className,
  desktopOnly,
}: {
  children: React.ReactNode;
  className?: string;
  desktopOnly?: boolean;
}) {
  return (
    <div
      className={cn(
        "w-full overflow-x-auto rounded-lg border border-border bg-card",
        desktopOnly && "hidden lg:block"
      )}
    >
      <table className={cn("w-full text-sm", className)}>{children}</table>
    </div>
  );
}

export function THead({ children }: { children: React.ReactNode }) {
  return <thead className="border-b border-border bg-surface text-xs uppercase tracking-wide text-muted-foreground">{children}</thead>;
}

export function TR({ children, className }: { children: React.ReactNode; className?: string }) {
  return <tr className={cn("border-b border-border last:border-0 hover:bg-muted/50", className)}>{children}</tr>;
}

export function TH({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <th className={cn("px-4 py-3 text-start font-semibold", className)}>{children}</th>;
}

export function TD({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <td className={cn("px-4 py-3 align-middle", className)}>{children}</td>;
}
