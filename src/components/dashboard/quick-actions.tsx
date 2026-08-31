import Link from "next/link";
import { Users, FolderKanban, Receipt } from "lucide-react";
import { getT } from "@/lib/i18n-server";

/**
 * The three things people create most often, one tap from the dashboard.
 *
 * Expenses have no /new route — they are added through the inline form at the
 * top of /expenses — so that tile carries a query param the page reads to
 * scroll to the form and focus it.
 */
const ACTIONS = [
  { key: "clients.new", href: "/clients/new", icon: Users, tone: "text-accent bg-accent/10" },
  { key: "projects.new", href: "/projects/new", icon: FolderKanban, tone: "text-primary bg-primary/10" },
  { key: "expenses.new", href: "/expenses?add=1", icon: Receipt, tone: "text-danger bg-danger/10" },
] as const;

export async function QuickActions() {
  const { t } = await getT();

  return (
    <section aria-label={t("nav.quickActions")}>
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {t("nav.quickActions")}
      </h2>
      <div className="grid grid-cols-3 gap-3">
        {ACTIONS.map(({ key, href, icon: Icon, tone }) => (
          <Link
            key={href}
            href={href}
            className="card flex min-h-touch flex-col items-center gap-2 p-3 text-center transition-transform active:scale-[0.97] lg:flex-row lg:gap-3 lg:p-4 lg:text-start"
          >
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="h-5 w-5" />
            </span>
            <span className="text-xs font-medium leading-tight lg:text-sm">{t(key)}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
