import { db, files } from "@/lib/cf";
import { fail, guard, json } from "@/lib/auth";

const RULES = {
  notes: { types: { "application/pdf": "pdf" }, max: 10485760, tooBig: "The PDF is bigger than 10 MB.", wrong: "Only PDF files are allowed." },
  site: { types: { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }, max: 2097152, tooBig: "The photo is bigger than 2 MB.", wrong: "Choose a JPG, PNG or WebP photo." }
};

// Upload one file into Cloudflare R2. Returns its path.
export async function POST(req) {
  const no = await guard(req);
  if (no) return no;
  const kind = req.nextUrl.searchParams.get("kind"), rule = RULES[kind];
  if (!rule) return fail("Not found.", 404);
  const type = (req.headers.get("content-type") || "").split(";")[0], ext = rule.types[type];
  if (!ext) return fail(rule.wrong, 415);
  if (Number(req.headers.get("content-length")) > rule.max) return fail(rule.tooBig, 413);
  try {
    const buf = await req.arrayBuffer();
    if (!buf.byteLength) return fail("The file is empty.", 400);
    if (buf.byteLength > rule.max) return fail(rule.tooBig, 413);
    if (kind === "notes" && new TextDecoder().decode(buf.slice(0, 5)) !== "%PDF-") return fail(rule.wrong, 415);
    const path = `${kind}/${crypto.randomUUID()}.${ext}`;
    await files().put(path, buf, { httpMetadata: { contentType: type } });
    return json({ path, size: buf.byteLength }, 201);
  } catch (e) {
    console.error(e);
    return fail("Upload failed. Please try again.", 500);
  }
}

// Remove a file that was uploaded but never saved (for example the form failed afterwards)
export async function DELETE(req) {
  const no = await guard(req);
  if (no) return no;
  const path = req.nextUrl.searchParams.get("path") || "";
  if (!/^notes\/[0-9a-f-]{36}\.pdf$/.test(path)) return fail("Not found.", 404);
  try {
    const d = await db();
    if (await d.prepare("SELECT 1 FROM notes WHERE file_path = ?").bind(path).first()) return fail("This file is in use.", 409);
    await files().delete(path);
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return fail("Could not delete.", 500);
  }
}
