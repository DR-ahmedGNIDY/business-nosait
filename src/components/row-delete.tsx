"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/components/i18n-provider";
import { cn } from "@/lib/utils";

/** `stacked` gives the button a label and full width for the mobile action sheet. */
export function RowDelete({ action, stacked }: { action: () => Promise<void>; stacked?: boolean }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const t = useT();
  return (
    <Button
      variant="ghost"
      size={stacked ? "default" : "sm"}
      className={cn("text-danger", stacked && "h-11 w-full justify-start gap-3")}
      disabled={pending}
      onClick={() => start(async () => { await action(); toast.success("Deleted"); router.refresh(); })}
    >
      <Trash2 className="h-4 w-4" /> {stacked && t("common.delete")}
    </Button>
  );
}
