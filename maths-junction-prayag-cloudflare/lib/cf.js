// Access to Cloudflare: DB = D1 database, FILES = R2 storage, plus the admin secrets.
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { SCHEMA } from "./schema";

export const env = () => getCloudflareContext().env;

let ready = null;
export async function db() {
  const d = env().DB;
  if (!d) throw new Error("Database is not connected. Check the d1_databases part of wrangler.jsonc.");
  if (!ready) {
    ready = d.batch(SCHEMA.map((s) => d.prepare(s))).catch((e) => {
      ready = null;
      throw e;
    });
  }
  await ready;
  return d;
}

export function files() {
  const f = env().FILES;
  if (!f) throw new Error("File storage is not connected. Check the r2_buckets part of wrangler.jsonc.");
  return f;
}

// Simple limit: at most `max` tries per `seconds` for one key (for login and the enquiry form).
export async function allow(key, max, seconds) {
  const d = await db(), now = Math.floor(Date.now() / 1000);
  await d.prepare("DELETE FROM hits WHERE t < ?").bind(now - 86400).run();
  const row = await d.prepare("SELECT COUNT(*) AS n FROM hits WHERE k = ? AND t > ?").bind(key, now - seconds).first();
  if (row.n >= max) return false;
  await d.prepare("INSERT INTO hits (k, t) VALUES (?, ?)").bind(key, now).run();
  return true;
}
