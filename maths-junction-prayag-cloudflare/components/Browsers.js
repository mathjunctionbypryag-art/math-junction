"use client";
import Link from "next/link";
import { useState } from "react";
import { CHAPTERS, EXAMS, SUBJECTS, SUBJECT_ICON, slug } from "@/lib/chapters";
import { NoteList, TestList, VideoList } from "./Lists";

function Chips({ options, value, onChange }) {
  return (
    <div className="chips">
      {options.map(([v, l]) => <button key={v} className="chip" aria-pressed={value === v} onClick={() => onChange(v)}>{l}</button>)}
    </div>
  );
}
const SUBJECT_OPTS = [["all", "All"], ...Object.entries(SUBJECTS)];

/* Maths / Reasoning page: chapter cards with search */
export function ChapterBrowser({ subject, counts }) {
  const [q, setQ] = useState("");
  const list = CHAPTERS.filter((c) => c.s === subject && c.name.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <input className="search" type="search" placeholder="Search a chapter…" aria-label="Search chapters" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="grid">
        {list.map((c) => {
          const n = counts[c.name] || {};
          return (
            <Link className="ch" key={c.name} href={`/chapter?c=${slug(c.name)}`}>
              <small>{SUBJECT_ICON[c.s]} {SUBJECTS[c.s]}</small>
              <h3>{c.name}</h3>
              <small>{n.videos || 0} videos · {n.notes || 0} notes · {n.tests || 0} tests</small>
            </Link>
          );
        })}
      </div>
      {!list.length && <p className="mut">No chapter found.</p>}
    </>
  );
}

/* Notes page: filter by subject and chapter */
export function NotesBrowser({ notes }) {
  const [s, setS] = useState("all");
  const [ch, setCh] = useState("");
  const chapters = [...new Set(notes.filter((n) => (s === "all" || n.subject === s) && n.chapter).map((n) => n.chapter))].sort();
  const list = notes.filter((n) => (s === "all" || n.subject === s) && (!ch || n.chapter === ch));
  return (
    <>
      <Chips options={SUBJECT_OPTS} value={s} onChange={(v) => { setS(v); setCh(""); }} />
      <select className="search" aria-label="Filter by chapter" value={ch} onChange={(e) => setCh(e.target.value)}>
        <option value="">All chapters</option>
        {chapters.map((c) => <option key={c}>{c}</option>)}
      </select>
      <NoteList notes={list} />
    </>
  );
}

/* Tests page: filter by subject */
export function TestsBrowser({ tests }) {
  const [s, setS] = useState("all");
  return (
    <>
      <Chips options={SUBJECT_OPTS} value={s} onChange={setS} />
      <TestList tests={tests.filter((t) => s === "all" || t.subject === s)} />
    </>
  );
}

/* Videos page: filter by subject, grouped into playlists by chapter */
export function VideosBrowser({ videos }) {
  const [s, setS] = useState("all");
  const list = videos.filter((v) => s === "all" || v.subject === s);
  const groups = {};
  for (const v of list) (groups[v.chapter || v.exam || "More videos"] ||= []).push(v);
  return (
    <>
      <Chips options={SUBJECT_OPTS} value={s} onChange={setS} />
      {!list.length && <VideoList videos={[]} />}
      {Object.entries(groups).map(([name, vs]) => (
        <div key={name}><h2 className="s">{name}</h2><VideoList videos={vs} /></div>
      ))}
    </>
  );
}

/* Competitive Exams page */
export function ExamBrowser({ tests, notes, videos }) {
  const names = Object.keys(EXAMS);
  const [n, setN] = useState(names[0]);
  const mine = (x) => x.exam === n;
  return (
    <>
      <Chips options={names.map((x) => [x, x])} value={n} onChange={setN} />
      <div className="panel">
        <h3>{n}: suggested practice chapters</h3>
        <div className="chips" style={{ margin: "18px 0" }}>
          {EXAMS[n].map((c) => <Link key={c} className="chip" href={`/chapter?c=${slug(c)}`}>{c}</Link>)}
        </div>
        <p className="mut" style={{ fontSize: 14 }}>Check the official notification for the latest syllabus.</p>
      </div>
      <h2 className="s">{n} tests</h2>
      <TestList tests={tests.filter(mine)} />
      {videos.some(mine) && (<><h2 className="s">{n} videos</h2><VideoList videos={videos.filter(mine)} /></>)}
      {notes.some(mine) && (<><h2 className="s">{n} notes</h2><NoteList notes={notes.filter(mine)} /></>)}
    </>
  );
}
