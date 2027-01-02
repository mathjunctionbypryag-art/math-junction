"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS = [
  ["/", "Home", "🏠"], ["/learn", "Study", "📖"], ["/maths", "Maths", "📐"], ["/reasoning", "Reasoning", "🧠"], ["/exams", "Exams", "🎯"],
  ["/notes", "Notes", "📚"], ["/tests", "Tests", "📝"], ["/videos", "Videos", "▶️"], ["/progress", "Progress", "📊"],
  ["/about", "About", "👨‍🏫"], ["/contact", "Contact", "🔔"]
];
const TABS = ["/", "/learn", "/tests", "/notes"];

export default function Nav() {
  const path = usePathname();
  const [more, setMore] = useState(false);
  useEffect(() => setMore(false), [path]);
  const on = (h) => (h === "/" ? path === "/" : path.startsWith(h));
  const theme = () => {
    const r = document.documentElement;
    r.dataset.theme = r.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.mjpTheme = r.dataset.theme; } catch (e) {}
  };
  return (
    <>
      <nav className="top" aria-label="Main">
        <div className="nav">
          <Link className="brand" href="/"><img src="/icon-192.png" alt="" width="30" height="30" />Maths Junction Prayag</Link>
          {LINKS.map(([h, t]) => <Link key={h} href={h} className={"l" + (on(h) ? " on" : "")}>{t}</Link>)}
          <button onClick={theme} aria-label="Switch light or dark mode">🌓</button>
        </div>
      </nav>
      {more && (
        <div className="sheet">
          {LINKS.filter(([h]) => !TABS.includes(h)).map(([h, t, i]) => <Link key={h} href={h}><span>{i}</span>{t}</Link>)}
        </div>
      )}
      <div className="tabs">
        {LINKS.filter(([h]) => TABS.includes(h)).map(([h, t, i]) => (
          <Link key={h} href={h} className={on(h) && !more ? "on" : ""}><span>{i}</span>{t}</Link>
        ))}
        <button onClick={() => setMore(!more)} aria-expanded={more} className={more ? "on" : ""}><span>☰</span>More</button>
      </div>
    </>
  );
}
