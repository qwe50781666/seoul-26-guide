const CACHE_NAME = "seoul-nye-2026-v11";
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon.svg",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png",
  "./assets/spot-01.jpg",
  "./assets/spot-02.jpg",
  "./assets/spot-03.jpg",
  "./assets/spot-04.jpg",
  "./assets/spot-06.jpg",
  "./assets/spot-07.jpg",
  "./assets/spot-09.jpg",
  "./assets/spot-10.jpg",
  "./assets/spot-11.jpg",
  "./assets/spot-12.jpg",
  "./assets/spot-14.jpg",
  "./assets/spot-15.jpg",
  "./assets/spot-16.jpg",
  "./assets/spot-17.jpg",
  "./assets/spot-18.jpg",
  "./assets/spot-19.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith("/index.html")) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        Promise.race([
          fetch(req, { cache: "no-cache" }).then((res) => {
            if (res && res.ok) cache.put("./index.html", res.clone());
            return res;
          }),
          new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 2500))
        ]).catch(() => cache.match("./index.html").then((cached) => cached || fetch(req)))
      )
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return res;
      });
    })
  );
});
