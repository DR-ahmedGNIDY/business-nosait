import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Sticky submit bar for full-page forms.
 *
 * On a phone the save button otherwise sits at the bottom of a long form, so
 * filling in one field means scrolling back down to commit. Sticking it just
 * above the bottom tab bar keeps it reachable throughout, which is how a
 * native form behaves. At `lg` it collapses back to an ordinary inline row.
 *
 * It is `sticky`, not `fixed`, so it participates in layout and needs no
 * compensating padding on the form.
 */
export function FormActions({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "sticky bottom-tabbar z-10 -mx-6 mt-2 border-t border-border bg-card/95 px-6 py-3 backdrop-blur",
        "[&>button]:h-12 [&>button]:w-full",
        "lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none lg:[&>button]:h-10 lg:[&>button]:w-auto",
        className
      )}
    >
      {children}
    </div>
  );
}
