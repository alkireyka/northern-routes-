// Cache only public static installation assets, never API responses or rider data.
const PREFIX = 'northern-routes-pwa-';
const CACHE = PREFIX + new URL(self.registration.scope).pathname + '-v1';
const asset = path => new URL(path, self.registration.scope).href;
const OFFLINE = asset('offline.html');
const ASSETS = ['offline.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(asset);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  const scopePrefix = PREFIX + new URL(self.registration.scope).pathname + '-';
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(scopePrefix) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const scope = new URL(self.registration.scope);
  const isApp = url.pathname === scope.pathname || url.pathname === scope.pathname+'index.html';
  if (req.mode === 'navigate' && isApp) {
    // Online first, so publishing a new site version does not leave a stale app.
    event.respondWith(fetch(req, {cache:'no-store'}).catch(async () => {
      const page = await (await caches.open(CACHE)).match(OFFLINE);
      return page || new Response('Northern Routes is offline. Please reconnect and reload.', {headers:{'Content-Type':'text/plain; charset=utf-8'}});
    }));
  } else if (ASSETS.includes(url.href)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(req)).then(hit => hit || fetch(req)));
  }
});
