// When any file changes, bump v5 here, in index.html and in app.js.
const CACHE = 'riyaz-box-v5';
const FILES = ['./', 'data.js?v=5', 'app.js?v=5', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'sounds/beep.wav?v=5',
  'sounds/gd.wav?v=5',
  'sounds/ge.wav?v=5',
  'sounds/go.wav?v=5',
  'sounds/ka.wav?v=5',
  'sounds/ke.wav?v=5',
  'sounds/mc.wav?v=5',
  'sounds/mo.wav?v=5',
  'sounds/na.wav?v=5',
  'sounds/re.wav?v=5',
  'sounds/s55.mp3?v=5',
  'sounds/s62.mp3?v=5',
  'sounds/s69.mp3?v=5',
  'sounds/s76.mp3?v=5',
  'sounds/s83.mp3?v=5',
  'sounds/s90.mp3?v=5',
  'sounds/t34.mp3?v=5',
  'sounds/t38.mp3?v=5',
  'sounds/t42.mp3?v=5',
  'sounds/t46.mp3?v=5',
  'sounds/t50.mp3?v=5',
  'sounds/t54.mp3?v=5',
  'sounds/t58.mp3?v=5',
  'sounds/t62.mp3?v=5',
  'sounds/t66.mp3?v=5',
  'sounds/tak.wav?v=5',
  'sounds/te.wav?v=5',
  'sounds/tin.wav?v=5',
  'sounds/tun.wav?v=5',
  'sounds/u42.mp3?v=5',
  'sounds/u46.mp3?v=5',
  'sounds/u50.mp3?v=5',
  'sounds/u54.mp3?v=5',
  'sounds/u58.mp3?v=5',
  'sounds/u62.mp3?v=5',
  'sounds/u66.mp3?v=5',
  'sounds/wood.wav?v=5',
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
