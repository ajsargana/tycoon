/* Tycoon service worker: serves the game shell and static assets from the browser cache so repeat visits
   need (almost) no server requests. The multiplayer relay (/r/*) is never touched. Bump V to force a refresh. */
const V = 'tycoon-v2';
const PRE = ['/', '/art.js', '/peerjs.min.js', '/net-config.js', '/site.webmanifest', '/icon-192.png', '/favicon.ico'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(PRE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const IMMUTABLE = /\.(?:png|jpe?g|webp|avif|gif|ico|svg|woff2?|mp3|ogg)$/i;
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/r/') || u.pathname === '/sw.js' || u.pathname.startsWith('/.well-known/')) return;
  if (IMMUTABLE.test(u.pathname)) {                       // images, icons, fonts: cache first
    e.respondWith(caches.open(V).then(async c => { const hit = await c.match(r); if (hit) return hit; const res = await fetch(r); if (res.ok) c.put(r, res.clone()); return res; }));
    return;
  }
  const nav = r.mode === 'navigate';                      // pages and scripts: show the cached copy now, refresh it in the background
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r, { ignoreSearch: nav });
    const net = fetch(r).then(res => { if (res.ok && res.status === 200) c.put(nav ? new Request(u.origin + u.pathname) : r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
