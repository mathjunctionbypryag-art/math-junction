// Small service worker: makes the site installable and shows saved pages when offline.
const C = "mjp-v1";
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(C).then((c) => c.addAll(["/offline.html", "/icon-192.png"])));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== location.origin || u.pathname.startsWith("/admin")) return;
  const keep = (res) => {
    if (res.ok) {
      const cp = res.clone();
      caches.open(C).then((c) => c.put(r, cp));
    }
    return res;
  };
  if (u.pathname.startsWith("/_next/static/") || /\.(png|svg|ico|woff2)$/.test(u.pathname)) {
    e.respondWith(caches.match(r).then((h) => h || fetch(r).then(keep)));
  } else if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(keep).catch(() => caches.match(r).then((h) => h || caches.match("/offline.html"))));
  }
});
