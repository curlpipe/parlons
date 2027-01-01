/* The build supplies the cache name, app shell URL and assets for this release. */
const precachedPaths = new Set(precache)
if (!self.DecompressionStream) precachedPaths.add('/course.js')

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) =>
        cache.addAll([...precachedPaths].map((url) => new Request(url, { cache: 'reload' }))),
      ),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys()
      await Promise.all(
        names
          .filter((name) => name.startsWith('parlons-pwa-') && name !== cacheName)
          .map((name) => caches.delete(name)),
      )
      await self.clients.claim()
    })(),
  )
})

async function withOfflineShell(request) {
  try {
    return await fetch(request)
  } catch {
    const cache = await caches.open(cacheName)
    return (await cache.match(shellUrl)) || Response.error()
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  const { pathname } = url
  if (request.mode === 'navigate' && !pathname.startsWith('/api/')) {
    if (pathname === '/app.html' || !/\.[^/]+$/.test(pathname)) {
      event.respondWith(withOfflineShell(request))
      return
    }
  }
  const asset = pathname + url.search
  if (precachedPaths.has(asset)) {
    event.respondWith(
      caches.open(cacheName).then(async (cache) => (await cache.match(asset)) || fetch(request)),
    )
  }
})
