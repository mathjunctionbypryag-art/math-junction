import { db, files } from "@/lib/cf";
import { isAdmin } from "@/lib/auth";

const TYPES = { pdf: "application/pdf", jpg: "image/jpeg", png: "image/png", webp: "image/webp" };
const none = () => new Response("Not found", { status: 404 });

// Serves PDFs and the teacher photo from Cloudflare R2.
// A PDF is served only while its note is published (the signed-in admin can always open it).
export async function GET(req) {
  const key = req.nextUrl.searchParams.get("key") || "";
  const m = key.match(/^(notes|site)\/[0-9a-f-]{36}\.(pdf|jpg|png|webp)$/);
  if (!m) return none();
  try {
    let title = "notes";
    if (m[1] === "notes") {
      const note = await (await db()).prepare("SELECT title, published FROM notes WHERE file_path = ?").bind(key).first();
      if (!note || (!note.published && !(await isAdmin(req)))) return none();
      title = note.title;
    }
    const obj = await files().get(key);
    if (!obj) return none();
    const headers = {
      "Content-Type": TYPES[m[2]],
      "Content-Length": String(obj.size),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": m[1] === "site" ? "public, max-age=31536000, immutable" : "private, max-age=300"
    };
    if (m[1] === "notes") {
      const how = req.nextUrl.searchParams.has("download") ? "attachment" : "inline";
      headers["Content-Disposition"] = `${how}; filename*=UTF-8''${encodeURIComponent(title)}.pdf`;
    }
    return new Response(obj.body, { headers });
  } catch (e) {
    console.error(e);
    return new Response("Error", { status: 500 });
  }
}
