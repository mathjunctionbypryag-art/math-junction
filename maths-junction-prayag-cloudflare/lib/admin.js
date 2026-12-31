// Rules for what the admin may save in each table. Everything is checked on the server.
import { YT_RE } from "./util";

const SUBJECTS = ["maths", "reasoning", "exams"];
const text = (max, optional) => ({ kind: "text", max, optional });
const flag = { kind: "flag", optional: true };
const meta = { title: text(200), subject: { kind: "subject" }, chapter: text(100, true), exam: text(50, true) };

export const TABLES = {
  notes: { fields: { ...meta, file_path: { kind: "pdf" }, file_size: { kind: "int", min: 1, max: 10485760, optional: true }, published: flag } },
  videos: { fields: { ...meta, url: { kind: "youtube" }, published: flag } },
  tests: { fields: { ...meta, minutes: { kind: "int", min: 1, max: 180 }, published: flag }, defaults: { published: 0 } },
  questions: {
    fields: { test_id: text(40), question: text(2000), a: text(500), b: text(500), c: text(500), d: text(500), answer: { kind: "int", min: 0, max: 3 }, explanation: text(2000, true) },
    order: "position ASC", parent: "test_id"
  },
  announcements: { fields: { title: text(200), body: text(5000), published: flag } },
  enquiries: { fields: {}, readOnly: true }
};

const LABEL = { title: "Title", subject: "Subject", url: "YouTube link", minutes: "Time", file_path: "PDF file", question: "Question", a: "Option A", b: "Option B", c: "Option C", d: "Option D", answer: "Correct option", body: "Message" };

// Returns a clean row, or throws an Error with a message the teacher can understand.
export function clean(table, body, partial) {
  const row = {};
  for (const [name, f] of Object.entries(TABLES[table].fields)) {
    if (!(name in body)) {
      if (partial || f.optional) continue;
      throw new Error(`Please fill in "${LABEL[name] || name}".`);
    }
    let v = body[name];
    if (typeof v === "string") v = v.trim();
    if (v === "" || v == null) {
      if (!f.optional) throw new Error(`Please fill in "${LABEL[name] || name}".`);
      row[name] = f.kind === "flag" ? 0 : null;
      continue;
    }
    const label = LABEL[name] || name;
    if (f.kind === "text") {
      v = String(v);
      if (v.length > f.max) throw new Error(`"${label}" is too long (max ${f.max} characters).`);
    } else if (f.kind === "subject") {
      if (!SUBJECTS.includes(v)) throw new Error("Choose a subject.");
    } else if (f.kind === "youtube") {
      if (!YT_RE.test(v) || v.length > 500) throw new Error("Paste a YouTube link starting with https://");
    } else if (f.kind === "pdf") {
      if (!/^notes\/[0-9a-f-]{36}\.pdf$/.test(v)) throw new Error("Upload the PDF again.");
    } else if (f.kind === "int") {
      v = Number(v);
      if (!Number.isInteger(v) || v < f.min || v > f.max) throw new Error(`"${label}" must be a whole number between ${f.min} and ${f.max}.`);
    } else if (f.kind === "flag") v = v === true || v === 1 || v === "1" ? 1 : 0;
    row[name] = v;
  }
  return row;
}
