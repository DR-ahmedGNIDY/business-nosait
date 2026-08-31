"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { useT } from "@/components/i18n-provider";
import { hapticWarning } from "@/lib/haptics";

/**
 * Delete control for a list row.
 *
 * Deletion used to fire on the first tap. That is survivable behind a mouse in
 * a dense table, but on a phone the same control sits under a thumb, so it now
 * asks first — as a confirmation sheet on mobile, and as an inline
 * confirm/cancel pair on desktop where a sheet would be disproportionate.

 */
export function RowDelete({ action }: { action: () => Promise<void> }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const t = useT();

  function run() {
    start(async () => {
      await action();
      hapticWarning();
      toast.success(t("common.delete"));
      setConfirming(false);
      router.refresh();
    });
  }

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="text-danger"
        aria-label={t("common.delete")}
        disabled={pending}
        onClick={() => setConfirming(true)}
      >
        <Trash2 className="h-4 w-4" />
      </Button>

      {/* Mobile: an action sheet with a full-width destructive button. */}
      <Sheet open={confirming} onClose={() => setConfirming(false)} title={t("common.deleteConfirmTitle")}>
        <p className="px-3 pb-3 text-sm text-muted-foreground">{t("common.deleteConfirmBody")}</p>
        <div className="flex flex-col gap-2 px-1 pb-2">
          <Button variant="danger" className="h-12 w-full" disabled={pending} onClick={run}>
            {pending ? t("common.deleting") : t("common.delete")}
          </Button>
          <Button variant="ghost" className="h-12 w-full" onClick={() => setConfirming(false)}>
            {t("common.cancel")}
          </Button>
        </div>
      </Sheet>

      {/* Desktop: inline confirm, no sheet. */}
      {confirming && (
        <span className="hidden items-center gap-1 lg:inline-flex">
          <Button variant="danger" size="sm" disabled={pending} onClick={run}>
            {pending ? t("common.deleting") : t("common.confirm")}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
            {t("common.cancel")}
          </Button>
        </span>
      )}
    </>
  );
}
