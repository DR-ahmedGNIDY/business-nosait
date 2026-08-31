import mongoose from "mongoose";
import { getMongoUri } from "./env";

/**
 * Register every model up front.
 *
 * `populate()` resolves a ref by looking the target model up in mongoose's
 * registry, so a route that populates `clientId` throws MissingSchemaError
 * unless the Client model has been imported somewhere on that instance. Naming
 * the import (`import { Client } from ...`) is not enough — an unused binding
 * is elided by the compiler in production builds, which is exactly how
 * /projects and /contracts were crashing while /transactions, which actually
 * uses its imports, kept working.
 *
 * These are side-effect imports, which are never elided.
 */
import "../models/ActivityLog";
import "../models/Client";
import "../models/Contract";
import "../models/Counter";
import "../models/Expense";
import "../models/Notification";
import "../models/Project";
import "../models/Settings";
import "../models/Subscription";
import "../models/Transaction";
import "../models/User";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var _mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global._mongooseCache || { conn: null, promise: null };
global._mongooseCache = cached;

export async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    const uri = getMongoUri();
    cached.promise = mongoose
      .connect(uri, { bufferCommands: false })
      .then((m) => m)
      .catch((e) => {
        console.error("[db] MongoDB connection failed:", e instanceof Error ? e.message : e);
        throw e;
      });
  }
  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }
  return cached.conn;
}
