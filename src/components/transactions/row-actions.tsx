"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Eye, Pencil, Trash2, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/components/i18n-provider";
import { cn } from "@/lib/utils";

/**
 * `stacked` renders the actions as full-width labelled rows instead of a
 * cluster of icon buttons — the shape they need inside the mobile
 * <RowActionsSheet>, where there is room for text and 44px targets.
 */
export function TransactionRowActions({
  id,
  deleteAction,
  stacked,
}: {
  id: string;
  deleteAction: () => Promise<{ error?: string; ok?: boolean } | void>;
  stacked?: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const t = useT();

  const size = stacked ? "default" : "sm";
  const item = stacked ? "w-full justify-start gap-3 h-11" : "";
  const link = stacked ? "block w-full" : "";

  return (
    <div className={cn(stacked ? "flex flex-col gap-1" : "flex items-center justify-end gap-1")}>
      <Link href={`/transactions/${id}`} title={t("common.view")} className={link}>
        <Button variant="ghost" size={size} className={item}>
          <Eye className="h-4 w-4" /> {stacked && t("common.view")}
        </Button>
      </Link>
      <Link href={`/transactions/${id}/edit`} title={t("common.edit")} className={link}>
        <Button variant="ghost" size={size} className={item}>
          <Pencil className="h-4 w-4" /> {stacked && t("common.edit")}
        </Button>
      </Link>
      <Link href={`/transactions/${id}/receipt`} title={t("transactions.printReceipt")} target="_blank" className={link}>
        <Button variant="ghost" size={size} className={item}>
          <Printer className="h-4 w-4" /> {stacked && t("transactions.printReceipt")}
        </Button>
      </Link>
      {!confirming ? (
        <Button
          variant="ghost"
          size={size}
          className={cn("text-danger", item)}
          title={t("common.delete")}
          onClick={() => setConfirming(true)}
        >
          <Trash2 className="h-4 w-4" /> {stacked && t("common.delete")}
        </Button>
      ) : (
        <span className={cn(stacked ? "flex flex-col gap-1" : "flex items-center gap-1")}>
          <Button
            variant="danger"
            size={size}
            className={item}
            disabled={pending}
            onClick={() =>
              start(async () => {
                const r = await deleteAction();
                if (r?.error) {
                  toast.error(r.error);
                  setConfirming(false);
                } else {
                  toast.success("Transaction deleted");
                  setConfirming(false);
                  router.refresh();
                }
              })
            }
          >
            {pending ? "…" : t("common.confirm")}
          </Button>
          <Button variant="ghost" size={size} className={item} onClick={() => setConfirming(false)}>
            {t("common.cancel")}
          </Button>
        </span>
      )}
    </div>
  );
}
