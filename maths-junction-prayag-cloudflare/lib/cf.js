// Access to Cloudflare: DB = D1 database, FILES = KV storage for PDFs and the photo, plus the admin secrets.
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

// File storage on Cloudflare KV (no payment card needed). One file can be up to 25 MB; the site allows 10 MB.
export function files() {
  const kv = env().FILES;
  if (!kv) throw new Error("File storage is not connected. Check the kv_namespaces part of wrangler.jsonc.");
  return {
    put: (key, buf, opts) => kv.put(key, buf, { metadata: { type: opts?.httpMetadata?.contentType || "", size: buf.byteLength } }),
    async get(key) {
      const { value, metadata } = await kv.getWithMetadata(key, { type: "arrayBuffer" });
      return value ? { body: value, size: value.byteLength, type: metadata?.type } : null;
    },
    delete: (key) => kv.delete(key)
  };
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
