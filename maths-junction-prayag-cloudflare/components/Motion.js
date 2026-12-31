"use client";
import { useEffect, useLayoutEffect, useRef } from "react";

// Scroll effects for the home page. Plain JavaScript, no libraries.
// Everything stays readable with JavaScript off or when the phone asks for reduced motion.
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v) => Math.min(1, Math.max(0, v));

// Runs fn on scroll and resize, at most once per frame.
function onScroll(fn) {
  let raf = 0;
  const run = () => { raf = 0; fn(); };
  const ask = () => { if (!raf) raf = requestAnimationFrame(run); };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  fn();
  return () => { cancelAnimationFrame(raf); removeEventListener("scroll", ask); removeEventListener("resize", ask); };
}

/* Thin progress line at the top, fade-in of .rv blocks, and a dark top bar while a black section is behind it */
// On inner pages (auto), blocks that start below the screen are picked up automatically.
const AUTO = ".page .grid > *, .page .panel, .page h2.s, .page .stat, .page .news, .page .placeholder, main section.alt .wrap > *, .site > .cta > *";
const DARK = ".hero, .words, .hs, .cta, .page > .wrap > p:first-child, .page h1.h, .page h1.h + .sub, .page .about";

export function PageMotion({ auto }) {
  const bar = useRef(null);
  useIso(() => {
    const root = document.documentElement;
    window.__rv = 1;
    if (!still()) root.classList.add("js");
    if (auto && !still()) {
      [...document.querySelectorAll(AUTO)].forEach((el, i) => {
        if (el.getBoundingClientRect().top > innerHeight * 0.92) { el.classList.add("rv"); el.style.setProperty("--d", i % 3); }
      });
    }
    const timers = [];
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
        // on inner pages, hand the block back to its normal styles once it has arrived (keeps hover effects working)
        if (auto) timers.push(setTimeout(() => e.target.classList.remove("rv", "in"), 1400));
      }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    document.querySelectorAll(".rv").forEach((el) => io.observe(el));
    const darks = [...document.querySelectorAll(DARK)];
    const off = onScroll(() => {
      const max = root.scrollHeight - innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? clamp(scrollY / max) : 0})`;
      root.classList.toggle("nav-dark", darks.some((d) => { const r = d.getBoundingClientRect(); return r.top <= 30 && r.bottom > 30; }));
    });
    return () => {
      off(); io.disconnect(); timers.forEach(clearTimeout); root.classList.remove("js", "nav-dark");
      if (auto) document.querySelectorAll(".rv").forEach((el) => el.classList.remove("rv", "in"));
    };
  }, []);
  return <div className="progress" ref={bar} aria-hidden="true" />;
}

/* A big sentence that lights up word by word as you scroll */
export function ScrollWords({ text }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current, words = [...el.querySelectorAll(".w")];
    if (still()) return;
    return onScroll(() => {
      const r = el.getBoundingClientRect(), total = r.height - innerHeight;
      const n = clamp((-r.top + innerHeight * 0.35) / (total + innerHeight * 0.35)) * (words.length + 2);
      words.forEach((w, i) => { w.style.opacity = Math.min(1, Math.max(0.14, n - i)); });
    });
  }, []);
  return (
    <section className="words" ref={ref}>
      <div className="words-in">
        <p>{text.split(" ").map((w, i) => <span className="w" key={i}>{w} </span>)}</p>
      </div>
    </section>
  );
}

/* A row of cards that moves sideways while you scroll down */
export function HScroll({ head, children }) {
  const sec = useRef(null), track = useRef(null);
  useEffect(() => {
    const s = sec.current, t = track.current;
    if (still()) return;
    s.classList.add("pin");
    let max = 0;
    // 0.6 = the cards move a little faster than the finger, so the section does not feel too long
    const measure = () => { max = Math.max(0, t.scrollWidth - innerWidth); s.style.height = `${innerHeight + max * 0.6}px`; };
    measure();
    const off = onScroll(() => {
      const total = s.offsetHeight - innerHeight;
      const p = total > 0 ? clamp(-s.getBoundingClientRect().top / total) : 0;
      t.style.transform = `translate3d(${-p * max}px,0,0)`;
    });
    addEventListener("resize", measure);
    return () => { off(); removeEventListener("resize", measure); s.classList.remove("pin"); s.style.height = ""; t.style.transform = ""; };
  }, []);
  return (
    <section className="hs" ref={sec}>
      <div className="hs-in">
        <div className="hs-head">{head}</div>
        <div className="hs-track" ref={track}>{children}</div>
      </div>
    </section>
  );
}
