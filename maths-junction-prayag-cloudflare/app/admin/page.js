"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { CHAPTERS, EXAMS, SUBJECTS } from "@/lib/chapters";
import { fileUrl, fmtDate, YT_RE } from "@/lib/util";

/* ---------- talking to the server ---------- */
const NET = "No internet connection. Check your network and try again.";
async function api(path, method = "GET", body) {
  let r;
  try {
    r = await fetch("/api/admin/" + path, {
      method, credentials: "same-origin",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (e) {
    throw new Error(NET);
  }
  let j = {};
  try { j = await r.json(); } catch (e) {}
  if (r.status === 401 && path !== "login") window.dispatchEvent(new Event("mjp-signed-out"));
  if (!r.ok) throw new Error(j.error || `Something went wrong (${r.status}). Please try again.`);
  return j;
}

// Upload with a progress percentage.
function upload(kind, file, onProgress) {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open("POST", "/api/admin/upload?kind=" + kind);
    x.setRequestHeader("Content-Type", file.type);
    x.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    x.onload = () => {
      let j = {};
      try { j = JSON.parse(x.responseText); } catch (e) {}
      if (x.status === 401) window.dispatchEvent(new Event("mjp-signed-out"));
      if (x.status < 300 && j.path) resolve(j);
      else reject(new Error(j.error || `Upload failed (${x.status}).`));
    };
    x.onerror = () => reject(new Error(NET));
    x.send(file);
  });
}

/* ---------- form field definitions ---------- */
const SUBJECT_F = { name: "subject", label: "Subject", type: "select", opts: Object.entries(SUBJECTS) };
const CHAPTER_F = { name: "chapter", label: "Chapter", type: "chapter", optional: true };
const EXAM_F = { name: "exam", label: "Exam (optional)", type: "select", optional: true, opts: [["", "— None —"], ...Object.keys(EXAMS).map((e) => [e, e])] };
const SECTIONS = {
  notes: {
    t: "📚 Notes", table: "notes", submit: "Upload and publish",
    fields: [{ name: "title", label: "Title" }, SUBJECT_F, CHAPTER_F, EXAM_F, { name: "file", label: "PDF file (max 10 MB)", type: "file" }]
  },
  videos: {
    t: "▶️ Videos", table: "videos", submit: "Add and publish",
    fields: [{ name: "title", label: "Title" }, SUBJECT_F, CHAPTER_F, EXAM_F, { name: "url", label: "YouTube link", type: "url" }]
  },
  tests: {
    t: "📝 Tests", table: "tests", submit: "Create test", defaults: { minutes: 8 },
    hint: "A new test stays hidden. Add its questions, then press Publish.",
    fields: [{ name: "title", label: "Test name" }, SUBJECT_F, CHAPTER_F, EXAM_F, { name: "minutes", label: "Time (minutes)", type: "number" }]
  },
  announcements: {
    t: "🔔 Announcements", table: "announcements", submit: "Post",
    fields: [{ name: "title", label: "Headline" }, { name: "body", label: "Message", type: "area" }]
  }
};
const QUESTIONS = {
  table: "questions", submit: "Add question",
  fields: [
    { name: "question", label: "Question", type: "area" },
    { name: "a", label: "Option A" }, { name: "b", label: "Option B" }, { name: "c", label: "Option C" }, { name: "d", label: "Option D" },
    { name: "answer", label: "Correct option", type: "select", number: true, opts: [["0", "A"], ["1", "B"], ["2", "C"], ["3", "D"]] },
    { name: "explanation", label: "Explanation", type: "area", optional: true }
  ]
};

function Field({ f, value, onChange, subject, fileRef, onFile }) {
  const id = "f-" + f.name;
  let input;
  if (f.type === "select")
    input = <select id={id} value={value ?? ""} onChange={(e) => onChange(e.target.value)}>{f.opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>;
  else if (f.type === "chapter")
    input = (
      <select id={id} value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
        <option value="">— None —</option>
        {CHAPTERS.filter((c) => subject === "exams" || !subject || c.s === subject).map((c) => <option key={c.name}>{c.name}</option>)}
      </select>
    );
  else if (f.type === "area") input = <textarea id={id} rows={3} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
  else if (f.type === "file") input = <input id={id} ref={fileRef} type="file" accept="application/pdf" onChange={(e) => onFile(e.target.files[0] || null)} />;
  else input = <input id={id} type={f.type || "text"} inputMode={f.type === "number" ? "numeric" : undefined} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
  return (<><label htmlFor={id}>{f.label}</label>{input}</>);
}

/* ---------- add / edit / publish / delete for one table ---------- */
function Manager({ cfg, filter, onQuestions }) {
  const { table, fields } = cfg;
  const hasFile = fields.some((f) => f.type === "file");
  const blank = () => Object.fromEntries(fields.filter((f) => f.type !== "file").map((f) => [f.name, cfg.defaults?.[f.name] ?? (f.type === "select" ? f.opts[0][0] : "")]));
  const [rows, setRows] = useState(null);
  const [f, setF] = useState(blank);
  const [file, setFile] = useState(null);
  const [editId, setEditId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [pct, setPct] = useState(null);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const fileRef = useRef(null);
  const query = filter ? "&" + new URLSearchParams(filter) : "";
  const item = (id) => `items?table=${table}&id=${id}`;

  const load = useCallback(async () => {
    try { setRows((await api(`items?table=${table}${query}`)).rows); } catch (e) { setErr(e.message); }
  }, [table, query]);
  useEffect(() => { load(); }, [load]);

  function reset() {
    setF(blank());
    setFile(null);
    setEditId(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function submit(e) {
    e.preventDefault();
    setErr(""); setOk("");
    const row = {};
    for (const fd of fields) {
      if (fd.type === "file") continue;
      let v = typeof f[fd.name] === "string" ? f[fd.name].trim() : f[fd.name];
      if (!fd.optional && (v === "" || v == null)) return setErr(`Please fill in "${fd.label}".`);
      if (v === "") v = null;
      if (v != null && (fd.type === "number" || fd.number)) v = Number(v);
      row[fd.name] = v;
    }
    if ("url" in row && !YT_RE.test(row.url)) return setErr("Paste a YouTube link starting with https://");
    if ("minutes" in row && !(Number.isInteger(row.minutes) && row.minutes >= 1 && row.minutes <= 180)) return setErr("Time must be a whole number between 1 and 180 minutes.");
    if (hasFile) {
      if (!file && !editId) return setErr("Choose a PDF file.");
      if (file && (file.type !== "application/pdf" || file.size > 10485760)) return setErr("Choose a PDF up to 10 MB.");
    }
    setBusy(true);
    let newPath = null;
    try {
      if (hasFile && file) {
        setPct(0);
        const up = await upload("notes", file, setPct);
        newPath = row.file_path = up.path;
        row.file_size = up.size;
      }
      if (editId) await api(item(editId), "PATCH", row);
      else await api(`items?table=${table}`, "POST", { ...row, ...(filter || {}) });
      setOk(editId ? "Changes saved." : "Added.");
      reset();
      load();
    } catch (e2) {
      if (newPath) api("upload?path=" + encodeURIComponent(newPath), "DELETE").catch(() => {});
      setErr(e2.message);
    } finally {
      setBusy(false);
      setPct(null);
    }
  }

  function edit(r) {
    setEditId(r.id);
    setF(Object.fromEntries(fields.filter((x) => x.type !== "file").map((x) => [x.name, r[x.name] == null ? "" : String(r[x.name])])));
    setErr(""); setOk("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function toggle(r) {
    setErr(""); setOk("");
    try { await api(item(r.id), "PATCH", { published: !r.published }); load(); } catch (e) { setErr(e.message); }
  }
  async function del(r) {
    if (!confirm(`Delete "${r.title || r.question}"? This cannot be undone.`)) return;
    setErr(""); setOk("");
    try {
      await api(item(r.id), "DELETE");
      if (editId === r.id) reset();
      setOk("Deleted.");
      load();
    } catch (e) { setErr(e.message); }
  }

  const meta = (r) =>
    [
      SUBJECTS[r.subject], r.chapter, r.exam,
      r.minutes && r.minutes + " min",
      "count" in r && r.count + " questions",
      r.answer != null && "Answer " + "ABCD"[r.answer],
      r.body,
      "published" in r && (r.published ? "Published" : "Hidden")
    ].filter(Boolean).join(" · ");

  return (
    <>
      <form className="card" onSubmit={submit}>
        <h3>{editId ? "Edit" : "Add new"}</h3>
        {cfg.hint && <p className="note" style={{ margin: 0 }}>{cfg.hint}</p>}
        {fields.map((fd) => (
          <Field key={fd.name} f={fd.type === "file" && editId ? { ...fd, label: "Replace PDF (optional, max 10 MB)" } : fd}
            value={f[fd.name]} subject={f.subject} fileRef={fileRef} onFile={setFile}
            onChange={(v) => setF((s) => ({ ...s, [fd.name]: v, ...(fd.name === "subject" ? { chapter: "" } : {}) }))} />
        ))}
        {pct != null && (<><div className="bar" style={{ margin: "16px 0 4px" }}><span style={{ width: pct + "%" }} /></div><small>Uploading… {pct}%</small></>)}
        {err && <p className="msg bad" role="alert">{err}</p>}
        {ok && <p className="msg ok" role="status">{ok}</p>}
        <button className="btn" disabled={busy}>{busy ? "Please wait…" : editId ? "Save changes" : cfg.submit}</button>
        {editId && <button type="button" className="btn ghost" onClick={reset}>Cancel</button>}
      </form>
      <div className="card">
        {rows == null ? "Loading…" : rows.length === 0 ? "Nothing added yet." : rows.map((r) => (
          <div className="item" key={r.id}>
            <div>{r.title || r.question}<small>{meta(r)}</small></div>
            {(r.file_path || r.url) && <a href={r.url || fileUrl(r.file_path)} target="_blank" rel="noopener noreferrer">Open</a>}
            {onQuestions && <button onClick={() => onQuestions(r)}>Questions</button>}
            <button onClick={() => edit(r)}>Edit</button>
            {"published" in r && <button onClick={() => toggle(r)}>{r.published ? "Hide" : "Publish"}</button>}
            <button className="del" onClick={() => del(r)}>Delete</button>
          </div>
        ))}
      </div>
    </>
  );
}

function Tests() {
  const [test, setTest] = useState(null);
  if (!test) return <Manager cfg={SECTIONS.tests} onQuestions={setTest} />;
  return (
    <>
      <p style={{ marginBottom: 16 }}><button className="btn ghost" onClick={() => setTest(null)}>← All tests</button></p>
      <div className="card"><h3>{test.title}</h3><p className="note" style={{ margin: 0 }}>{test.minutes} minutes · {test.published ? "Published" : "Hidden: go back and press Publish when the questions are ready"}</p></div>
      <Manager cfg={QUESTIONS} filter={{ test_id: test.id }} />
    </>
  );
}

function Dashboard({ go }) {
  const [n, setN] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => api("counts").then(setN).catch((e) => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  async function seed() {
    setBusy(true); setErr("");
    try { await api("seed", "POST"); await load(); } catch (e) { setErr(e.message); }
    setBusy(false);
  }
  const tiles = [...Object.entries(SECTIONS).map(([k, v]) => [k, v.t]), ["enquiries", "✉️ Enquiries"]];
  return (
    <>
      <div className="astats">
        {tiles.map(([k, t]) => (
          <button key={k} className="card" style={{ textAlign: "left", marginBottom: 0 }} onClick={() => go(k)}><b>{n ? n[k] : "–"}</b>{t}</button>
        ))}
      </div>
      {err && <p className="msg bad" role="alert">{err}</p>}
      {n && n.tests === 0 && (
        <div className="card" style={{ marginTop: 16 }}>
          <h3>Start with sample tests?</h3>
          <p className="note" style={{ margin: 0 }}>Adds three ready practice tests (Maths, Reasoning, Exam Mix). You can edit or delete them later.</p>
          <button className="btn" disabled={busy} onClick={seed}>{busy ? "Adding…" : "Add 3 sample tests"}</button>
        </div>
      )}
    </>
  );
}

function Enquiries() {
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState("");
  const load = useCallback(async () => {
    try { setRows((await api("items?table=enquiries")).rows); } catch (e) { setErr(e.message); }
  }, []);
  useEffect(() => { load(); }, [load]);
  async function del(r) {
    if (!confirm(`Delete the enquiry from "${r.name}"?`)) return;
    try { await api("items?table=enquiries&id=" + r.id, "DELETE"); load(); } catch (e) { setErr(e.message); }
  }
  return (
    <div className="card">
      {err && <p className="msg bad" role="alert">{err}</p>}
      {rows == null ? "Loading…" : rows.length === 0 ? "No enquiries yet." : rows.map((r) => (
        <div className="item" key={r.id}>
          <div>{r.name} · {r.phone}<small className="pre">{r.message}</small><small>{fmtDate(r.created_at)}</small></div>
          <button className="del" onClick={() => del(r)}>Delete</button>
        </div>
      ))}
    </div>
  );
}

function Settings() {
  const [s, setS] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const [pct, setPct] = useState(null);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const photoRef = useRef(null);
  useEffect(() => { api("settings").then((j) => setS(j.row)).catch((e) => setErr(e.message)); }, []);
  if (!s) return <div className="card">{err || "Loading…"}</div>;
  const set = (k) => (e) => setS({ ...s, [k]: e.target.value });
  async function save(e) {
    e.preventDefault();
    setErr(""); setOk("");
    for (const k of ["youtube", "whatsapp", "telegram"]) if ((s[k] || "").trim() && !/^https:\/\//.test(s[k].trim())) return setErr("Links must start with https://");
    if (photo && (!/^image\/(jpeg|png|webp)$/.test(photo.type) || photo.size > 2097152)) return setErr("Choose a JPG, PNG or WebP photo up to 2 MB.");
    setBusy(true);
    try {
      const row = { ...s };
      if (photo) {
        setPct(0);
        row.photo_path = (await upload("site", photo, setPct)).path;
      }
      setS((await api("settings", "PUT", row)).row);
      setPhoto(null);
      if (photoRef.current) photoRef.current.value = "";
      setOk("Saved.");
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setBusy(false); setPct(null);
    }
  }
  return (
    <form className="card" onSubmit={save}>
      <label htmlFor="s-yt">YouTube channel link</label><input id="s-yt" type="url" value={s.youtube || ""} onChange={set("youtube")} />
      <label htmlFor="s-wa">WhatsApp group or channel link</label><input id="s-wa" type="url" value={s.whatsapp || ""} onChange={set("whatsapp")} />
      <label htmlFor="s-tg">Telegram link</label><input id="s-tg" type="url" value={s.telegram || ""} onChange={set("telegram")} />
      <label htmlFor="s-ab">Introduction of Prashant Sir</label><textarea id="s-ab" rows={4} value={s.about || ""} onChange={set("about")} />
      <label htmlFor="s-ap">Teaching approach</label><textarea id="s-ap" rows={4} value={s.approach || ""} onChange={set("approach")} />
      <label htmlFor="s-ph">Teacher photo (JPG, PNG or WebP, max 2 MB)</label>
      {s.photo_path && <img src={fileUrl(s.photo_path)} alt="Current photo" style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover", display: "block", marginBottom: 8 }} />}
      <input id="s-ph" ref={photoRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setPhoto(e.target.files[0] || null)} />
      {pct != null && (<><div className="bar" style={{ margin: "16px 0 4px" }}><span style={{ width: pct + "%" }} /></div><small>Uploading… {pct}%</small></>)}
      {err && <p className="msg bad" role="alert">{err}</p>}
      {ok && <p className="msg ok" role="status">{ok}</p>}
      <button className="btn" disabled={busy}>{busy ? "Please wait…" : "Save"}</button>
    </form>
  );
}

function Login({ onDone }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function go(e) {
    e.preventDefault();
    setErr(""); setBusy(true);
    try { await api("login", "POST", { email, password }); onDone(); } catch (e2) { setErr(e2.message); }
    setBusy(false);
  }
  return (
    <div className="login">
      <form onSubmit={go}>
        <h1>📐 MJP Admin</h1>
        <p className="mut">Sign in to manage the website.</p>
        <label htmlFor="l-e">Email</label><input id="l-e" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="l-p">Password</label><input id="l-p" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {err && <p className="msg bad" role="alert">{err}</p>}
        <button className="btn" style={{ marginTop: 20 }} disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  );
}

export default function Admin() {
  const [state, setState] = useState("loading"); // loading | setup | out | in | error
  const [page, setPage] = useState("home");

  useEffect(() => {
    api("login").then((j) => setState(!j.configured ? "setup" : j.admin ? "in" : "out")).catch(() => setState("error"));
    const out = () => setState("out");
    window.addEventListener("mjp-signed-out", out);
    return () => window.removeEventListener("mjp-signed-out", out);
  }, []);

  if (state === "loading") return <div className="login"><p className="mut">Loading…</p></div>;
  if (state === "error") return <div className="login"><form><h1>Cannot connect</h1><p className="mut">Check your internet and reload the page.</p></form></div>;
  if (state === "setup")
    return <div className="login"><form><h1>Setup needed</h1><p className="mut">Add the two secrets ADMIN_EMAIL and ADMIN_PASSWORD (at least 8 characters) in Cloudflare. See README.md, step 6.</p></form></div>;
  if (state !== "in") return <Login onDone={() => setState("in")} />;

  const all = { home: "🏠 Dashboard", ...Object.fromEntries(Object.entries(SECTIONS).map(([k, v]) => [k, v.t])), enquiries: "✉️ Enquiries", settings: "⚙️ Settings" };
  return (
    <div className="admin">
      <aside>
        <b>📐 MJP Admin</b>
        {Object.entries(all).map(([k, t]) => <button key={k} className={k === page ? "on" : ""} onClick={() => setPage(k)}>{t}</button>)}
        <hr />
        <a href="/" target="_blank" rel="noopener">↗ View website</a>
        <button onClick={() => api("login", "DELETE").finally(() => setState("out"))}>Sign out</button>
      </aside>
      <main>
        <h1>{all[page]}</h1>
        <p className="note">Changes appear on the student website straight away.</p>
        {page === "home" ? <Dashboard go={setPage} />
          : page === "tests" ? <Tests />
          : page === "enquiries" ? <Enquiries />
          : page === "settings" ? <Settings />
          : <Manager key={page} cfg={SECTIONS[page]} />}
      </main>
    </div>
  );
}
