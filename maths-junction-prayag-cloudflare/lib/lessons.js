// Study notes ("lessons") are stored in the database, one row per topic, written in a simple text format:
//   # Heading        > rule or formula line     ! common mistake      - bullet
//   Q: solved example question    = step of its solution
//   ?: practice question          =: its answer
//   | a | b | c |   table row (first row is the heading)
//   @mind ... / @timeline ... / @tri ...   a drawing (see components/Figure.js)      ~ caption for the drawing
import { db } from "./cf";

// key, Hindi name, English name, icon
export const STUDY = [
  ["maths", "गणित", "Quantitative Aptitude", "📐"],
  ["reasoning", "तर्कशक्ति", "Reasoning", "🧠"],
  ["gs", "सामान्य अध्ययन", "General Studies", "🏛️"],
  ["science", "सामान्य विज्ञान", "General Science", "🔬"],
  ["english", "अंग्रेज़ी", "English Language", "🔤"],
  ["hindi", "हिंदी", "Hindi Language", "📖"],
  ["computer", "कंप्यूटर ज्ञान", "Computer Knowledge", "💻"],
  ["ca", "करेंट अफेयर्स", "Current Affairs", "🌍"]
];
export const subjectOf = (key) => STUDY.find((s) => s[0] === key);

async function safe(run, fallback) {
  try { return await run(await db()); } catch (e) { console.error("Lessons:", e.message); return fallback; }
}
export const lessonCounts = () =>
  safe(async (d) => Object.fromEntries((await d.prepare("SELECT subject, COUNT(*) AS n FROM lessons WHERE published = 1 GROUP BY subject").all()).results.map((r) => [r.subject, r.n])), {});
export const listLessons = (subject) =>
  safe(async (d) => (await d.prepare("SELECT id, title, summary, pos FROM lessons WHERE subject = ? AND published = 1 ORDER BY pos, title").bind(subject).all()).results, []);
export const getLesson = (id) =>
  safe((d) => d.prepare("SELECT * FROM lessons WHERE id = ? AND published = 1").bind(id).first(), null);

// Turns the note text into a list of blocks for the page to draw.
export function parse(body) {
  const out = [];
  let cur = null;
  const open = (t, init) => { if (!cur || cur.t !== t) { cur = { t, ...init() }; out.push(cur); } return cur; };
  for (const raw of String(body || "").split("\n")) {
    const line = raw.trim();
    if (!line) { cur = null; continue; }
    const rest = (n) => line.slice(n).trim();
    if (line.startsWith("# ")) { cur = null; out.push({ t: "h", x: rest(2) }); }
    else if (line.startsWith("> ")) open("box", () => ({ lines: [] })).lines.push(rest(2));
    else if (line.startsWith("! ")) open("warn", () => ({ lines: [] })).lines.push(rest(2));
    else if (line.startsWith("- ")) open("list", () => ({ lines: [] })).lines.push(rest(2));
    else if (line.startsWith("|")) open("table", () => ({ rows: [] })).rows.push(line.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
    else if (line.startsWith("Q: ")) { cur = { t: "ex", q: rest(3), steps: [] }; out.push(cur); }
    else if (line.startsWith("= ") && cur && cur.t === "ex") cur.steps.push(rest(2));
    else if (line.startsWith("?: ")) open("pr", () => ({ items: [] })).items.push({ q: rest(3), a: "" });
    else if (line.startsWith("=: ") && cur && cur.t === "pr" && cur.items.length) cur.items[cur.items.length - 1].a = rest(3);
    else if (line.startsWith("~ ") && out.length && out[out.length - 1].t === "fig") out[out.length - 1].cap = rest(2);
    else if (line.startsWith("@")) { const sp = line.indexOf(" "); cur = null; out.push({ t: "fig", name: (sp < 0 ? line.slice(1) : line.slice(1, sp)).toLowerCase(), arg: sp < 0 ? "" : line.slice(sp + 1).trim() }); }
    else { cur = null; out.push({ t: "p", x: line }); }
  }
  return out;
}
