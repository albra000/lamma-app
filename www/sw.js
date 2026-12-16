// LAMMA — service worker (offline shell for the web/PWA version)
const CACHE_NAME = "lamma-v6";
const APP_SHELL = [
  "./",
  "./index.html",
  "./style.css",
  "./data.js",
  "./script.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./images/hero.jpg",
  "./images/restaurant-01.jpg",
  "./images/restaurant-02.jpg",
  "./images/restaurant-03.jpg",
  "./images/restaurant-04.jpg",
  "./images/restaurant-05.jpg",
  "./images/restaurant-06.jpg",
  "./images/restaurant-07.jpg",
  "./images/restaurant-08.jpg",
  "./images/restaurant-09.jpg",
  "./images/restaurant-10.jpg",
  "./images/restaurant-11.jpg",
  "./images/restaurant-12.jpg",
  "./images/restaurant-13.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // let fonts/images go straight to the network

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached || caches.match("./index.html"));
      return cached || network;
    })
  );
});
