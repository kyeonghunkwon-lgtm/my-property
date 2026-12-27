// 인터넷이 되면 새 화면을, 안 되면 저장해 둔 화면을 보여준다. 대출 자료는 여기에 들어오지 않는다.
const NAME = 'naebu-10', FONT = 'naebu-font';
const SHELL = ['./', 'app.js?v=10', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'data/deals.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(NAME).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith('naebu-') && n !== NAME && n !== FONT).map(n => caches.delete(n))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONT).then(async c => {
      const hit = await c.match(e.request); if (hit) return hit;
      const r = await fetch(e.request); c.put(e.request, r.clone()); return r;
    }));
    return;
  }
  if (u.origin !== location.origin) return;
  if (u.searchParams.has('t')) return;
  e.respondWith(fetch(u.origin + u.pathname + u.search, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(NAME).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.open(NAME).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || Response.error())));
});
