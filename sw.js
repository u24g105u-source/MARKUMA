const CACHE = 'markuma-v1.10';
const files = [
  './', 'index.html', 'style.css', 'app.js', 'manifest.json',
  'assets/icon-192.png', 'assets/icon-512.png', 'assets/sousuo.png', 'assets/feichangdai.png',
  ...['huang', 'cheng', 'hong', 'zuozhe', 'zuozhebeimian', 'face', 'hongshui',
    'haixiao', 'nishiliu', 'shantihuapo', 'huoshan'].map(name => 'assets/' + name + '.svg')
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(files)));
});
self.addEventListener('fetch', event => {
  if (event.request.method === 'GET' && new URL(event.request.url).origin === self.location.origin) {
    event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
  }
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key.startsWith('markuma-') && key !== CACHE)
      .map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});
