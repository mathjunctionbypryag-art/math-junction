import "./home.css";
import Link from "next/link";
import { Fragment } from "react";
import Hero from "@/components/Hero";
import { HScroll, PageMotion, ScrollWords } from "@/components/Motion";
import { NewsList, NoteList, VideoList } from "@/components/Lists";
import { CHAPTERS, EXAMS, SUBJECTS, SUBJECT_ICON, slug } from "@/lib/chapters";
import { getAnnouncements, getNotes, getSettings, getVideos } from "@/lib/data";
import { safeUrl } from "@/lib/util";

const FEATURES = [
  ["/maths", "📐", "Maths Classes", "Chapter-wise, from basics to exam level.", "big"],
  ["/reasoning", "🧠", "Reasoning", "Videos and questions."],
  ["/exams", "🎯", "Competitive Exams", "SSC, Railway, UP Police, PET."],
  ["/notes", "📚", "Notes & PDF", "Read, download or print."],
  ["/tests", "📝", "Practice Tests", "Timer and instant answers."],
  ["/videos", "▶️", "Videos", "Free classes on YouTube."]
];

const STEPS = [
  ["c1", "π", "Learn", "हर chapter आसान भाषा में. Watch the class, then read the short notes.", "/maths", "Explore classes"],
  ["c2", "√", "Practice", "Timed tests with instant answers and a clear explanation for every question.", "/tests", "Start a free test"],
  ["c3", "∞", "Master", "See your scores, find your weak chapters, and practise them again.", "/progress", "See my progress"]
];

// If the page scripts never start, show everything instead of leaving blocks faded out.
const SAFETY = `if(!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('js')}setTimeout(function(){if(!window.__rv)document.documentElement.classList.remove('js')},4000)`;

export default async function Home() {
  const [videos, notes, news, s] = await Promise.all([getVideos(3), getNotes(4), getAnnouncements(3), getSettings()]);
  const whatsapp = safeUrl(s.whatsapp);
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SAFETY }} />
      <PageMotion />

      <div className="hero-wrap">
        <Hero />
        <span className="hint" aria-hidden="true">Scroll</span>
      </div>

      <ScrollWords text="Maths डर नहीं, आदत है. Small steps. Daily practice. Clear concepts. That is how every chapter becomes easy." />

      <section className="alt"><div className="wrap">
        <span className="kicker rv">Student Learning Portal</span>
        <h2 className="xl rv">Everything in one place.</h2>
        <p className="sub rv">Classes, notes और tests — सब free. No login needed.</p>
        <div className="bento">
          {FEATURES.map(([href, icon, title, text, big], i) => (
            <Link key={href} href={href} className={"tile rv" + (big ? " big" : "")} style={{ "--d": i % 3 }}><i>{icon}</i><div><h3>{title}</h3><p>{text}</p></div></Link>
          ))}
        </div>
      </div></section>

      <section className="stack"><div className="wrap">
        <span className="kicker rv">How it works</span>
        <h2 className="xl rv">Three steps.</h2>
        <p className="sub rv">Learn • Practice • Master</p>
        {STEPS.map(([cls, sym, title, text, href, cta], i) => (
          <div key={title} className={"scard " + cls} style={{ "--i": i }}>
            <i className="sym" aria-hidden="true">{sym}</i>
            <b className="num">0{i + 1} / 03</b>
            <div>
              <h3>{title}.</h3>
              <p>{text}</p>
              <Link className="go" href={href}>{cta} →</Link>
            </div>
          </div>
        ))}
      </div></section>

      <div className="band" aria-hidden="true">
        <div>{[0, 1].map((k) => <Fragment key={k}>Learn<b>•</b>Practice<b>•</b>Master<b>•</b>सीखो<b>•</b>अभ्यास<b>•</b>महारत<b>•</b></Fragment>)}</div>
      </div>

      <HScroll head={<>
        <span className="kicker">Chapters</span>
        <h2 className="xl">{CHAPTERS.length} chapters. One by one.</h2>
        <p className="sub">Each chapter has a class, short notes and a test.</p>
      </>}>
        {CHAPTERS.map((c, i) => (
          <Link key={c.name} className="hcard" href={`/chapter?c=${slug(c.name)}`}>
            <div><span className="n">{String(i + 1).padStart(2, "0")}</span></div>
            <div>
              <small>{SUBJECT_ICON[c.s]} {SUBJECTS[c.s]}</small>
              <h3>{c.name}</h3>
              <p className="tip">{c.tips[0]}</p>
            </div>
          </Link>
        ))}
        <Link className="hcard end" href="/maths"><h3>See all chapters →</h3></Link>
      </HScroll>

      <section><div className="wrap">
        <span className="kicker rv">Competitive exams</span>
        <h2 className="xl rv">Your exam. Your plan.</h2>
        <p className="sub rv">Pick your exam to see which chapters to study first.</p>
        <div className="rows rv">
          {Object.entries(EXAMS).map(([name, list]) => (
            <Link key={name} href="/exams">{name}<span>{list.length} chapters to start →</span></Link>
          ))}
        </div>
      </div></section>

      <section className="alt"><div className="wrap">
        <span className="kicker rv">New</span>
        <h2 className="xl rv">Latest videos.</h2>
        <p className="sub rv">नई classes सबसे पहले यहाँ.</p>
        <div className="rv"><VideoList videos={videos} /></div>
        <p style={{ marginTop: 24 }}><Link className="btn ghost" href="/videos">All videos</Link></p>
      </div></section>

      <section><div className="wrap">
        <span className="kicker rv">Notes &amp; PDF</span>
        <h2 className="xl rv">Latest notes.</h2>
        <p className="sub rv">Read on your phone or download the PDF.</p>
        <div className="rv"><NoteList notes={notes} /></div>
        <p style={{ marginTop: 24 }}><Link className="btn ghost" href="/notes">All notes</Link></p>
      </div></section>

      <section className="alt"><div className="wrap">
        <span className="kicker rv">Updates</span>
        <h2 className="xl rv">Announcements.</h2>
        <p className="sub rv">Updates from Prashant Sir.</p>
        <div className="rv"><NewsList items={news} /></div>
        <p><Link className="btn ghost" href="/contact">Contact &amp; updates</Link></p>
      </div></section>

      <section className="cta">
        <span className="kicker rv">Free. No login.</span>
        <h2 className="xl rv">आज से <span className="grad">शुरू करें.</span></h2>
        <p className="sub rv" style={{ margin: "0 auto 34px" }}>One test takes only a few minutes. Start with any chapter.</p>
        <p className="rv">
          <Link className="btn" href="/tests">Start a free test</Link>
          {whatsapp ? <a className="btn ghost" href={whatsapp} target="_blank" rel="noopener noreferrer">Join WhatsApp</a> : <Link className="btn ghost" href="/contact">Contact &amp; updates</Link>}
        </p>
      </section>
    </>
  );
}
