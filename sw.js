// Minimal service worker — required for Android's install criteria.
// The tracker itself always needs a live connection (Apps Script + PropertiesService),
// so this doesn't try to cache app data — it just satisfies "installable" requirements
// and caches the wrapper shell + icons for a faster reopen.
const CACHE_NAME = "mixtape-wrapper-v1";
const SHELL_FILES = ["./index.html", "./manifest.json", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES))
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
  // Only intercept requests for the wrapper shell itself, not the Apps Script iframe content —
  // that always needs to go live so your checkboxes actually save.
  const url = new URL(event.request.url);
  if (SHELL_FILES.some((f) => url.pathname.endsWith(f.replace("./", "/")))) {
    event.respondWith(
      caches.match(event.request).then((cached) => cached || fetch(event.request))
    );
  }
});
