const CACHE_NAME = "kidstube-pwa-v3"
const RUNTIME_CACHE = "kidstube-runtime-v3"
const OFFLINE_URL = "/offline.html"

const urlsToCache = ["/", "/manifest.json", "/icons/KidsTube_logo_dark_mode.png", "/icons/KidsTube_app_icon.png"]

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(urlsToCache)
      })
      .catch((error) => {
        console.error("[SW] Cache installation failed:", error)
      }),
  )
  self.skipWaiting()
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME && cacheName !== RUNTIME_CACHE) {
            return caches.delete(cacheName)
          }
        }),
      )
    }),
  )
  self.clients.claim()
})

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return
  }

  const { request } = event
  const url = new URL(request.url)

  // Network-first for API requests
  if (url.pathname.includes("/api/") || url.hostname.includes("googleapis.com")) {
    event.respondWith(networkFirst(request))
    return
  }

  // Cache-first for static assets
  event.respondWith(cacheFirst(request))
})

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME)
  const cached = await cache.match(request)

  if (cached) {
    return cached
  }

  try {
    const response = await fetch(request)

    // Cache successful responses
    if (response.status === 200) {
      const runtimeCache = await caches.open(RUNTIME_CACHE)
      runtimeCache.put(request, response.clone())
    }

    return response
  } catch (error) {
    // Return offline page for navigation requests
    if (request.mode === "navigate") {
      const offlinePage = await caches.match(OFFLINE_URL)
      if (offlinePage) {
        return offlinePage
      }
    }

    // Return a basic offline response
    return new Response("Offline - Please check your internet connection", {
      status: 503,
      statusText: "Service Unavailable",
      headers: new Headers({
        "Content-Type": "text/plain",
      }),
    })
  }
}

async function networkFirst(request) {
  try {
    const response = await fetch(request)

    // Cache successful API responses
    if (response.status === 200) {
      const cache = await caches.open(RUNTIME_CACHE)
      cache.put(request, response.clone())
    }

    return response
  } catch (error) {
    // Try to return cached version
    const cached = await caches.match(request)
    if (cached) {
      return cached
    }

    throw error
  }
}
