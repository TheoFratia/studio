// Garde l'app ouvrable sans réseau et reçoit les notifications, même app fermée.
const C = 'app'
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'telephone.js', 'app.js', 'style.css', 'sql.wasm', 'img/logo.png', 'fonts/ChangaOne-Regular.ttf', 'fonts/Outfit.ttf']))) })
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
// Les images des créations ne changent jamais, seul leur lien change : gardées une fois pour toutes, sans le jeton du lien.
async function image (u, demande) {
  const k = u.origin + u.pathname, c = await caches.open('images'), deja = await c.match(k); if (deja) return deja
  try { const r = await fetch(u.href, { mode: 'cors', credentials: 'omit' }); if (r.ok) { await c.put(k, r.clone()); const l = await c.keys(); if (l.length > 250) await Promise.all(l.slice(0, 50).map(x => c.delete(x))) } return r } catch { return fetch(demande) }
}
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method === 'GET' && /\/storage\/v1\/object\/sign\/medias\/.+\.jpg$/.test(u.pathname)) return e.respondWith(image(u, e.request)); if (e.request.method !== 'GET' || u.origin !== location.origin) return; e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.status === 200) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))) } return r }, () => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error())))) })
self.addEventListener('push', e => { const d = e.data?.json() || {}; e.waitUntil(Promise.all([self.registration.showNotification(d.titre || 'Armada Studio', { body: d.corps || '', icon: 'img/icone-192.png', tag: `${d.page || 'studio'} ${d.titre || ''} ${d.corps || ''}`, renotify: true, data: { page: d.page || 'valider' } }), d.nombre ? self.navigator.setAppBadge?.(d.nombre) : null])) })
self.addEventListener('notificationclick', e => { e.notification.close(); const p = e.notification.data?.page || 'valider'; e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async l => { if (l[0]) { await l[0].focus(); l[0].postMessage({ aller: p }) } else await self.clients.openWindow('./#' + p) })) })
