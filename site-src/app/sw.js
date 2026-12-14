// Kanban.md service worker: keeps the app itself available offline once it has been opened.
// Only the app's own files are cached. Boards are never cached here: folder boards live on your disk, drafts in
// the browser's storage, and boards from the web are always fetched fresh.
// The build (build-site.mjs) replaces @VERSION@ with a hash of the app, so a new release replaces the old cache.
const CACHE = 'kanbanmd-app-@VERSION@';
const SHELL = ['./', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
    event.waitUntil(caches.keys()
        .then((keys) => Promise.all(keys.filter((k) => k.startsWith('kanbanmd-app-') && k !== CACHE).map((k) => caches.delete(k))))
        .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;
    const scope = new URL('./', self.location).pathname;
    if (!url.pathname.startsWith(scope)) return;

    // The page itself (with or without ?board=): the network first, so a new version shows up at once; the cache offline.
    if (req.mode === 'navigate') {
        event.respondWith(fetch(req).then((res) => {
            if (res.ok && url.pathname === scope) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./', copy)); }
            return res;
        }).catch(() => caches.match('./')));
        return;
    }
    // The manifest and icons: from the cache.
    const rel = url.pathname.slice(scope.length);
    if (SHELL.includes(rel)) event.respondWith(caches.match(rel).then((hit) => hit || fetch(req)));
});
