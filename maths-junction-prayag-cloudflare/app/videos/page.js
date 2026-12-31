import { VideosBrowser } from "@/components/Browsers";
import { getSettings, getVideos } from "@/lib/data";
import { safeUrl } from "@/lib/util";

export const metadata = { title: "Videos" };
export default async function Page() {
  const [videos, s] = await Promise.all([getVideos(), getSettings()]);
  const yt = safeUrl(s.youtube);
  return (
    <section className="page"><div className="wrap">
      <h1 className="h">Watch on YouTube.</h1>
      <p className="sub">Free classes from Maths Junction Prayag, arranged chapter by chapter.</p>
      <VideosBrowser videos={videos} />
      {yt && <p style={{ marginTop: 28 }}><a className="btn" href={yt} target="_blank" rel="noopener noreferrer">Open YouTube channel</a></p>}
    </div></section>
  );
}
