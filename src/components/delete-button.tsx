"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { useT } from "@/components/i18n-provider";
import { hapticWarning } from "@/lib/haptics";

/**
 * Destructive action for a detail page.
 *
 * The confirmation used to appear as a line of small text beside the button,
 * which is unreadable next to a 375px header row. On mobile it is now an
 * action sheet with a full-width destructive button; desktop keeps the
 * inline confirm, where it reads fine.
 */
export function DeleteButton({
  action,
  label,
  message,
}: {
  action: () => Promise<{ error?: string } | void>;
  label?: string;
  message?: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [pending, start] = useTransition();
  const t = useT();

  const title = label || t("common.delete");
  const body = message || t("common.deleteConfirmBody");

  function run() {
    start(async () => {
      const res = await action();
      if (res?.error) {
        toast.error(res.error);
        setConfirming(false);
      } else {
        hapticWarning();
      }
      // On success the server action redirects, so there is nothing to reset.
    });
  }

  return (
    <>
      {/* Desktop shows confirm/cancel in place of the trigger. */}
      {confirming ? (
        <span className="hidden items-center gap-2 lg:inline-flex">
          <span className="text-xs text-muted-foreground">{body}</span>
          <Button variant="danger" size="sm" disabled={pending} onClick={run}>
            {pending ? t("common.deleting") : t("common.confirm")}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
            {t("common.cancel")}
          </Button>
        </span>
      ) : null}

      <Button
        variant="outline"
        size="sm"
        onClick={() => setConfirming(true)}
        className={confirming ? "text-danger lg:hidden" : "text-danger"}
      >
        <Trash2 className="h-4 w-4" /> {title}
      </Button>

      <Sheet open={confirming} onClose={() => setConfirming(false)} title={t("common.deleteConfirmTitle")}>
        <p className="px-3 pb-3 text-sm text-muted-foreground">{body}</p>
        <div className="flex flex-col gap-2 px-1 pb-2">
          <Button variant="danger" className="h-12 w-full" disabled={pending} onClick={run}>
            {pending ? t("common.deleting") : title}
          </Button>
          <Button variant="ghost" className="h-12 w-full" onClick={() => setConfirming(false)}>
            {t("common.cancel")}
          </Button>
        </div>
      </Sheet>
    </>
  );
}
