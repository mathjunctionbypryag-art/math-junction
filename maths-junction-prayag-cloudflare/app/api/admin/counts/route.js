import { db } from "@/lib/cf";
import { fail, guard, json } from "@/lib/auth";

export async function GET(req) {
  const no = await guard(req);
  if (no) return no;
  try {
    const d = await db(), tables = ["notes", "videos", "tests", "announcements", "enquiries"];
    const res = await d.batch(tables.map((t) => d.prepare(`SELECT COUNT(*) AS n FROM ${t}`)));
    return json(Object.fromEntries(tables.map((t, i) => [t, res[i].results[0].n])));
  } catch (e) {
    console.error(e);
    return fail("Could not load. Please try again.", 500);
  }
}
