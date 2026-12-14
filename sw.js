// Raumin 3D – Offline-Speicher der App-Dateien (die Pläne selbst liegen in IndexedDB auf dem Gerät)
const VERSION = '2026-12-14 20:19:26';   // wird von bauen.ps1 gesetzt; neue Version = App wird neu geladen
const CACHE = 'raumin3d-' + VERSION;
const FILES = ['./', './index.html', './viewer.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('raumin3d-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// zuerst aus dem Speicher (offline), sonst Netz
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit ||
      fetch(req).catch(() => req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))
  );
});
