/* Thaweb Service Worker — strictly scoped to /app/ (never intercepts /fr/, /ar/, /en/) */
const SW_VERSION = 'thaweb-app-v1';
const SHELL_CACHE = `${SW_VERSION}-shell`;
const TEXT_CACHE = `${SW_VERSION}-text`;
const AUDIO_CACHE = `${SW_VERSION}-audio`;

const PRECACHE_URLS = [
  '/app/',
  '/icon.svg',
  '/pwa-192x192.png',
  '/data/quran-uthmani.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(PRECACHE_URLS).catch(() => undefined))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('thaweb-app-') && !k.startsWith(SW_VERSION))
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data) return;
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (data.type === 'CACHE_AUDIO_URLS' && Array.isArray(data.urls)) {
    event.waitUntil(
      caches.open(AUDIO_CACHE).then(async (cache) => {
        for (const url of data.urls) {
          try {
            const match = await cache.match(url);
            if (!match) {
              const res = await fetch(url, { mode: 'cors' });
              if (res && res.ok) await cache.put(url, res);
            }
          } catch {
            // Skip individual network errors silently
          }
        }
      })
    );
  }
});

function isAudioRequest(url) {
  return (
    url.pathname.endsWith('.mp3') ||
    url.hostname.includes('verses.quran.com') ||
    url.hostname.includes('audio.qurancdn.com') ||
    url.hostname.includes('everyayah.com')
  );
}

function isTextOrDataRequest(url) {
  return (
    url.pathname.startsWith('/data/') ||
    url.pathname.startsWith('/api/quran/') ||
    url.hostname.includes('api.quran.com')
  );
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // Never intercept showcase website pages
  if (
    url.origin === self.location.origin &&
    (url.pathname === '/' ||
      url.pathname.startsWith('/fr') ||
      url.pathname.startsWith('/ar') ||
      url.pathname.startsWith('/en'))
  ) {
    return;
  }

  // Audio: Cache-first (already played or downloaded verses work offline immediately)
  if (isAudioRequest(url)) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(async (cache) => {
        const cached = await cache.match(event.request);
        if (cached) return cached;
        const response = await fetch(event.request);
        if (response && response.ok) {
          cache.put(event.request, response.clone()).catch(() => undefined);
        }
        return response;
      })
    );
    return;
  }

  // Quran static data & API text/translations/tafsirs: Stale-While-Revalidate
  if (isTextOrDataRequest(url)) {
    event.respondWith(
      caches.open(TEXT_CACHE).then(async (cache) => {
        const cached = await cache.match(event.request);
        const networkPromise = fetch(event.request)
          .then((res) => {
            if (res && res.ok) {
              cache.put(event.request, res.clone()).catch(() => undefined);
            }
            return res;
          })
          .catch(() => cached);
        return cached || networkPromise;
      })
    );
    return;
  }

  // Navigation within /app/: network-first with cached /app/ fallback for offline launches
  if (event.request.mode === 'navigate' && url.pathname.startsWith('/app')) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(SHELL_CACHE).then((c) => c.put('/app/', copy).catch(() => undefined));
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match('/app/');
          return cached || Response.error();
        })
    );
    return;
  }

  // App static assets (/assets/*, fonts, icons): Stale-While-Revalidate
  if (url.origin === self.location.origin && (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/app/'))) {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async (cache) => {
        const cached = await cache.match(event.request);
        const net = fetch(event.request)
          .then((res) => {
            if (res && res.ok) cache.put(event.request, res.clone()).catch(() => undefined);
            return res;
          })
          .catch(() => cached);
        return cached || net;
      })
    );
  }
});
