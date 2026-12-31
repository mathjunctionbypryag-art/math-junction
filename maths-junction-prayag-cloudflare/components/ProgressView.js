"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { store } from "./TestRunner";

export default function ProgressView() {
  const [h, setH] = useState(null);
  useEffect(() => setH(store.get()), []);
  if (!h) return null;
  const p = h.map((x) => (x.s / x.t) * 100);
  const by = {};
  for (const x of h) { const g = (by[x.c] ||= { s: 0, t: 0 }); g.s += x.s; g.t += x.t; }
  const weak = Object.entries(by).map(([c, g]) => [c, Math.round((g.s / g.t) * 100)]).filter(([, v]) => v < 60).sort((a, b) => a[1] - b[1]);
  return (
    <>
      <div className="stats">
        <div className="stat"><b>{h.length}</b><span>Tests taken</span></div>
        <div className="stat"><b>{Math.round(Math.max(0, ...p))}%</b><span>Best score</span></div>
        <div className="stat"><b>{Math.round(p.reduce((a, b) => a + b, 0) / (p.length || 1))}%</b><span>Average</span></div>
      </div>
      <h2 className="s">Weak chapters</h2>
      {!h.length ? <p className="placeholder">Take a test to see which chapters need more practice.</p>
        : !weak.length ? <p className="placeholder">No weak chapters right now. Keep practising!</p>
        : <div className="chips">{weak.map(([c, v]) => <span key={c} className="chip">{c} · {v}%</span>)}</div>}
      <h2 className="s">History</h2>
      <div className="panel">
        <table>
          <thead><tr><th>Test</th><th>Score</th><th>Date</th></tr></thead>
          <tbody>
            {h.length ? h.map((x, i) => (
              <tr key={i}><td><Link href={`/test?id=${x.id}`}>{x.n}</Link></td><td>{x.s}/{x.t}</td><td>{new Date(x.d).toLocaleDateString("en-IN")}</td></tr>
            )) : <tr><td colSpan={3}>No tests yet. <Link href="/tests">Start one</Link>.</td></tr>}
          </tbody>
        </table>
        {h.length > 0 && (
          <button style={{ color: "var(--bad)", marginTop: 16 }} onClick={() => { if (confirm("Clear all your saved scores on this device?")) { store.set([]); setH([]); } }}>Clear history</button>
        )}
      </div>
    </>
  );
}
