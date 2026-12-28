// Keeps the whole game on the phone. VERSION changes with every build, so a new release is fetched
// in the background and used the next time the game is opened.
const CACHE = 'shieldshore-d675c4c009ca';
const FILES = ['./', 'privacy.html', 'support.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
// Kept apart, so that a new release does not fetch the same tunes again. Change the number when a tune changes.
// The page fetches the tunes itself (tools/pwa.mjs): waiting for them here held up every update by several megabytes.
const MUSIC = 'shieldshore-music-1';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  // Other sites share this address, so only our own old copies are removed.
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('shieldshore-') && k !== CACHE && k !== MUSIC).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  // Every address opens the game, apart from the two pages of text.
  const key = e.request.mode === 'navigate' && !/\/(privacy|support)(\.html)?$/.test(new URL(e.request.url).pathname) ? './' : e.request;
  e.respondWith(caches.open(CACHE).then((c) => c.match(key, { ignoreSearch: true })).then((hit) => hit || caches.open(MUSIC).then((c) => c.match(key))).then((hit) => hit || fetch(e.request)));
});
