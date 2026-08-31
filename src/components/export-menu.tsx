"use client";

import { useState } from "react";
import { Download, FileSpreadsheet, Printer, Share } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetItem } from "@/components/ui/sheet";
import { useT } from "@/components/i18n-provider";

/** Export the current (filtered) list to CSV / Excel-compatible CSV, or print to PDF. */
export function ExportMenu({ entity, params = {} }: { entity: string; params?: Record<string, string> }) {
  const [open, setOpen] = useState(false);
  const t = useT();

  function href(format: string) {
    const sp = new URLSearchParams(params as Record<string, string>);
    sp.set("format", format);
    return `/api/export/${entity}?${sp.toString()}`;
  }

  return (
    <>
      {/*
        Mobile: three small buttons took a full row above every list and each
        was a 32px target. One button opens a sheet instead — the row goes back
        to the page's own primary action.
      */}
      <Button variant="outline" onClick={() => setOpen(true)} className="lg:hidden">
        <Share className="h-4 w-4" /> {t("common.export")}
      </Button>

      <Sheet open={open} onClose={() => setOpen(false)} title={t("common.export")}>
        <SheetItem href={href("csv")} onClick={() => setOpen(false)} icon={<Download className="h-5 w-5" />}>
          CSV
        </SheetItem>
        <SheetItem href={href("excel")} onClick={() => setOpen(false)} icon={<FileSpreadsheet className="h-5 w-5" />}>
          Excel
        </SheetItem>
        <SheetItem
          onClick={() => {
            setOpen(false);
            // Let the sheet unmount before the print dialog freezes the page.
            setTimeout(() => window.print(), 250);
          }}
          icon={<Printer className="h-5 w-5" />}
        >
          PDF
        </SheetItem>
      </Sheet>

      {/* Desktop keeps the three actions inline. */}
      <div className="hidden items-center gap-2 lg:flex">
        <a href={href("csv")} download>
          <Button variant="outline" size="sm"><Download className="h-4 w-4" /> CSV</Button>
        </a>
        <a href={href("excel")} download>
          <Button variant="outline" size="sm"><FileSpreadsheet className="h-4 w-4" /> Excel</Button>
        </a>
        <Button variant="outline" size="sm" onClick={() => window.print()}><Printer className="h-4 w-4" /> PDF</Button>
      </div>
    </>
  );
}
