const CACHE_NAME = "app-cache-v1";
const urlsToCache = [
    "/",
    "/index.html",
    "/Dashboard.html",
    "/Tasks.html",
    "/main.css",
    "/main.js"
];

// INSTALL
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log("Cache opened");
                return cache.addAll(urlsToCache);
            })
    );
});

// ACTIVATE
self.addEventListener("activate", event => {
    console.log("Service Worker activated");
});

// FETCH (кешування)
self.addEventListener("fetch", event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                return response || fetch(event.request);
            })
    );
});