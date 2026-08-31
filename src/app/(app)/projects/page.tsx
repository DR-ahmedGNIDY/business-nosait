import Link from "next/link";
import { Plus, FolderKanban } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Project } from "@/models/Project";
import { Client } from "@/models/Client";
import { PageHeader, EmptyState } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { StatusBadge, Badge } from "@/components/ui/badge";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";
import { MobileList, ListRow } from "@/components/ui/data-list";
import { ListToolbar } from "@/components/list-toolbar";
import { ExportMenu } from "@/components/export-menu";
import { getT } from "@/lib/i18n-server";
import { PROJECT_STATUS, label } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const sp = await searchParams;
  const { t, locale } = await getT();
  await connectDB();
  const filter: any = {};
  if (sp.q) filter.title = new RegExp(sp.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  if (sp.status) filter.status = sp.status;

  const projects = await Project.find(filter).sort({ createdAt: -1 }).populate("clientId", "name").lean();

  const totalValue = projects.reduce((s: number, p: any) => s + (p.price || 0), 0);
  const totalCollected = projects.reduce((s: number, p: any) => s + (p.paidAmount || 0), 0);

  return (
    <div className="animate-fade-in">
      <PageHeader title={t("projects.title")} subtitle={t("projects.summary", { count: projects.length, collected: formatCurrency(totalCollected), total: formatCurrency(totalValue) })}>
        <ExportMenu entity="projects" params={sp} />
        <Link href="/projects/new"><Button><Plus className="h-4 w-4" /> {t("projects.new")}</Button></Link>
      </PageHeader>

      <ListToolbar placeholder={t("projects.searchPlaceholder")} filters={[{ name: "status", label: t("common.allStatuses"), options: PROJECT_STATUS.map((s) => ({ value: s, label: label(s, locale) })) }]} />

      {projects.length === 0 ? (
        <EmptyState icon={<FolderKanban className="h-5 w-5" />} title={t("projects.empty")} description={t("projects.emptyDesc")}
          action={<Link href="/projects/new"><Button><Plus className="h-4 w-4" /> {t("projects.new")}</Button></Link>} />
      ) : (
        <>
          <Table desktopOnly>
            <THead><TR><TH>{t("nav.projects")}</TH><TH>{t("common.client")}</TH><TH>{t("common.category")}</TH><TH>{t("common.price")}</TH><TH>{t("common.collected")}</TH><TH>{t("common.status")}</TH></TR></THead>
            <tbody>
              {projects.map((p: any) => (
                <TR key={p._id}>
                  <TD><Link href={`/projects/${p._id}`} className="font-medium hover:text-primary">{p.title}</Link></TD>
                  <TD className="text-muted-foreground">{p.clientId?.name || "—"}</TD>
                  <TD><Badge tone="accent">{p.category}</Badge></TD>
                  <TD>{formatCurrency(p.price)}</TD>
                  <TD className="text-success">{formatCurrency(p.paidAmount)}</TD>
                  <TD><StatusBadge status={p.status} /></TD>
                </TR>
              ))}
            </tbody>
          </Table>

          <MobileList>
            {projects.map((p: any) => (
              <ListRow
                key={p._id}
                href={`/projects/${p._id}`}
                title={p.title}
                subtitle={p.clientId?.name || "—"}
                trailing={<StatusBadge status={p.status} />}
                meta={`${formatCurrency(p.paidAmount)} / ${formatCurrency(p.price)}`}
              />
            ))}
          </MobileList>
        </>
      )}
    </div>
  );
}
