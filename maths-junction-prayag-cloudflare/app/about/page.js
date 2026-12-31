import Link from "next/link";
import { getSettings } from "@/lib/data";
import { fileUrl } from "@/lib/util";

export const metadata = { title: "About Prashant Sir" };
export default async function Page() {
  const s = await getSettings();
  return (
    <section className="page"><div className="wrap">
      <div className="about">
        {s.photo_path ? <img className="avatar" src={fileUrl(s.photo_path)} alt="Prashant Sir" width="160" height="160" /> : <div className="avatar" aria-label="Photo placeholder">PS</div>}
        <div style={{ flex: 1, minWidth: 260 }}>
          <h1 className="h">Prashant Sir.</h1>
          <p className="sub" style={{ marginBottom: 0 }}>Maths और Reasoning को आसान भाषा में समझाना — यही Maths Junction Prayag का लक्ष्य है.</p>
        </div>
      </div>
      <h2 className="s">Introduction</h2>
      {s.about ? <p className="pre" style={{ maxWidth: 720 }}>{s.about}</p> : <p className="placeholder">[Placeholder] The teacher's introduction will appear here. Add it in Admin → Settings.</p>}
      <h2 className="s">Teaching approach</h2>
      {s.approach ? <p className="pre" style={{ maxWidth: 720 }}>{s.approach}</p> : <p className="placeholder">[Placeholder] The teaching approach will appear here. Add it in Admin → Settings.</p>}
      <p style={{ marginTop: 32 }}><Link className="btn" href="/contact">Contact &amp; updates</Link></p>
    </div></section>
  );
}
