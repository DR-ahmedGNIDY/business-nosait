"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

/**
 * Brings the inline expense form into view when arriving from the dashboard's
 * "New expense" tile.
 *
 * A `#add-expense` fragment does not survive the App Router — it is dropped on
 * hydration — hence a query param, which does.
 *
 * The scroll is deliberately instant. `behavior: "smooth"` is a no-op in some
 * engines (measured: it left the page at scrollY 0 while `behavior: "auto"`
 * moved it correctly), and a button labelled "New expense" should land on the
 * form rather than animate towards it. Two frames of delay let the freshly
 * navigated route lay out before the offset is measured.
 */
export function FocusOnAdd({ targetId }: { targetId: string }) {
  const params = useSearchParams();
  const wants = params.get("add") === "1";

  useEffect(() => {
    if (!wants) return;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (!el) return;
        el.scrollIntoView({ block: "start" });
        el.querySelector<HTMLInputElement>("input, select, textarea")?.focus({ preventScroll: true });
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [wants, targetId]);

  return null;
}
