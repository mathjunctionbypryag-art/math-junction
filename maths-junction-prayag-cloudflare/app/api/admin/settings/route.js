import { db, files } from "@/lib/cf";
import { fail, guard, json } from "@/lib/auth";

export async function GET(req) {
  const no = await guard(req);
  if (no) return no;
  try {
    return json({ row: (await (await db()).prepare("SELECT * FROM settings WHERE id = 1").first()) || { id: 1 } });
  } catch (e) {
    console.error(e);
    return fail("Could not load. Please try again.", 500);
  }
}

export async function PUT(req) {
  const no = await guard(req);
  if (no) return no;
  try {
    const b = await req.json(), row = {};
    for (const k of ["youtube", "whatsapp", "telegram"]) {
      const v = String(b[k] || "").trim();
      if (v && (!/^https:\/\//.test(v) || v.length > 500)) return fail("Links must start with https://", 400);
      row[k] = v || null;
    }
    for (const k of ["about", "approach"]) {
      const v = String(b[k] || "").trim();
      if (v.length > 5000) return fail("The text is too long (max 5000 characters).", 400);
      row[k] = v || null;
    }
    const p = b.photo_path || null;
    if (p && !/^site\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(p)) return fail("Upload the photo again.", 400);
    row.photo_path = p;
    const d = await db();
    const old = await d.prepare("SELECT photo_path FROM settings WHERE id = 1").first();
    const keys = Object.keys(row);
    await d.prepare(`UPDATE settings SET ${keys.map((k) => k + " = ?").join(", ")} WHERE id = 1`).bind(...keys.map((k) => row[k])).run();
    if (old?.photo_path && old.photo_path !== p) await files().delete(old.photo_path);
    return json({ row: { id: 1, ...row } });
  } catch (e) {
    console.error(e);
    return fail("Could not save. Please try again.", 500);
  }
}
