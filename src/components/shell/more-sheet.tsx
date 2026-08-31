"use client";

import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { signOut, useSession } from "next-auth/react";
import { Languages, LogOut, Moon, Sun } from "lucide-react";
import { SECONDARY_NAV } from "@/lib/nav";
import { useI18n } from "@/components/i18n-provider";
import { Avatar } from "@/components/ui/misc";
import { Sheet, SheetItem } from "@/components/ui/sheet";

/**
 * The "More" tab's sheet: every destination that didn't fit in the tab bar,
 * plus the account / language / theme controls that used to crowd the header
 * on small screens.
 */
export function MoreSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const { locale, toggle, t } = useI18n();
  const { theme, setTheme } = useTheme();
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role;

  return (
    <Sheet open={open} onClose={onClose} title={t("nav.menu")}>
      {/* Account card */}
      <div className="mb-2 flex items-center gap-3 rounded-xl bg-muted/60 p-3">
        <Avatar name={session?.user?.name || "User"} src={session?.user?.image || undefined} className="h-11 w-11" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{session?.user?.name}</p>
          <p className="truncate text-xs text-muted-foreground">{session?.user?.email}</p>
        </div>
        {role && (
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium capitalize text-primary">
            {role}
          </span>
        )}
      </div>

      {/* Remaining destinations */}
      <div className="space-y-0.5">
        {SECONDARY_NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <SheetItem key={item.href} href={item.href} onClick={onClose} active={active} icon={<Icon className="h-5 w-5" />}>
              {t(`nav.${item.key}`)}
            </SheetItem>
          );
        })}
      </div>

      <div className="my-2 border-t border-border" />

      <SheetItem onClick={toggle} icon={<Languages className="h-5 w-5" />}>
        {locale === "en" ? "العربية" : "English"}
      </SheetItem>
      <SheetItem
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        icon={theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      >
        {t("common.toggleTheme")}
      </SheetItem>
      <SheetItem destructive onClick={() => signOut({ callbackUrl: "/login" })} icon={<LogOut className="h-5 w-5" />}>
        {t("common.signOut")}
      </SheetItem>
    </Sheet>
  );
}
