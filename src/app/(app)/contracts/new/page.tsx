import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Client } from "@/models/Client";
import { Settings } from "@/models/Settings";
import { PageHeader } from "@/components/ui/misc";
import { ContractForm } from "@/components/contracts/contract-form";
import { createContract } from "../actions";

export const dynamic = "force-dynamic";

export default async function NewContractPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const sp = await searchParams;
  await connectDB();
  const [clients, settings] = await Promise.all([
    Client.find().select("name").sort({ name: 1 }).lean(),
    Settings.findOne().lean<any>(),
  ]);

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/contracts" className="-ms-2 mb-2 inline-flex min-h-touch items-center gap-1 px-2 text-sm text-muted-foreground transition-colors active:text-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> Back to contracts
      </Link>
      <PageHeader title="New contract" subtitle="Pick a template — the terms are generated automatically." />
      <ContractForm action={createContract} clients={JSON.parse(JSON.stringify(clients))} business={settings?.businessName} defaults={{ clientId: sp.clientId }} />
    </div>
  );
}
