"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { FormActions } from "@/components/ui/form-actions";
import { SUBSCRIPTION_TYPE, SUBSCRIPTION_STATUS, label } from "@/lib/constants";

interface Props {
  action: (fd: FormData) => Promise<{ error?: string } | void>;
  clients: { _id: string; name: string }[];
  defaults?: Record<string, any>;
  submitLabel?: string;
}

/** Sentinel option that swaps the client picker for a free-text name field. */
const NEW_CLIENT = "__new__";

/**
 * Arabic by design: this form is always rendered in Arabic and RTL, whatever
 * the app's current locale, because that is how the team fills it in.
 */
export function SubscriptionForm({ action, clients, defaults = {}, submitLabel = "حفظ الاشتراك" }: Props) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [clientChoice, setClientChoice] = useState<string>(defaults.clientId || "");
  const addingClient = clientChoice === NEW_CLIENT;

  return (
    <form dir="rtl" className="text-right" action={(fd) => start(async () => { setError(null); const r = await action(fd); if (r?.error) { setError(r.error); toast.error(r.error); } })}>
      <Card>
        <CardContent className="grid gap-4 pt-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label>الخدمة / العنوان *</Label>
            <Input name="title" defaultValue={defaults.title} placeholder="مثال: استضافة — متجر القاهرة" required />
          </div>
          <div>
            <Label>العميل (اختياري)</Label>
            <Select value={clientChoice} onChange={(e) => setClientChoice(e.target.value)}>
              <option value="">بدون عميل</option>
              {clients.map((c) => (<option key={c._id} value={c._id}>{c.name}</option>))}
              <option value={NEW_CLIENT}>＋ عميل جديد…</option>
            </Select>
            {/* Only one of the two reaches the server: an existing id, or a name to create. */}
            <input type="hidden" name="clientId" value={addingClient ? "" : clientChoice} />
            {addingClient && (
              <Input name="newClientName" className="mt-2" placeholder="اسم العميل الجديد" autoFocus required />
            )}
          </div>
          <div>
            <Label>نوع الخدمة</Label>
            <Input name="service" defaultValue={defaults.service} placeholder="استضافة / نطاق / صيانة" />
          </div>
          <div>
            <Label>دورة التحصيل</Label>
            <Select name="type" defaultValue={defaults.type || "yearly"}>
              {SUBSCRIPTION_TYPE.map((t) => (<option key={t} value={t}>{label(t, "ar")}</option>))}
            </Select>
          </div>
          <div>
            <Label>المبلغ</Label>
            <Input name="amount" type="number" min="0" step="0.01" defaultValue={defaults.amount ?? 0} />
          </div>
          <div>
            <Label>تاريخ التجديد *</Label>
            <Input name="renewalDate" type="date" defaultValue={defaults.renewalDate ? new Date(defaults.renewalDate).toISOString().slice(0, 10) : ""} required />
          </div>
          <div>
            <Label>الحالة</Label>
            <Select name="status" defaultValue={defaults.status || "active"}>
              {SUBSCRIPTION_STATUS.map((s) => (<option key={s} value={s}>{label(s, "ar")}</option>))}
            </Select>
          </div>
          <label className="flex items-center gap-2 sm:col-span-2">
            <input type="checkbox" name="collected" defaultChecked={defaults.collected} className="h-4 w-4 rounded border-input" />
            <span className="text-sm">تم تحصيله بالفعل</span>
          </label>
          {error && <p className="text-sm text-danger sm:col-span-2">{error}</p>}
          <FormActions className="sm:col-span-2">
            <Button type="submit" disabled={pending}>{pending ? "جارٍ الحفظ…" : submitLabel}</Button>
          </FormActions>
        </CardContent>
      </Card>
    </form>
  );
}
