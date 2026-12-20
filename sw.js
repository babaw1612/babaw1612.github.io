// Service worker Noesia : l'app s'ouvre même sans réseau.
// Seuls les fichiers versionnés (/_expo/, polices, icônes) sont servis depuis le cache en priorité ;
// la page elle-même passe toujours par le réseau d'abord, pour recevoir chaque mise à jour.
const CACHE = 'noesia-v3';
const BASE = new URL(self.registration.scope).pathname; // « / » ou « /depot/ »
const STATIC = /^(_expo\/|assets\/|icon-|apple-touch-icon|favicon|mediapipe\/|models\/)/;
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['', 'manifest.webmanifest', 'icon-192.png', 'boot.js'].map((p) => BASE + p))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // météo, IA : toujours en direct, jamais en cache
  if (STATIC.test(url.pathname.slice(BASE.length))) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => {
      if (r.ok) { const c = r.clone(); caches.open(CACHE).then((x) => x.put(req, c)); }
      return r;
    })));
    return;
  }
  // Réseau d'abord, cache en secours (hors ligne).
  e.respondWith(fetch(req).then((r) => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then((x) => x.put(req.mode === 'navigate' ? BASE : req, c)); }
    return r;
  }).catch(() => caches.match(req.mode === 'navigate' ? BASE : req)));
});
