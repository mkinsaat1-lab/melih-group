const CACHE = 'melih-group-v1.0-shell-7';
const scope = self.registration.scope;
const files = ['./', 'index.html', 'manifest.json', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png']
  .map(file => new URL(file, scope).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(files.map(url => new Request(url, { cache: 'reload' }))).then(() => self.skipWaiting())));
});
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('melih-group-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(scope)) return;
  const url = new URL(req.url);
  url.search = '';
  url.hash = '';
  if (!files.includes(url.href)) return;
  event.respondWith(fetch(req, {cache:'no-cache'}).catch(async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(url.href)) || Response.error();
  }));
});
