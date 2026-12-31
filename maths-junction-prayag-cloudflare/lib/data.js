// Reads for the student pages. Every query asks for published items only.
import { db } from "./cf";

async function safe(run, fallback) {
  try {
    return await run(await db());
  } catch (e) {
    console.error("Database:", e.message);
    return fallback;
  }
}
const latest = (table, cols, limit) =>
  safe(async (d) => (await d.prepare(`SELECT ${cols} FROM ${table} WHERE published = 1 ORDER BY created_at DESC${limit ? ` LIMIT ${Number(limit)}` : ""}`).all()).results, []);

export const getNotes = (limit) => latest("notes", "id,title,subject,chapter,exam,file_path,file_size,created_at", limit);
export const getVideos = (limit) => latest("videos", "id,title,subject,chapter,exam,url,created_at", limit);
export const getAnnouncements = (limit) => latest("announcements", "id,title,body,created_at", limit);
export const getTests = () =>
  latest("tests", "id,title,subject,chapter,exam,minutes,created_at,(SELECT COUNT(*) FROM questions q WHERE q.test_id = tests.id) AS count");
export const getTest = (id) =>
  safe(async (d) => {
    const t = await d.prepare("SELECT id,title,subject,chapter,exam,minutes FROM tests WHERE id = ? AND published = 1").bind(id).first();
    if (!t) return null;
    t.questions = (await d.prepare("SELECT id,question,a,b,c,d,answer,explanation FROM questions WHERE test_id = ? ORDER BY position").bind(id).all()).results;
    return t;
  }, null);
export const getSettings = async () => (await safe((d) => d.prepare("SELECT * FROM settings WHERE id = 1").first(), null)) || {};
