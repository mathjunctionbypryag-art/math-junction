import EnquiryForm from "@/components/EnquiryForm";
import { NewsList } from "@/components/Lists";
import { getAnnouncements, getSettings } from "@/lib/data";
import { safeUrl } from "@/lib/util";

export const metadata = { title: "Contact & Updates" };
export default async function Page() {
  const [news, s] = await Promise.all([getAnnouncements(), getSettings()]);
  const links = [["WhatsApp", s.whatsapp], ["Telegram", s.telegram], ["YouTube", s.youtube]];
  return (
    <>
      <section className="page"><div className="wrap">
        <h1 className="h">Contact &amp; updates.</h1>
        <p className="sub">Join the groups to get new classes and notes first.</p>
        <p>
          {links.map(([name, u], i) =>
            safeUrl(u) ? <a key={name} className={"btn" + (i ? " ghost" : "")} href={u} target="_blank" rel="noopener noreferrer">Join {name}</a>
              : <button key={name} className={"btn" + (i ? " ghost" : "")} disabled>{name}: link coming soon</button>
          )}
        </p>
        <h2 className="s">Announcements</h2>
        <NewsList items={news} />
      </div></section>
      <section className="alt"><div className="wrap">
        <h2>Ask a question.</h2>
        <p className="sub">अपना सवाल भेजें. We will reply on your mobile number.</p>
        <EnquiryForm />
      </div></section>
    </>
  );
}
