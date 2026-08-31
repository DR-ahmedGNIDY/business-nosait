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
 * The scroll has to wait for the route enter animation: while `.page-enter` is
 * still running its translateX, scrollIntoView computes against a transformed
 * ancestor and lands on the wrong offset (in practice, it did not scroll at
 * all). Awaiting that one element's animations is precise, and only its own —
 * `document.getAnimations()` would include infinite ones like the skeleton
 * pulse and never settle.
 */
export function FocusOnAdd({ targetId }: { targetId: string }) {
  const params = useSearchParams();
  const wants = params.get("add") === "1";

  useEffect(() => {
    if (!wants) return;
    let cancelled = false;

    async function run() {
      const el = document.getElementById(targetId);
      if (!el) return;

      const host = el.closest<HTMLElement>(".page-enter");
      const running = host?.getAnimations?.() ?? [];
      // Never block on the animation for longer than it should ever take.
      await Promise.race([
        Promise.allSettled(running.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 500)),
      ]);
      if (cancelled) return;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      el.querySelector<HTMLInputElement>("input, select, textarea")?.focus({ preventScroll: true });
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [wants, targetId]);

  return null;
}
