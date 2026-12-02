"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Subscription } from "@/models/Subscription";
import { Client } from "@/models/Client";
import { subscriptionSchema } from "@/lib/validations";
import { Transaction } from "@/models/Transaction";
import { createTransaction, softDeleteTransaction } from "@/lib/ledger";
import { logActivity, notify } from "@/lib/activity";
import { currentUserLabel } from "@/lib/session";

async function requireSession() {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error("Unauthorized");
}

/**
 * The form offers three choices: an existing client, a brand-new one typed
 * inline, or none at all. A typed name wins and creates the client record;
 * otherwise the picked id (or undefined) is used as-is.
 */
async function resolveClientId(clientId?: string, newClientName?: string) {
  const name = newClientName?.trim();
  if (name) {
    const client = await Client.create({ name });
    await logActivity({ action: "create", entity: "Client", entityId: String(client._id), description: `Added client ${client.name}` });
    return client._id;
  }
  return clientId || undefined;
}

/**
 * `collected` is only a projection of the ledger (see syncSubscriptionCollected),
 * so ticking the box on the form has to record a real transaction. Writing the
 * flag on its own used to leave the subscription reading "collected" while
 * subscription revenue stayed empty and the Collect button was hidden, with no
 * way back. Unticking reverses the collection the same way.
 */
async function applyCollected(sub: any, collected: boolean) {
  const amount = sub.amount || 0;

  // Nothing to book for a zero-amount subscription: honour the flag as typed.
  if (amount <= 0) {
    if (sub.collected !== collected) {
      sub.collected = collected;
      await sub.save();
    }
    return;
  }

  const paid = await Transaction.find({ subscriptionId: sub._id, source: "subscription", status: "completed", deletedAt: null });
  const total = paid.reduce((s: number, t: any) => s + (t.amount || 0), 0);

  if (collected && total < amount) {
    const doc = await createTransaction({
      title: `Subscription — ${sub.title}`,
      amount: amount - total,
      method: "cash",
      source: "subscription",
      type: "income",
      clientId: sub.clientId,
      subscriptionId: sub._id,
      createdBy: await currentUserLabel(),
    });
    await logActivity({ action: "collect", entity: "Subscription", entityId: String(sub._id), description: `Collected ${doc.referenceNumber} — ${sub.title}` });
  } else if (!collected && paid.length) {
    for (const t of paid) await softDeleteTransaction(String(t._id));
    await logActivity({ action: "update", entity: "Subscription", entityId: String(sub._id), description: `Reversed collection of ${sub.title}` });
  }
}

/** Revenue moved, so every surface that reports it has to be refreshed. */
function revalidateRevenue() {
  revalidatePath("/subscriptions");
  revalidatePath("/transactions");
  revalidatePath("/clients");
  revalidatePath("/reports");
  revalidatePath("/dashboard");
}

function normalize(fd: FormData) {
  const raw = Object.fromEntries(fd) as Record<string, any>;
  raw.collected = fd.get("collected") === "on" || fd.get("collected") === "true";
  return subscriptionSchema.safeParse(raw);
}

export async function createSubscription(formData: FormData) {
  await requireSession();
  const parsed = normalize(formData);
  if (!parsed.success) return { error: parsed.error.errors[0]?.message || "Invalid input" };
  await connectDB();
  const { renewalDate, projectId, clientId, newClientName, collected, ...rest } = parsed.data;
  const sub = await Subscription.create({
    ...rest,
    clientId: await resolveClientId(clientId, newClientName),
    projectId: projectId || undefined,
    renewalDate: new Date(renewalDate),
    collected: false, // set by applyCollected, from the ledger
  });
  await logActivity({ action: "create", entity: "Subscription", entityId: String(sub._id), description: `Created subscription ${sub.title}` });
  await applyCollected(sub, collected);
  revalidateRevenue();
  redirect("/subscriptions");
}

export async function updateSubscription(id: string, formData: FormData) {
  await requireSession();
  if (!mongoose.Types.ObjectId.isValid(id)) return { error: "Not found" };
  const parsed = normalize(formData);
  if (!parsed.success) return { error: parsed.error.errors[0]?.message || "Invalid input" };
  await connectDB();
  const { renewalDate, projectId, clientId, newClientName, collected, ...rest } = parsed.data;
  const sub = await Subscription.findById(id);
  if (!sub) return { error: "Not found" };
  Object.assign(sub, rest, {
    clientId: await resolveClientId(clientId, newClientName),
    projectId: projectId || undefined,
    renewalDate: new Date(renewalDate),
  });
  await sub.save();
  await logActivity({ action: "update", entity: "Subscription", entityId: id, description: `Updated subscription` });
  await applyCollected(sub, collected);
  revalidateRevenue();
  redirect("/subscriptions");
}

export async function deleteSubscription(id: string) {
  await requireSession();
  if (!mongoose.Types.ObjectId.isValid(id)) return;
  await connectDB();
  await Subscription.findByIdAndDelete(id);
  revalidatePath("/subscriptions");
}

/** Mark a subscription collected and record a separate (non-project) transaction. */
export async function collectSubscription(id: string) {
  await requireSession();
  if (!mongoose.Types.ObjectId.isValid(id)) return { error: "Not found" };
  await connectDB();
  const sub = await Subscription.findById(id);
  if (!sub) return { error: "Not found" };
  const doc = await createTransaction({
    title: `Subscription — ${sub.title}`,
    amount: sub.amount,
    method: "cash",
    source: "subscription",
    type: "income",
    clientId: sub.clientId,
    subscriptionId: sub._id,
    createdBy: await currentUserLabel(),
  });
  await logActivity({ action: "collect", entity: "Subscription", entityId: id, description: `Collected ${doc.referenceNumber} — ${sub.title}` });
  await notify({ type: "subscription", title: "Subscription collected", message: `${doc.referenceNumber} — ${sub.title}`, link: "/subscriptions", entityId: id });
  revalidatePath("/subscriptions");
  revalidatePath("/transactions");
  revalidatePath("/clients");
  revalidatePath("/reports");
  revalidatePath("/dashboard");
  return { ok: true };
}

/** Roll the renewal date forward by its cycle and reset collected. */
export async function renewSubscription(id: string) {
  await requireSession();
  if (!mongoose.Types.ObjectId.isValid(id)) return { error: "Not found" };
  await connectDB();
  const sub = await Subscription.findById(id);
  if (!sub) return { error: "Not found" };
  const d = new Date(sub.renewalDate);
  if (sub.type === "monthly") d.setMonth(d.getMonth() + 1);
  else if (sub.type === "yearly") d.setFullYear(d.getFullYear() + 1);
  else d.setFullYear(d.getFullYear() + 1);
  sub.renewalDate = d;
  sub.status = "active";
  sub.collected = false;
  await sub.save();
  await logActivity({ action: "renew", entity: "Subscription", entityId: id, description: `Renewed subscription ${sub.title}` });
  await notify({ type: "renewal", title: "Subscription renewed", message: `${sub.title} — next renewal ${sub.renewalDate.toISOString().slice(0, 10)}`, link: "/subscriptions", entityId: id });
  revalidatePath("/subscriptions");
  revalidatePath("/dashboard");
  return { ok: true };
}
