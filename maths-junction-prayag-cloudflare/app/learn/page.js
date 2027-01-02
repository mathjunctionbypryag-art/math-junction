import "./learn.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import Figure from "@/components/Figure";
import { STUDY, getLesson, lessonCounts, listLessons, parse, subjectOf } from "@/lib/lessons";

// One address, three views:  /learn  (all subjects)   /learn?s=maths  (topics)   /learn?s=maths&t=percentage  (one note)
export async function generateMetadata({ searchParams }) {
  const { s, t } = await searchParams;
  if (s && t) return { title: (await getLesson(`${s}-${t}`))?.title || "Study notes" };
  return { title: subjectOf(s)?.[2] || "Study notes" };
}

// **bold** inside a line
const rich = (text) => String(text).split(/\*\*(.+?)\*\*/g).map((x, i) => (i % 2 ? <b key={i}>{x}</b> : x));

function Block({ b }) {
  if (b.t === "h") return <h2 className="s">{b.x}</h2>;
  if (b.t === "p") return <p className="lp">{rich(b.x)}</p>;
  if (b.t === "box") return <div className="lbox">{b.lines.map((l, i) => <p key={i}>{rich(l)}</p>)}</div>;
  if (b.t === "warn") return <div className="lwarn"><b>यहाँ गलती होती है</b><ul>{b.lines.map((l, i) => <li key={i}>{rich(l)}</li>)}</ul></div>;
  if (b.t === "list") return <ul className="ll">{b.lines.map((l, i) => <li key={i}>{rich(l)}</li>)}</ul>;
  if (b.t === "table")
    return (
      <div className="ltw"><table>
        <thead><tr>{b.rows[0].map((c, i) => <th key={i}>{rich(c)}</th>)}</tr></thead>
        <tbody>{b.rows.slice(1).map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{rich(c)}</td>)}</tr>)}</tbody>
      </table></div>
    );
  if (b.t === "ex")
    return <div className="lex"><small>उदाहरण</small><p className="q">{rich(b.q)}</p><ol>{b.steps.map((l, i) => <li key={i}>{rich(l)}</li>)}</ol></div>;
  if (b.t === "pr")
    return (
      <ol className="lpr">
        {b.items.map((it, i) => <li key={i}>{rich(it.q)}{it.a && <details><summary>उत्तर देखें</summary><p>{rich(it.a)}</p></details>}</li>)}
      </ol>
    );
  if (b.t === "fig") return <figure className="lfig"><Figure name={b.name} arg={b.arg} />{b.cap && <figcaption>{b.cap}</figcaption>}</figure>;
  return null;
}

export default async function Learn({ searchParams }) {
  const { s, t } = await searchParams;
  const sub = subjectOf(s);

  if (!s) {
    const n = await lessonCounts();
    return (
      <section className="page"><div className="wrap">
        <h1 className="h">Study notes.</h1>
        <p className="sub">आठ विषय, हर topic के छोटे notes — चित्र, सूत्र और हल किए हुए उदाहरणों के साथ.</p>
        <div className="grid">
          {STUDY.map(([key, hi, en, icon]) => (
            <Link key={key} className="ch" href={`/learn?s=${key}`}>
              <small>{icon} {en}</small><h3>{hi}</h3><small>{n[key] ? `${n[key]} topics` : "जल्द आ रहा है"}</small>
            </Link>
          ))}
        </div>
      </div></section>
    );
  }
  if (!sub) notFound();
  const list = await listLessons(s);

  if (!t)
    return (
      <section className="page"><div className="wrap">
        <p><Link href="/learn">← सभी विषय</Link></p>
        <h1 className="h">{sub[1]}.</h1>
        <p className="sub">{sub[2]} · {list.length ? `${list.length} topics` : "notes जल्द आ रहे हैं"}</p>
        {list.length ? (
          <div className="grid">
            {list.map((l, i) => (
              <Link key={l.id} className="ch" href={`/learn?s=${s}&t=${l.id.slice(s.length + 1)}`}>
                <small>{String(i + 1).padStart(2, "0")}</small><h3>{l.title}</h3><small>{l.summary}</small>
              </Link>
            ))}
          </div>
        ) : <p className="placeholder">इस विषय के notes अभी जोड़े जा रहे हैं.</p>}
      </div></section>
    );

  if (!/^[a-z0-9-]{1,60}$/.test(t)) notFound();
  const lesson = await getLesson(`${s}-${t}`);
  if (!lesson) notFound();
  const i = list.findIndex((l) => l.id === lesson.id), prev = list[i - 1], next = list[i + 1];
  const href = (l) => `/learn?s=${s}&t=${l.id.slice(s.length + 1)}`;
  return (
    <section className="page lesson"><div className="wrap">
      <p><Link href={`/learn?s=${s}`}>← {sub[3]} {sub[1]}</Link></p>
      <h1 className="h">{lesson.title}</h1>
      <p className="sub">{lesson.summary}</p>
      <article>{parse(lesson.body).map((b, k) => <Block key={k} b={b} />)}</article>
      <nav className="lnav" aria-label="More topics">
        {prev ? <Link className="ch" href={href(prev)}><small>← पिछला</small><h3>{prev.title}</h3></Link> : <span />}
        {next ? <Link className="ch" href={href(next)}><small>अगला →</small><h3>{next.title}</h3></Link> : <span />}
      </nav>
    </div></section>
  );
}
