"use client";
import "./pages.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Nav from "./Nav";
import { PageMotion } from "./Motion";

// Student pages get the top bar, bottom tabs, scroll effects and footer. The admin panel has its own layout.
export default function Shell({ children, year }) {
  const path = usePathname();
  if (path.startsWith("/admin")) return children;
  const home = path === "/";
  const testing = path.startsWith("/test"); // no "start a test" panel on the test pages themselves
  return (
    <div className="site">
      <Nav />
      {!home && <PageMotion key={path} auto />}
      <main>{children}</main>
      {!home && !testing && (
        <section className="cta">
          <span className="kicker">Free. No login.</span>
          <h2 className="xl">अभ्यास से <span className="grad">सब आसान.</span></h2>
          <p className="sub" style={{ margin: "0 auto 34px" }}>One test takes only a few minutes. Start with any chapter.</p>
          <p>
            <Link className="btn" href="/tests">Start a free test</Link>
            <Link className="btn ghost" href="/maths">Explore classes</Link>
          </p>
        </section>
      )}
      <footer>© {year} Maths Junction Prayag · Learn • Practice • Master</footer>
    </div>
  );
}
