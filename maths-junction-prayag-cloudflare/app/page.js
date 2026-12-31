import Link from "next/link";
import Hero from "@/components/Hero";
import { NewsList, NoteList, VideoList } from "@/components/Lists";
import { getAnnouncements, getNotes, getVideos } from "@/lib/data";

const FEATURES = [
  ["/maths", "📐", "Maths Classes", "Chapter-wise, from basics to exam level.", "big"],
  ["/reasoning", "🧠", "Reasoning", "Videos and questions."],
  ["/exams", "🎯", "Competitive Exams", "SSC, Railway, UP Police, PET."],
  ["/notes", "📚", "Notes & PDF", "Read, download or print."],
  ["/tests", "📝", "Practice Tests", "Timer and instant answers."],
  ["/videos", "▶️", "Videos", "Free classes on YouTube."]
];

export default async function Home() {
  const [videos, notes, news] = await Promise.all([getVideos(3), getNotes(4), getAnnouncements(3)]);
  return (
    <>
      <Hero />
      <section className="alt"><div className="wrap">
        <h2>Everything in one place.</h2>
        <p className="sub">आपका Student Learning Portal. Classes, notes और tests — सब free.</p>
        <div className="bento">
          {FEATURES.map(([href, icon, title, text, big]) => (
            <Link key={href} href={href} className={"tile" + (big ? " big" : "")}><i>{icon}</i><div><h3>{title}</h3><p>{text}</p></div></Link>
          ))}
        </div>
      </div></section>

      <section><div className="wrap">
        <h2>Latest videos.</h2>
        <p className="sub">नई classes सबसे पहले यहाँ.</p>
        <VideoList videos={videos} />
        <p style={{ marginTop: 24 }}><Link className="btn ghost" href="/videos">All videos</Link></p>
      </div></section>

      <section className="alt"><div className="wrap">
        <h2>Latest notes.</h2>
        <p className="sub">Read on your phone or download the PDF.</p>
        <NoteList notes={notes} />
        <p style={{ marginTop: 24 }}><Link className="btn ghost" href="/notes">All notes</Link></p>
      </div></section>

      <section><div className="wrap">
        <h2>Announcements.</h2>
        <p className="sub">Updates from Prashant Sir.</p>
        <NewsList items={news} />
        <p><Link className="btn ghost" href="/contact">Contact &amp; updates</Link></p>
      </div></section>
    </>
  );
}
