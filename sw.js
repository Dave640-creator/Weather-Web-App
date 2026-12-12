/* ATMOS service worker: offline shell + cached libraries + last-known data */
const VERSION = "atmos-v1";
const DATA = "atmos-data-v1";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
const LIB_HOSTS = ["unpkg.com", "fonts.googleapis.com", "fonts.gstatic.com", "cdnjs.cloudflare.com", "cdn.jsdelivr.net"];
const DATA_HOSTS = ["open-meteo.com", "gdacs.org", "bigdatacloud.net", "ipwho.is"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => ![VERSION, DATA, "atmos-tiles-v1"].includes(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const ok = r => r && (r.ok || r.type === "opaque");

async function staleWhileRevalidate(req, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  const net = fetch(req).then(r => { if (ok(r)) cache.put(req, r.clone()); return r; }).catch(() => null);
  return hit || (await net) || Response.error();
}
async function networkFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const r = await fetch(req);
    if (ok(r)) cache.put(req, r.clone());
    return r;
  } catch (err) {
    const hit = await cache.match(req);
    if (hit) return hit;
    throw err;
  }
}
async function limitedTiles(req) {
  const cache = await caches.open("atmos-tiles-v1");
  const hit = await cache.match(req);
  if (hit) return hit;
  try {
    const r = await fetch(req);
    if (ok(r)) {
      cache.put(req, r.clone());
      const keys = await cache.keys();
      if (keys.length > 200) await cache.delete(keys[0]);
    }
    return r;
  } catch (err) { return Response.error(); }
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then(r => { if (ok(r)) { const c = r.clone(); caches.open(VERSION).then(x => x.put("index.html", c)); } return r; })
        .catch(() => caches.match("index.html").then(r => r || caches.match("./")))
    );
    return;
  }
  if (url.origin === location.origin) { e.respondWith(staleWhileRevalidate(req, VERSION)); return; }
  if (LIB_HOSTS.includes(url.hostname)) { e.respondWith(staleWhileRevalidate(req, VERSION)); return; }
  if (DATA_HOSTS.some(h => url.hostname === h || url.hostname.endsWith("." + h))) { e.respondWith(networkFirst(req, DATA)); return; }
  if (url.hostname.endsWith("tile.openstreetmap.org")) { e.respondWith(limitedTiles(req)); return; }
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => cs.length ? cs[0].focus() : clients.openWindow("./")));
});
