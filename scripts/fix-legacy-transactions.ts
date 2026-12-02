/**
 * One-off repair: transactions left behind by an older version of the app have
 * no `status` and no `referenceNumber`. Revenue only counts rows with
 * `status: "completed"`, so that money is invisible on the dashboard and in
 * every report.
 *
 * This fills in the missing bookkeeping fields and nothing else — amounts,
 * dates, titles and links are left exactly as they are. Safe to run more than
 * once. Pass --dry to list what it would change without writing, or one or
 * more transaction ids to repair just those.
 *
 *   npx tsx scripts/fix-legacy-transactions.ts --dry
 *   npx tsx scripts/fix-legacy-transactions.ts 6b10...eef
 *   npx tsx scripts/fix-legacy-transactions.ts
 */
import { config } from "dotenv";
config({ path: ".env.local" });
config();
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db";
import { nextRef } from "../src/models/Counter";

const dry = process.argv.includes("--dry");
const onlyIds = process.argv.slice(2).filter((a) => /^[0-9a-f]{24}$/i.test(a));

async function main() {
  await connectDB();
  // The raw collection on purpose: loading these through the model would hand
  // back schema defaults for the very fields that are missing in the database,
  // hiding the problem this script exists to fix.
  const txns = mongoose.connection.db!.collection("transactions");

  const filter: Record<string, unknown> = {
    $or: [
      { status: { $in: [null, undefined] } },
      { referenceNumber: { $in: [null, undefined] } },
      { deletedAt: { $exists: false } },
    ],
  };
  if (onlyIds.length) filter._id = { $in: onlyIds.map((id) => new mongoose.Types.ObjectId(id)) };

  const broken = await txns.find(filter).toArray();

  console.log(`${broken.length} transaction(s) with missing bookkeeping fields${dry ? " (dry run)" : ""}…`);

  for (const t of broken) {
    const set: Record<string, unknown> = {};
    const changes: string[] = [];
    if (t.status == null) {
      set.status = "completed";
      changes.push('status → "completed"');
    }
    if (t.referenceNumber == null) {
      const ref = dry ? "(next ref)" : await nextRef("TXN");
      set.referenceNumber = ref;
      changes.push(`referenceNumber → ${ref}`);
    }
    if (!("deletedAt" in t)) {
      set.deletedAt = null;
      changes.push("deletedAt → null");
    }
    console.log(`  · [${t._id}] ${t.title} (${t.amount}, ${t.source}, ${t.date instanceof Date ? t.date.toISOString().slice(0, 10) : t.date}): ${changes.join(", ")}`);
    if (!dry) await txns.updateOne({ _id: t._id }, { $set: set });
  }

  console.log(dry ? "Dry run — nothing written." : "Done ✔");
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
