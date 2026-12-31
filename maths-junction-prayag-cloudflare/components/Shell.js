"use client";
import { usePathname } from "next/navigation";
import Nav from "./Nav";

// Student pages get the top bar, bottom tabs and footer. The admin panel has its own layout.
export default function Shell({ children, year }) {
  const path = usePathname();
  if (path.startsWith("/admin")) return children;
  return (
    <div className="site">
      <Nav />
      <main>{children}</main>
      <footer>© {year} Maths Junction Prayag · Learn • Practice • Master</footer>
    </div>
  );
}
