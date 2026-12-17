/* เก็บตัวแอปไว้ในเครื่อง เพื่อให้เปิดได้โดยไม่ต้องต่ออินเทอร์เน็ต */
const CACHE = 'sapsuanphlu-app-v11';
const ASSETS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'fonts/plex-thai-400.woff2',
  'fonts/plex-thai-500.woff2',
  'fonts/plex-thai-600.woff2',
  'fonts/plex-latin-400.woff2',
  'fonts/plex-latin-500.woff2',
  'fonts/plex-latin-600.woff2',
  'fonts/serif-thai-600.woff2',
  'fonts/serif-latin-600.woff2'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('sapsuanphlu-app-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* ตอบจากที่เก็บในเครื่องก่อนเสมอ แล้วค่อยดึงฉบับใหม่มาเก็บไว้เมื่อมีสัญญาณ */
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const fresh = fetch(req).then(async (res) => {
    if (res && res.ok) {
      const cache = await caches.open(CACHE);
      await cache.put(req, res.clone());
    }
    return res;
  }).catch(() => null);
  event.waitUntil(fresh);
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = (await cache.match(req, { ignoreSearch: true })) ||
      (req.mode === 'navigate' ? await cache.match('./') : null);
    if (hit) return hit;
    return (await fresh) || new Response('ยังไม่ได้เก็บไฟล์นี้ไว้ในเครื่อง', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  })());
});
