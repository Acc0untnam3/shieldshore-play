// Keeps the whole game on the phone. VERSION changes with every build, so a new release is fetched
// in the background and used the next time the game is opened.
const CACHE = 'shieldshore-923e71c61e53';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
// Kept apart, so that a new release does not fetch the same tunes again. Change the number when a tune changes.
const MUSIC = 'shieldshore-music-1', TUNES = ['music/hearth.mp3', 'music/wander.mp3', 'music/village.mp3', 'music/inn.mp3'];
// A tune that will not download must not stop the game from being saved.
const tunes = () => caches.open(MUSIC).then((c) => Promise.all(TUNES.map((f) => c.match(f).then((hit) => hit || c.add(f)).catch(() => {}))));
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(tunes).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  // Other sites share this address, so only our own old copies are removed.
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('shieldshore-') && k !== CACHE && k !== MUSIC).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(CACHE).then((c) => c.match(key, { ignoreSearch: true })).then((hit) => hit || caches.open(MUSIC).then((c) => c.match(key))).then((hit) => hit || fetch(e.request)));
});
