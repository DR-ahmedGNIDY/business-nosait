import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Client } from "@/models/Client";
import { PageHeader } from "@/components/ui/misc";
import { SubscriptionForm } from "@/components/subscriptions/subscription-form";
import { createSubscription } from "../actions";

export const dynamic = "force-dynamic";

export default async function NewSubscriptionPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const sp = await searchParams;
  await connectDB();
  const clients = JSON.parse(JSON.stringify(await Client.find().select("name").sort({ name: 1 }).lean()));
  return (
    <div className="mx-auto max-w-3xl">
      {/* This screen is Arabic by design — see SubscriptionForm. */}
      <Link href="/subscriptions" dir="rtl" className="-ms-2 mb-2 inline-flex min-h-touch items-center gap-1 px-2 text-sm text-muted-foreground transition-colors active:text-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4 rotate-180" /> رجوع للاشتراكات
      </Link>
      <div dir="rtl" className="text-right">
        <PageHeader title="اشتراك جديد" subtitle="أضف خدمة متكررة — الاستضافة أو النطاق أو الصيانة." />
      </div>
      <SubscriptionForm action={createSubscription} clients={clients} defaults={{ clientId: sp.clientId }} />
    </div>
  );
}
