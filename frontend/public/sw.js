/* Crime Watch BD Console PWA Service Worker (minimal installability only; no private data cached) */

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

function isSupabaseOrPrivateRequest(request) {
  let url
  try {
    url = new URL(request.url)
  } catch {
    return true
  }

  // Always bypass Supabase domains (Auth, REST, RPC, Storage)
  if (url.hostname.endsWith('.supabase.co') || url.hostname.endsWith('.supabase.in')) {
    return true
  }

  const p = url.pathname.toLowerCase()
  if (
    p.includes('/auth/') ||
    p.includes('/rest/') ||
    p.includes('/rpc/') ||
    p.includes('/storage/') ||
    p.includes('report-evidence') ||
    p.includes('/evidence') ||
    p.includes('/proof')
  ) {
    return true
  }

  // Bypass external images (e.g. signed proof URLs)
  if (request.destination === 'image' && url.origin !== self.location.origin) {
    return true
  }

  return false
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || isSupabaseOrPrivateRequest(event.request)) {
    return
  }
  event.respondWith(fetch(event.request))
})
