import Link from "next/link";
import { notFound } from "next/navigation";
import { NoteList, TestList, VideoList } from "@/components/Lists";
import { SUBJECTS, SUBJECT_ICON, bySlug } from "@/lib/chapters";
import { getNotes, getTests, getVideos } from "@/lib/data";

export async function generateMetadata({ searchParams }) {
  return { title: bySlug((await searchParams).c)?.name || "Chapter" };
}

export default async function Chapter({ searchParams }) {
  const c = bySlug((await searchParams).c);
  if (!c) notFound();
  const [notes, videos, tests] = await Promise.all([getNotes(), getVideos(), getTests()]);
  const mine = (x) => x.chapter === c.name;
  return (
    <section className="page"><div className="wrap">
      <p><Link href={`/${c.s}`}>← {SUBJECT_ICON[c.s]} {SUBJECTS[c.s]}</Link></p>
      <h1 className="h">{c.name}.</h1>
      <p className="sub">Watch the class, read the notes, then take the test.</p>
      <div className="panel"><h3>Quick revision</h3><ul>{c.tips.map((t) => <li key={t}>{t}</li>)}</ul></div>
      <h2 className="s">Videos</h2><VideoList videos={videos.filter(mine)} />
      <h2 className="s">Notes</h2><NoteList notes={notes.filter(mine)} />
      <h2 className="s">Test</h2><TestList tests={tests.filter(mine)} />
    </div></section>
  );
}
