// Programa de respaldo (service worker): guarda la app en el equipo para que funcione sin señal.
// Versión 0.6.0. Cada versión nueva usa otra caché y borra la anterior.
const CACHE = 'calc-campo-0.6.0';
const ARCHIVOS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'iconos/icono.svg',
  'iconos/icono-192.png',
  'iconos/icono-512.png',
  'iconos/icono-maskable-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((k) => k.startsWith('calc-campo-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// La página pide activar la versión nueva cuando la persona toca «Actualizar».
self.addEventListener('message', (e) => {
  if (e.data === 'activar') self.skipWaiting();
});

// Primero lo guardado; si no está, la red; sin red, la página principal guardada.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((guardado) => guardado
      || fetch(e.request).catch(() => (e.request.mode === 'navigate' ? caches.match('index.html') : undefined))),
  );
});
