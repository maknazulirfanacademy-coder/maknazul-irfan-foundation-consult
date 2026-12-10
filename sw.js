
const CACHE = "mif-consult-v5";

const FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./foundation-logo.png",
  "./manifest.webmanifest"
];

// Nine service photographs
const IMAGE_FILES = [
  "./images/01-aqiqah.jpg",
  "./images/02-nikah.jpg",
  "./images/03-janazah.jpg",
  "./images/04-graduation.jpg",
  "./images/05-walimah.jpg",
  "./images/06-hadhaqatul-quran.jpg",
  "./images/07-special-supplication.jpg",
  "./images/08-islamic-guidance.jpg",
  "./images/09-other-service.jpg"
];

// INSTALL NEW CACHE
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE).then(async cache => {

      // Cache essential website files
      await cache.addAll(FILES);

      // Cache available photographs.
      // Missing photographs will not stop installation.
      await Promise.all(
        IMAGE_FILES.map(file =>
          cache.add(file).catch(error => {
            console.warn(
              "Photograph not available yet:",
              file,
              error
            );
          })
        )
      );

      await self.skipWaiting();
    })
  );
});

// ACTIVATE NEW SERVICE WORKER
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key !== CACHE)
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// HANDLE WEBSITE REQUESTS
self.addEventListener("fetch", event => {

  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  // Only handle requests from this website
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then(cached => {

      // Return cached file when available
      if (cached) return cached;

      // Otherwise fetch from the internet
      return fetch(event.request).then(response => {

        if (response && response.ok) {
          const copy = response.clone();

          caches.open(CACHE).then(cache => {
            cache.put(event.request, copy);
          });
        }

        return response;
      });
    })
  );
});
