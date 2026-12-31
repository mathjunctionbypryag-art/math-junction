// Admin only: list, add, edit and delete items.
// Used as /api/admin/items?table=notes  and  /api/admin/items?table=notes&id=...
import { db, files } from "@/lib/cf";
import { fail, guard, json } from "@/lib/auth";
import { TABLES, clean } from "@/lib/admin";

function target(req) {
  const p = req.nextUrl.searchParams, table = p.get("table");
  return { table, cfg: Object.hasOwn(TABLES, table || "") ? TABLES[table] : null, id: p.get("id"), p };
}

// List everything in a table (published and hidden)
export async function GET(req) {
  const no = await guard(req);
  if (no) return no;
  const { table, cfg, p } = target(req);
  if (!cfg) return fail("Not found.", 404);
  try {
    const d = await db();
    const cols = table === "tests" ? "*, (SELECT COUNT(*) FROM questions q WHERE q.test_id = tests.id) AS count" : "*";
    const parent = cfg.parent && p.get(cfg.parent);
    if (cfg.parent && !parent) return fail("Missing test.", 400);
    const sql = `SELECT ${cols} FROM ${table}${parent ? ` WHERE ${cfg.parent} = ?` : ""} ORDER BY ${cfg.order || "created_at DESC"}`;
    const { results } = await (parent ? d.prepare(sql).bind(parent) : d.prepare(sql)).all();
    return json({ rows: results });
  } catch (e) {
    console.error(e);
    return fail("Could not load. Please try again.", 500);
  }
}

// Add a new item
export async function POST(req) {
  const no = await guard(req);
  if (no) return no;
  const { table, cfg } = target(req);
  if (!cfg || cfg.readOnly) return fail("Not found.", 404);
  let row;
  try {
    row = { ...cfg.defaults, ...clean(table, await req.json(), false), id: crypto.randomUUID() };
    if (table === "tests") row.published = 0; // a test is published only after it has questions
  } catch (e) {
    return fail(e.message, 400);
  }
  try {
    const d = await db();
    if (table === "questions" && !(await d.prepare("SELECT 1 FROM tests WHERE id = ?").bind(row.test_id).first())) return fail("This test no longer exists.", 404);
    const keys = Object.keys(row);
    await d.prepare(`INSERT INTO ${table} (${keys.join(",")}) VALUES (${keys.map(() => "?").join(",")})`).bind(...keys.map((k) => row[k])).run();
    return json({ id: row.id }, 201);
  } catch (e) {
    console.error(e);
    return fail("Could not save. Please try again.", 500);
  }
}

// Edit an item, or publish / hide it
export async function PATCH(req) {
  const no = await guard(req);
  if (no) return no;
  const { table, cfg, id } = target(req);
  if (!cfg || cfg.readOnly || !id) return fail("Not found.", 404);
  let row;
  try {
    row = clean(table, await req.json(), true);
    delete row.test_id;
  } catch (e) {
    return fail(e.message, 400);
  }
  const keys = Object.keys(row);
  if (!keys.length) return fail("Nothing to change.", 400);
  try {
    const d = await db();
    const old = await d.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(id).first();
    if (!old) return fail("This item no longer exists.", 404);
    if (table === "tests" && row.published === 1) {
      const n = await d.prepare("SELECT COUNT(*) AS n FROM questions WHERE test_id = ?").bind(id).first();
      if (!n.n) return fail("Add at least one question before publishing this test.", 400);
    }
    await d.prepare(`UPDATE ${table} SET ${keys.map((k) => k + " = ?").join(", ")} WHERE id = ?`).bind(...keys.map((k) => row[k]), id).run();
    if (table === "notes" && row.file_path && row.file_path !== old.file_path) await files().delete(old.file_path);
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return fail("Could not save. Please try again.", 500);
  }
}

// Delete an item (and its PDF, or a test's questions)
export async function DELETE(req) {
  const no = await guard(req);
  if (no) return no;
  const { table, cfg, id } = target(req);
  if (!cfg || !id) return fail("Not found.", 404);
  try {
    const d = await db();
    const old = await d.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(id).first();
    if (!old) return json({ ok: true });
    if (table === "tests") await d.prepare("DELETE FROM questions WHERE test_id = ?").bind(id).run();
    await d.prepare(`DELETE FROM ${table} WHERE id = ?`).bind(id).run();
    if (table === "notes" && old.file_path) await files().delete(old.file_path);
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return fail("Could not delete. Please try again.", 500);
  }
}
