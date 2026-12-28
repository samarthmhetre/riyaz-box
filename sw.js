// Network first, so updates show up straight away; the saved copy is used offline.
const CACHE = 'riyaz-box-v2';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'sounds/gd.wav',
  'sounds/ge.wav',
  'sounds/go.wav',
  'sounds/ka.wav',
  'sounds/ke.wav',
  'sounds/na.wav',
  'sounds/re.wav',
  'sounds/t34.mp3',
  'sounds/t38.mp3',
  'sounds/t42.mp3',
  'sounds/t46.mp3',
  'sounds/t50.mp3',
  'sounds/t54.mp3',
  'sounds/t58.mp3',
  'sounds/tak.wav',
  'sounds/te.wav',
  'sounds/tin.wav',
  'sounds/tun.wav',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('riyaz-box-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok || res.type === 'opaque') {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
    }
    return res;
  }).catch(async () => (await caches.match(e.request)) || (e.request.mode === 'navigate' && await caches.match('./')) || Response.error()));
});
