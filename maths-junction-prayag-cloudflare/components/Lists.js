import Link from "next/link";
import Video from "./Video";
import { SUBJECTS } from "@/lib/chapters";
import { fileUrl, fmtDate } from "@/lib/util";

const tag = (x) => [SUBJECTS[x.subject], x.chapter, x.exam].filter(Boolean).join(" · ");
export const Empty = ({ children = "Nothing added yet." }) => <p className="placeholder">{children}</p>;

export function NoteList({ notes }) {
  if (!notes.length) return <Empty>No notes added yet.</Empty>;
  return (
    <div className="grid">
      {notes.map((n) => {
        const u = fileUrl(n.file_path);
        return (
          <div className="ch" key={n.id}>
            <small>📚 {tag(n)}</small>
            <h3>{n.title}</h3>
            <small>PDF{n.file_size ? ` · ${n.file_size < 1048576 ? Math.max(1, Math.round(n.file_size / 1024)) + " KB" : (n.file_size / 1048576).toFixed(1) + " MB"}` : ""} · {fmtDate(n.created_at)}</small>
            <div className="acts">
              <a href={u} target="_blank" rel="noopener noreferrer">Preview</a>
              <a href={`${u}&download=1`}>Download</a>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function VideoList({ videos }) {
  if (!videos.length) return <Empty>No videos added yet.</Empty>;
  return <div className="grid">{videos.map((v) => <Video key={v.id} url={v.url} title={v.title} meta={tag(v)} />)}</div>;
}

export function TestList({ tests }) {
  if (!tests.length) return <Empty>No tests added yet.</Empty>;
  return (
    <div className="grid">
      {tests.map((t) => (
        <Link className="ch" key={t.id} href={`/test?id=${t.id}`}>
          <small>📝 {tag(t)}</small>
          <h3>{t.title}</h3>
          <small>{t.count} questions · {t.minutes} min</small>
          <div className="acts"><span style={{ color: "var(--link)" }}>Start test →</span></div>
        </Link>
      ))}
    </div>
  );
}

export function NewsList({ items }) {
  if (!items.length) return <Empty>No announcements yet.</Empty>;
  return items.map((a) => (
    <div className="news" key={a.id}><small>{fmtDate(a.created_at)}</small><h3>{a.title}</h3><p>{a.body}</p></div>
  ));
}
