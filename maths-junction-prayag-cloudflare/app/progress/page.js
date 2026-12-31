import ProgressView from "@/components/ProgressView";

export const metadata = { title: "My Progress" };
export default function Page() {
  return (
    <section className="page"><div className="wrap">
      <h1 className="h">Your progress.</h1>
      <p className="sub">Saved on this device only. No login needed.</p>
      <ProgressView />
    </div></section>
  );
}
