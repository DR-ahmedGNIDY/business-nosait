"use client";

import { useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { useT } from "@/components/i18n-provider";

/**
 * Collapses a row's action cluster behind a single overflow button on mobile.
 *
 * Rendering three or four icon buttons inline inside a 375px list row leaves
 * almost nothing for the record's own title, so the actions move into a bottom
 * sheet where each one gets a full-width, comfortably sized target. Pass the
 * same action component you use in the desktop table, with `stacked` set.
 */
export function RowActionsSheet({ title, children }: { title?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const t = useT();

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t("common.actions")}
        className="flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground transition-transform active:scale-90"
      >
        <MoreHorizontal className="h-5 w-5" />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={title || t("common.actions")}>
        <div onClick={() => setOpen(false)}>{children}</div>
      </Sheet>
    </>
  );
}
