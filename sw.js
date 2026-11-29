/* SweetWalks service worker: network-first, with the home page and its CSS, JS and logo cached for offline. */
var CACHE = "sweetwalks-v1127f";
var OFFLINE_URL = "/";
// Files the offline page needs. Update the ?v= values whenever index.html's change.
var PRECACHE = [OFFLINE_URL, "/styles.css?v=1127f", "/script.js?v=1127f", "/images/logo-640.webp?v=3"];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(PRECACHE);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (key) {
        return key !== CACHE;
      }).map(function (key) {
        return caches.delete(key);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request).then(function (response) {
      if (response && response.ok && (url.pathname === "/" || url.pathname === "/index.html")) {
        var copy = response.clone();
        caches.open(CACHE).then(function (cache) {
          cache.put(OFFLINE_URL, copy);
        });
      }
      return response;
    }).catch(function () {
      return caches.match(event.request).then(function (cached) {
        if (cached) return cached;
        // Only page loads fall back to the home page; CSS, JS and images fail as normal.
        return event.request.mode === "navigate" ? caches.match(OFFLINE_URL) : Response.error();
      });
    })
  );
});
