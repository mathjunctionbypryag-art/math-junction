import { NotesBrowser } from "@/components/Browsers";
import { getNotes } from "@/lib/data";

export const metadata = { title: "Notes & PDF" };
export default async function Page() {
  return (
    <section className="page"><div className="wrap">
      <h1 className="h">Notes &amp; PDF.</h1>
      <p className="sub">Filter by subject and chapter. Preview on your phone or download.</p>
      <NotesBrowser notes={await getNotes()} />
    </div></section>
  );
}
