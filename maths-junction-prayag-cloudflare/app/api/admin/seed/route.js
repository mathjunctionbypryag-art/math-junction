import { db } from "@/lib/cf";
import { fail, guard, json } from "@/lib/auth";
import { SAMPLE_TESTS } from "@/lib/seed";

// Adds the three sample tests. Only works while there are no tests at all.
export async function POST(req) {
  const no = await guard(req);
  if (no) return no;
  try {
    const d = await db();
    if ((await d.prepare("SELECT COUNT(*) AS n FROM tests").first()).n) return fail("Tests already exist.", 409);
    const stmts = [];
    for (const t of SAMPLE_TESTS) {
      const id = crypto.randomUUID();
      stmts.push(d.prepare("INSERT INTO tests (id,title,subject,exam,minutes,published) VALUES (?,?,?,?,8,1)").bind(id, t.title, t.subject, t.exam));
      for (const q of t.questions)
        stmts.push(d.prepare("INSERT INTO questions (id,test_id,question,a,b,c,d,answer,explanation) VALUES (?,?,?,?,?,?,?,?,?)").bind(crypto.randomUUID(), id, ...q));
    }
    await d.batch(stmts);
    return json({ ok: true }, 201);
  } catch (e) {
    console.error(e);
    return fail("Could not add the sample tests.", 500);
  }
}
