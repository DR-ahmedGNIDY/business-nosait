"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

/**
 * Brings the inline expense form into view when arriving from the dashboard's
 * "New expense" tile.
 *
 * A `#add-expense` fragment does not survive the App Router — it is dropped on
 * hydration, so the tile just landed at the top of the page — hence a query
 * param, which does. Focusing the first field also raises the keyboard, so the
 * tile behaves like the "new" pages the other quick actions open.
 */
export function FocusOnAdd({ targetId }: { targetId: string }) {
  const params = useSearchParams();
  const wants = params.get("add") === "1";

  useEffect(() => {
    if (!wants) return;
    const el = document.getElementById(targetId);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    el.querySelector<HTMLInputElement>("input, select, textarea")?.focus({ preventScroll: true });
  }, [wants, targetId]);

  return null;
}
