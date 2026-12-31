import { ExamBrowser } from "@/components/Browsers";
import { getNotes, getTests, getVideos } from "@/lib/data";

export const metadata = { title: "Competitive Exams" };
export default async function Page() {
  const [notes, videos, tests] = await Promise.all([getNotes(), getVideos(), getTests()]);
  return (
    <section className="page"><div className="wrap">
      <h1 className="h">Your exam. Your plan.</h1>
      <p className="sub">Choose an exam to see which chapters to study and which tests to take.</p>
      <ExamBrowser notes={notes} videos={videos} tests={tests} />
    </div></section>
  );
}
