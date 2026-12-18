const CACHE_NAME = "flowboard-v19";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./favicon.ico?v=3",
  "./assets/icons/flowboard-mark.svg?v=1",
  "./assets/icons/favicon-16.png?v=3",
  "./assets/icons/favicon-32.png?v=3",
  "./assets/icons/safari-pinned-tab.svg?v=2",
  "./assets/icons/flowboard-mark-192.png?v=3",
  "./assets/icons/flowboard-mark-512.png?v=3",
  "./css/style.css?v=12",
  "./css/base.css?v=12",
  "./css/components.css?v=12",
  "./css/overlays.css?v=12",
  "./css/variables.css?v=12",
  "./js/main.js?v=2",
  "./js/api.js",
  "./js/automations.js",
  "./js/boards.js",
  "./js/drag-drop.js",
  "./js/filters.js",
  "./js/i18n.js?v=2",
  "./js/importers.js",
  "./js/sorting.js",
  "./js/state.js",
  "./js/statistics.js",
  "./js/storage.js",
  "./js/tasks.js",
  "./js/ui.js?v=2",
  "./js/vendor/vercel-analytics.js",
  "./js/workflow.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)),
    )),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match("./index.html"))),
  );
});

self.addEventListener("push", (event) => {
  const payload = event.data?.json?.() ?? { title: "Flowboard", body: event.data?.text?.() ?? "" };
  event.waitUntil(self.registration.showNotification(payload.title || "Flowboard", {
    body: payload.body || "",
    data: { url: payload.url || "./" },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow(event.notification.data?.url || "./"));
});
