// Exam Lab: copia locale dei motori (Python, Java, C/C++, SQL) e della pagina,
// così il terminale continua a funzionare anche se la rete cade.
// Quando si aggiornano i file in vendor/ alzare ENGINE_CACHE.
const ENGINE_CACHE = 'examlab-engines-v1';
const PAGE_CACHE = 'examlab-page-v1';
const KEEP = [ENGINE_CACHE, PAGE_CACHE];

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith('examlab-') && !KEEP.includes(name)) await caches.delete(name);
    await self.clients.claim();
  })());
});

const scopePath = new URL(self.registration.scope).pathname;
const isEngine = url => url.pathname.startsWith(scopePath + 'vendor/') && /\.(js|wasm|tar)$/.test(url.pathname);

async function engineFile(request) {
  const cache = await caches.open(ENGINE_CACHE);
  const hit = await cache.match(request, { ignoreSearch: true });
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok && response.status === 200) await cache.put(request, response.clone()).catch(() => {});
  return response;
}

async function pageFile(request) {
  const cache = await caches.open(PAGE_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok && response.status === 200) await cache.put(request, response.clone()).catch(() => {});
    return response;
  } catch (error) {
    const hit = await cache.match(request) || await cache.match(request, { ignoreSearch: true });
    if (hit) return hit;
    throw error;
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(scopePath)) return;
  event.respondWith(isEngine(url) ? engineFile(request) : pageFile(request));
});

// La pagina chiede di scaricare in anticipo il motore della prova.
self.addEventListener('message', event => {
  if (event.data?.type !== 'warm' || !Array.isArray(event.data.urls)) return;
  event.waitUntil(Promise.all(event.data.urls.map(async href => {
    const url = new URL(href, self.registration.scope);
    if (url.origin !== self.location.origin || !isEngine(url)) return;
    await engineFile(new Request(url.href)).catch(() => {});
  })));
});
