"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { signOut, useSession } from "next-auth/react";
import { Search, Moon, Sun, Languages, LogOut, User as UserIcon } from "lucide-react";
import { useI18n } from "@/components/i18n-provider";
import { Avatar } from "@/components/ui/misc";
import { NotificationsBell } from "./notifications-bell";
import { GlobalSearch } from "./global-search";
import { HeaderTitle, useTitleCollapsed } from "./collapsing-title";

/**
 * App bar.
 *
 * On mobile it is deliberately sparse — brand, search and notifications only.
 * Language, theme and the account menu live in the bottom "More" sheet, which
 * is where a native app puts them. The full control cluster returns at `lg`,
 * where the sidebar is also visible.
 */
export function Header() {
  const { locale, toggle, t } = useI18n();
  const { theme, setTheme } = useTheme();
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const collapsed = useTitleCollapsed();

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-card/80 pt-safe-top backdrop-blur print:hidden">
      <div className="flex h-14 items-center gap-3 px-4 lg:h-16 lg:px-6">
        {/* Mobile: the brand gives way to the page title once the large title
            scrolls under the app bar, the way an iOS navigation bar does. */}
        <div className="flex min-w-0 flex-1 items-center gap-2 lg:hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white">
            N
          </div>
          {collapsed ? <HeaderTitle /> : <p className="truncate text-sm font-bold">{t("brand.name")}</p>}
        </div>

        {/* Desktop: a wide search field. Mobile: a single icon button. */}
        <button
          onClick={() => setSearchOpen(true)}
          aria-label={t("common.search")}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-transform active:scale-90 lg:ms-0 lg:h-9 lg:w-full lg:max-w-md lg:justify-start lg:gap-2 lg:rounded-md lg:border lg:border-border lg:bg-surface lg:px-3 lg:text-sm lg:text-muted-foreground lg:transition-colors lg:hover:border-primary/40"
        >
          <Search className="h-5 w-5 lg:h-4 lg:w-4" />
          <span className="hidden lg:inline">{t("header.searchPlaceholder")}</span>
        </button>

        <div className="flex items-center gap-1 lg:ms-auto">
          <button
            onClick={toggle}
            className="hidden h-9 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium hover:bg-muted lg:flex"
            title={t("common.toggleLanguage")}
          >
            <Languages className="h-[18px] w-[18px]" />
            {locale === "en" ? "العربية" : "EN"}
          </button>
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="hidden h-9 w-9 items-center justify-center rounded-md hover:bg-muted lg:flex"
            title={t("common.toggleTheme")}
          >
            <Sun className="h-[18px] w-[18px] dark:hidden" />
            <Moon className="hidden h-[18px] w-[18px] dark:block" />
          </button>

          <NotificationsBell />

          {/* Account menu — desktop only; mobile uses the "More" sheet. */}
          <div className="relative hidden lg:block">
            <button onClick={() => setMenuOpen((v) => !v)} className="flex items-center gap-2 rounded-md p-1 hover:bg-muted">
              <Avatar name={session?.user?.name || "User"} src={session?.user?.image || undefined} className="h-8 w-8" />
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute z-20 mt-2 w-56 rounded-lg border border-border bg-popover p-1 shadow-pop ltr:right-0 rtl:left-0">
                  <div className="border-b border-border px-3 py-2">
                    <p className="truncate text-sm font-medium">{session?.user?.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{session?.user?.email}</p>
                    <span className="mt-1 inline-block rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium capitalize text-primary">
                      {(session?.user as { role?: string })?.role || "user"}
                    </span>
                  </div>
                  <a href="/settings" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted">
                    <UserIcon className="h-4 w-4" /> {t("nav.settings")}
                  </a>
                  <button
                    onClick={() => signOut({ callbackUrl: "/login" })}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-danger hover:bg-danger/10"
                  >
                    <LogOut className="h-4 w-4" /> {t("common.signOut")}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {searchOpen && <GlobalSearch onClose={() => setSearchOpen(false)} />}
    </header>
  );
}
