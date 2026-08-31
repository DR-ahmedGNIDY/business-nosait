"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { PRIMARY_NAV } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { useT } from "@/components/i18n-provider";
import { MoreSheet } from "./more-sheet";

/**
 * Native-style bottom tab bar. Mobile only — the sidebar takes over at `lg`.
 * Sits above the home indicator via `pb-safe-bottom`; the app layout reserves
 * matching space with `pb-tabbar` so content is never hidden behind it.
 */
export function BottomTabBar() {
  const pathname = usePathname();
  const t = useT();
  const [moreOpen, setMoreOpen] = useState(false);

  // "More" counts as active whenever the current route isn't a primary tab.
  const onPrimary = PRIMARY_NAV.some(
    (item) => pathname === item.href || pathname.startsWith(item.href + "/")
  );

  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 pb-safe-bottom backdrop-blur lg:hidden print:hidden">
        <div className="flex h-[var(--tabbar-h)] items-stretch">
          {PRIMARY_NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "no-select flex flex-1 flex-col items-center justify-center gap-1 transition-transform active:scale-90",
                  active ? "text-primary" : "text-muted-foreground"
                )}
              >
                <Icon className={cn("h-[22px] w-[22px] transition-colors", active && "stroke-[2.4]")} />
                <span className="max-w-full truncate px-1 text-[10px] font-medium leading-none">
                  {t(`nav.${item.key}`)}
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-label={t("nav.more")}
            aria-expanded={moreOpen}
            className={cn(
              "no-select flex flex-1 flex-col items-center justify-center gap-1 transition-transform active:scale-90",
              !onPrimary ? "text-primary" : "text-muted-foreground"
            )}
          >
            <MoreHorizontal className="h-[22px] w-[22px]" />
            <span className="text-[10px] font-medium leading-none">{t("nav.more")}</span>
          </button>
        </div>
      </nav>

      <MoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} />
    </>
  );
}
