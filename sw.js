// Bump the version whenever a file in sounds/ changes.
const CACHE = 'riyaz-box-v3';
const FILES = ['./', 'data.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'sounds/beep.wav',
  'sounds/gd.wav',
  'sounds/ge.wav',
  'sounds/go.wav',
  'sounds/ka.wav',
  'sounds/ke.wav',
  'sounds/mc.wav',
  'sounds/mo.wav',
  'sounds/na.wav',
  'sounds/re.wav',
  'sounds/s55.mp3',
  'sounds/s62.mp3',
  'sounds/s69.mp3',
  'sounds/s76.mp3',
  'sounds/s83.mp3',
  'sounds/s90.mp3',
  'sounds/t34.mp3',
  'sounds/t38.mp3',
  'sounds/t42.mp3',
  'sounds/t46.mp3',
  'sounds/t50.mp3',
  'sounds/t54.mp3',
  'sounds/t58.mp3',
  'sounds/t62.mp3',
  'sounds/t66.mp3',
  'sounds/tak.wav',
  'sounds/te.wav',
  'sounds/tin.wav',
  'sounds/tun.wav',
  'sounds/wood.wav',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('riyaz-box-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url), own = url.origin === location.origin;
  // Sounds rarely change, so use the saved copy and spare the data
  if (own && url.pathname.includes('/sounds/')) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
    return;
  }
  // Everything else: newest version first, saved copy when offline
  e.respondWith(fetch(e.request, own ? { cache: 'no-cache' } : {}).then(res => {
    if (res.ok || res.type === 'opaque') {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
    }
    return res;
  }).catch(async () => (await caches.match(e.request)) || (e.request.mode === 'navigate' && await caches.match('./')) || Response.error()));
});
