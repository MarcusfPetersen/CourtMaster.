/* Gør CourtMaster brugbar uden internet. Skift VERSION ved hver udgivelse. */
const VERSION = "courtmaster-v2.0.0";
const FILES = ["./", "./index.html", "./manifest.json", "./icon-32.png", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("courtmaster-") && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
/* Vis den gemte udgave straks, og hent en evt. ny i baggrunden til næste gang. */
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const hit = await cache.match(e.request, { ignoreSearch: true });
      const net = fetch(e.request).then((res) => {
        if (res.ok) cache.put(e.request, res.clone());
        return res;
      });
      if (!hit) return net;
      e.waitUntil(net.catch(() => {}));
      return hit;
    })
  );
});
