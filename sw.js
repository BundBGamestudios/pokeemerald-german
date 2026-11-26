const CACHE_NAME = "pokeemerald-german-v2";
const LOCAL_ASSETS = [
  "./index.html",
  "./play.html",
  "./manifest.json",
  "./icon.svg",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png"
];
const EMULATOR_ASSETS = [
  "https://cdn.emulatorjs.org/stable/data/loader.js",
  "https://cdn.emulatorjs.org/stable/data/emulator.min.js",
  "https://cdn.emulatorjs.org/stable/data/emulator.min.css",
  "https://cdn.emulatorjs.org/stable/data/cores/reports/mgba.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(LOCAL_ASSETS);
      await Promise.all(EMULATOR_ASSETS.map((url) =>
        cache.add(url).catch(() => undefined)
      ));
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;

      return fetch(event.request).then((response) => {
        if (response && (response.ok || response.type === "opaque")) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => {
        if (event.request.mode === "navigate") {
          return caches.match("./play.html");
        }
      });
    })
  );
});
