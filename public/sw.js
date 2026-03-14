/* ═══════════════════════════════════════════════════════════════════════════
   Rafa Lucro Delivery — Service Worker v2 (PWA Offline)
   Estratégia: Stale-While-Revalidate para assets, Cache First para fontes
   ═══════════════════════════════════════════════════════════════════════════ */

const CACHE_NAME = 'lucro-delivery-v10';

// ── INSTALL ──────────────────────────────────────────────────────────────
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Cache only the shell — Vite-generated assets have hashed names
      // so we can't list them statically. They'll be cached on first load.
      return cache.addAll(['/', '/index.html']).catch(() => {});
    }).then(() => self.skipWaiting())
  );
});

// ── ACTIVATE: limpa caches antigos ───────────────────────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

// ── FETCH ────────────────────────────────────────────────────────────────
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Skip non-GET requests
  if (event.request.method !== 'GET') return;

  // Skip Anthropic API (IA Consultora needs live connection)
  if (url.hostname === 'api.anthropic.com') return;

  // Skip chrome-extension and other non-http
  if (!url.protocol.startsWith('http')) return;

  // ── Google Fonts: Cache First (rarely changes) ──
  if (url.hostname.includes('fonts.googleapis.com') || url.hostname.includes('fonts.gstatic.com')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          }
          return response;
        }).catch(() => new Response('', { status: 408 }));
      })
    );
    return;
  }

  // ── Vite hashed assets (/assets/...) — Cache First ──
  // These have content hashes in filenames, so once cached they never change
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          }
          return response;
        }).catch(() => caches.match('/index.html'));
      })
    );
    return;
  }

  // ── Local assets: Stale-While-Revalidate ──
  // Return cache immediately, but also fetch fresh copy in background
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        const fetchPromise = fetch(event.request).then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          }
          return response;
        }).catch(() => null);

        // Return cache if available, otherwise wait for network
        if (cached) return cached;

        return fetchPromise.then(response => {
          if (response) return response;
          // Ultimate fallback — offline page
          return caches.match('/index.html').then(html => {
            if (html) return html;
            return new Response(
              '<html><body style="display:flex;align-items:center;justify-content:center;min-height:100vh;font-family:sans-serif;background:#B3261E;color:#fff;text-align:center;padding:20px"><div><h1 style="font-size:48px;margin-bottom:16px">📱</h1><h2>Rafa Lucro Delivery</h2><p style="opacity:.8;margin-top:8px">Sem conexão. Seus dados estão salvos no dispositivo.</p><p style="opacity:.6;margin-top:4px;font-size:14px">Conecte à internet e recarregue.</p></div></body></html>',
              { headers: { 'Content-Type': 'text/html' } }
            );
          });
        });
      })
    );
    return;
  }
});
