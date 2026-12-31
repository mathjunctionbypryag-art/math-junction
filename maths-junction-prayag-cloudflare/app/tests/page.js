import { TestsBrowser } from "@/components/Browsers";
import { getTests } from "@/lib/data";

export const metadata = { title: "Practice Tests" };
export default async function Page() {
  return (
    <section className="page"><div className="wrap">
      <h1 className="h">Practice.</h1>
      <p className="sub">Timed tests. Answers are explained at the end. No login needed.</p>
      <TestsBrowser tests={await getTests()} />
    </div></section>
  );
}
