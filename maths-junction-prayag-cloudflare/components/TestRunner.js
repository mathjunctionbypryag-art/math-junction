"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export const store = {
  get() { try { return JSON.parse(localStorage.getItem("mjp-progress") || "[]"); } catch (e) { return []; } },
  set(v) { try { localStorage.setItem("mjp-progress", JSON.stringify(v)); } catch (e) {} }
};

export default function TestRunner({ test }) {
  const Q = test.questions;
  const [phase, setPhase] = useState("intro"); // intro | run | done
  const [i, setI] = useState(0);
  const [a, setA] = useState([]);
  const [left, setLeft] = useState(test.minutes * 60);
  const [timeUp, setTimeUp] = useState(false);
  const end = useRef(0);
  const top = useRef(null);

  function finish(up) {
    const score = Q.filter((q, k) => a[k] === q.answer).length;
    store.set([{ id: test.id, n: test.title, c: test.chapter || test.exam || test.title, s: score, t: Q.length, d: Date.now() }, ...store.get()].slice(0, 50));
    setTimeUp(Boolean(up));
    setPhase("done");
    top.current?.scrollIntoView();
  }
  useEffect(() => {
    if (phase !== "run") return;
    const h = setInterval(() => {
      const s = Math.max(0, Math.ceil((end.current - Date.now()) / 1000));
      setLeft(s);
      if (s <= 0) finish(true);
    }, 500);
    return () => clearInterval(h);
  }); // re-created each render so finish() always sees the latest answers

  function start() {
    end.current = Date.now() + test.minutes * 60000;
    setA([]); setI(0); setLeft(test.minutes * 60); setPhase("run");
  }
  const clock = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");

  if (!Q.length) return <div className="panel"><p>Questions for this test are coming soon.</p></div>;

  if (phase === "intro")
    return (
      <div className="panel" ref={top}>
        <h3>{test.title}</h3>
        <p className="mut" style={{ margin: "8px 0 20px" }}>{Q.length} questions · {test.minutes} minutes · no negative marking</p>
        <button className="btn" onClick={start}>Start test</button>
      </div>
    );

  if (phase === "run") {
    const q = Q[i];
    return (
      <div className="panel" ref={top}>
        <div className="row"><b>Question {i + 1} of {Q.length}</b><span aria-live="off">⏱ {clock}</span></div>
        <div className="bar"><span style={{ width: ((i + 1) / Q.length) * 100 + "%" }} /></div>
        <h3 className="pre">{q.question}</h3>
        {["a", "b", "c", "d"].map((k, n) => (
          <button key={k} className={"opt" + (a[i] === n ? " sel" : "")} aria-pressed={a[i] === n}
            onClick={() => setA((s) => { const c = [...s]; c[i] = n; return c; })}>{q[k]}</button>
        ))}
        <div className="row" style={{ marginTop: 16 }}>
          <button className="btn ghost" style={{ visibility: i ? "visible" : "hidden" }} onClick={() => setI(i - 1)}>Previous</button>
          {i < Q.length - 1 ? <button className="btn" onClick={() => setI(i + 1)}>Next</button> : <button className="btn" onClick={() => finish(false)}>Submit</button>}
        </div>
      </div>
    );
  }

  const score = Q.filter((q, k) => a[k] === q.answer).length, pct = score / Q.length;
  return (
    <div className="panel" ref={top}>
      {timeUp && <p className="msg bad">Time is up.</p>}
      <h2>{score} / {Q.length}</h2>
      <p className="sub">{pct >= 0.75 ? "बहुत बढ़िया! 🎉" : pct >= 0.5 ? "Good. Revise the wrong ones." : "Read the notes and try again."}</p>
      {Q.map((q, k) => (
        <div key={q.id} style={{ margin: "24px 0" }}>
          <b className="pre">{k + 1}. {q.question}</b>
          {["a", "b", "c", "d"].map((o, n) =>
            n === q.answer ? <div key={o} className="opt ok">✓ {q[o]}</div> : n === a[k] ? <div key={o} className="opt bad">✗ {q[o]}</div> : null
          )}
          <small className="mut pre">{a[k] === undefined ? "Not answered. " : ""}{q.explanation}</small>
        </div>
      ))}
      <button className="btn" onClick={() => { setPhase("intro"); top.current?.scrollIntoView(); }}>Try again</button>
      <Link className="btn ghost" href="/progress">My progress</Link>
    </div>
  );
}
