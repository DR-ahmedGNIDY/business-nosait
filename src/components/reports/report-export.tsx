"use client";

import { useState } from "react";
import { Printer, FileSpreadsheet, FileText, Share } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetItem } from "@/components/ui/sheet";
import { useT } from "@/components/i18n-provider";

/**
 * Report exports. Same shape as the list pages' ExportMenu: one button opening
 * a sheet on mobile, the inline row on desktop — three small buttons wrapping
 * onto two lines above the report was the last place that pattern survived.
 */
export function ReportExport() {
  const [open, setOpen] = useState(false);
  const t = useT();

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)} className="lg:hidden">
        <Share className="h-4 w-4" /> {t("common.export")}
      </Button>

      <Sheet open={open} onClose={() => setOpen(false)} title={t("common.export")}>
        <SheetItem
          onClick={() => {
            setOpen(false);
            setTimeout(() => window.print(), 250);
          }}
          icon={<Printer className="h-5 w-5" />}
        >
          PDF
        </SheetItem>
        <SheetItem
          href="/api/reports/export?type=top-clients"
          onClick={() => setOpen(false)}
          icon={<FileSpreadsheet className="h-5 w-5" />}
        >
          Clients CSV
        </SheetItem>
        <SheetItem
          href="/api/reports/export?type=outstanding"
          onClick={() => setOpen(false)}
          icon={<FileText className="h-5 w-5" />}
        >
          Outstanding CSV
        </SheetItem>
      </Sheet>

      <div className="hidden flex-wrap gap-2 lg:flex">
        <Button variant="outline" size="sm" onClick={() => window.print()}><Printer className="h-4 w-4" /> PDF</Button>
        <a href="/api/reports/export?type=top-clients"><Button variant="outline" size="sm"><FileSpreadsheet className="h-4 w-4" /> Clients CSV</Button></a>
        <a href="/api/reports/export?type=outstanding"><Button variant="outline" size="sm"><FileText className="h-4 w-4" /> Outstanding CSV</Button></a>
      </div>
    </>
  );
}
