import "./globals.css";
import Pwa from "@/components/Pwa";
import Shell from "@/components/Shell";

// Pages read the Cloudflare database on each visit, so new content shows straight away.
export const dynamic = "force-dynamic";

export const metadata = {
  title: { default: "Maths Junction Prayag — Prashant Sir", template: "%s · Maths Junction Prayag" },
  description: "Learn • Practice • Master. Free Maths and Reasoning classes, notes and practice tests for SSC, Railway, UP Police and PET.",
  applicationName: "Maths Junction Prayag",
  appleWebApp: { capable: true, title: "MJP", statusBarStyle: "black-translucent" },
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" }
};
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#000000" };

const themeScript = `try{document.documentElement.dataset.theme=localStorage.mjpTheme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){}`;

export default function RootLayout({ children }) {
  const year = new Date().toLocaleDateString("en-IN", { year: "numeric", timeZone: "Asia/Kolkata" });
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Shell year={year}>{children}</Shell>
        <Pwa />
      </body>
    </html>
  );
}
