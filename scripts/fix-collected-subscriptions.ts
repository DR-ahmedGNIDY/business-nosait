/**
 * One-off repair: book the missing income for subscriptions that were saved
 * with "already collected" ticked before that checkbox recorded a ledger
 * transaction. Those read as collected while subscription revenue stayed
 * empty, and the Collect button was hidden so the UI could not fix them.
 *
 * Safe to run more than once: a subscription whose completed transactions
 * already cover its amount is skipped.
 *
 *   npx tsx scripts/fix-collected-subscriptions.ts
 */
import { config } from "dotenv";
config({ path: ".env.local" });
config();
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db";
import { Subscription } from "../src/models/Subscription";
import { Transaction } from "../src/models/Transaction";
import { createTransaction } from "../src/lib/ledger";

async function main() {
  await connectDB();
  const subs = await Subscription.find({ collected: true });
  console.log(`Checking ${subs.length} collected subscription(s)…`);

  let fixed = 0;
  for (const sub of subs) {
    const amount = sub.amount || 0;
    if (amount <= 0) continue;

    const paid = await Transaction.find({ subscriptionId: sub._id, source: "subscription", status: "completed", deletedAt: null });
    const total = paid.reduce((s: number, t: any) => s + (t.amount || 0), 0);
    if (total >= amount) continue;

    const doc = await createTransaction({
      title: `Subscription — ${sub.title}`,
      amount: amount - total,
      method: "cash",
      source: "subscription",
      type: "income",
      clientId: sub.clientId,
      subscriptionId: sub._id,
      createdBy: "repair script",
    });
    console.log(`  + ${doc.referenceNumber} — ${sub.title} (${doc.amount})`);
    fixed += 1;
  }

  console.log(fixed ? `Booked ${fixed} missing transaction(s) ✔` : "Nothing to fix ✔");
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
