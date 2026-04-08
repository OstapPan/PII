const CACHE_NAME = "app-cache-v1";
const urlsToCache = [
    "/",
    "/index.html",
   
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
self.addEventListener('fetch', event => {
  
  
  
  if (event.request.url.includes('api.php')) {
    return; 
  }

  
  
  event.respondWith(
    fetch(event.request).catch(() => {
      return caches.match(event.request);
    })
  );
});