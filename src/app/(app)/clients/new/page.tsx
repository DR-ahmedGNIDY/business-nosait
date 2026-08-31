import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/ui/misc";
import { ClientForm } from "@/components/clients/client-form";
import { createClient } from "../actions";

export default function NewClientPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/clients" className="-ms-2 mb-2 inline-flex min-h-touch items-center gap-1 px-2 text-sm text-muted-foreground transition-colors active:text-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> Back to clients
      </Link>
      <PageHeader title="New client" subtitle="Add a client to your workspace." />
      <ClientForm action={createClient} />
    </div>
  );
}
