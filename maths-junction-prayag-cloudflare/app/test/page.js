import Link from "next/link";
import { notFound } from "next/navigation";
import TestRunner from "@/components/TestRunner";
import { getTest } from "@/lib/data";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const metadata = { title: "Test" };

export default async function Page({ searchParams }) {
  const { id } = await searchParams;
  const test = UUID.test(id || "") ? await getTest(id) : null;
  if (!test) notFound();
  return (
    <section className="page"><div className="wrap">
      <p><Link href="/tests">← All tests</Link></p>
      <h1 className="h">{test.title}</h1>
      <p className="sub">{[test.chapter, test.exam].filter(Boolean).join(" · ") || "Practice test"}</p>
      <TestRunner test={test} />
    </div></section>
  );
}
