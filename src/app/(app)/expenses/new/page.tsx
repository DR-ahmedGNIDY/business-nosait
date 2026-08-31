import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/ui/misc";
import { ExpenseForm } from "@/components/expenses/expense-form";
import { createExpenseAndReturn } from "../actions";

export default function NewExpensePage() {
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/expenses" className="-ms-2 mb-2 inline-flex min-h-touch items-center gap-1 px-2 text-sm text-muted-foreground transition-colors active:text-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> Back to expenses
      </Link>
      <PageHeader title="New expense" subtitle="Record an operating cost." />
      <ExpenseForm page action={createExpenseAndReturn} />
    </div>
  );
}
