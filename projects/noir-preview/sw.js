/* NOIR offline app shell — scope follows the deployed app directory. */
const CACHE_NAME = "noir-shell-v3";
const APP_ROOT = new URL("./", self.registration.scope);
const APP_INDEX = new URL("index.html", APP_ROOT);
const APP_SHELL = [
  APP_ROOT.href,
  APP_INDEX.href,
  new URL("manifest.webmanifest", APP_ROOT).href,
  new URL("icon.svg", APP_ROOT).href
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
  })());
});

self.addEventListener("message", event => {
  if (event.data && event.data.type === "NOIR_SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter(key => key.startsWith("noir-shell-") && key !== CACHE_NAME)
        .map(key => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== APP_ROOT.origin || !url.pathname.startsWith(APP_ROOT.pathname)) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cacheKey = request.url;
          try {
            await cache.put(cacheKey, response.clone());
          } catch (_) {
            // A cache write must never prevent a successful navigation.
          }
        }
        return response;
      } catch (_) {
        return (await cache.match(request)) ||
          (await cache.match(APP_ROOT.href)) ||
          (await cache.match(APP_INDEX.href)) ||
          Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;

    try {
      const response = await fetch(request);
      if (response.ok && response.type === "basic") {
        try {
          await cache.put(request, response.clone());
        } catch (_) {
          // Keep the network response usable even if storage is unavailable.
        }
      }
      return response;
    } catch (_) {
      return Response.error();
    }
  })());
});
