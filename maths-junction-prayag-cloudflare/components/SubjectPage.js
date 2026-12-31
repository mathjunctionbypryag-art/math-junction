import { ChapterBrowser } from "./Browsers";
import { TestList } from "./Lists";
import { getNotes, getTests, getVideos } from "@/lib/data";

export default async function SubjectPage({ subject, title, sub }) {
  const [notes, videos, tests] = await Promise.all([getNotes(), getVideos(), getTests()]);
  const counts = {};
  for (const [k, list] of [["notes", notes], ["videos", videos], ["tests", tests]])
    for (const x of list) if (x.chapter) (counts[x.chapter] ||= {})[k] = (counts[x.chapter][k] || 0) + 1;
  const general = tests.filter((t) => t.subject === subject && !t.chapter);
  return (
    <section className="page"><div className="wrap">
      <h1 className="h">{title}</h1>
      <p className="sub">{sub}</p>
      <ChapterBrowser subject={subject} counts={counts} />
      {general.length > 0 && (<><h2 className="s">Mixed tests</h2><TestList tests={general} /></>)}
    </div></section>
  );
}
