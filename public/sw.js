// Cache vỏ ứng dụng PWA. Không bao giờ cache yêu cầu/phản hồi Gemini.
const CACHE_NAME = 'thay-nam-chi-shell-v1';
const scopeUrl = new URL(self.registration.scope);
const shellAsset = (path) => new URL(path, scopeUrl).toString();
const SHELL_ASSETS = [
  shellAsset('./'),
  shellAsset('./manifest.webmanifest'),
  shellAsset('./apple-touch-icon.png'),
  shellAsset('./icons/icon-192x192.png'),
  shellAsset('./icons/icon-512x512.png'),
  shellAsset('./icons/icon-maskable-192x192.png'),
  shellAsset('./icons/icon-maskable-512x512.png'),
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => (await caches.match(shellAsset('./'))) || Response.error())
    );
    return;
  }

  const isStaticAsset =
    url.pathname.includes('/assets/') ||
    url.pathname.includes('/icons/') ||
    url.pathname.endsWith('/manifest.webmanifest') ||
    url.pathname.endsWith('/apple-touch-icon.png');

  if (isStaticAsset) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response.ok && response.type === 'basic') {
              caches
                .open(CACHE_NAME)
                .then((cache) => cache.put(request, response.clone()))
                .catch(() => undefined);
            }
            return response;
          })
      )
    );
  }
});
