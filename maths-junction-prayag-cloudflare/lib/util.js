export const YT_RE = /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//;

export function ytId(u) {
  try {
    const x = new URL(u);
    if (x.hostname === "youtu.be") return x.pathname.slice(1).split("/")[0] || null;
    const v = x.searchParams.get("v");
    if (v) return v;
    const m = x.pathname.match(/^\/(shorts|live|embed)\/([\w-]{6,})/);
    return m ? m[2] : null;
  } catch (e) {
    return null;
  }
}

// Files are stored in Cloudflare R2 and served by this site at /files?key=...
export const fileUrl = (path) => (path ? `/files?key=${path}` : "");

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export const safeUrl = (u) => (/^https:\/\//.test(u || "") ? u : "");
