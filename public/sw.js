const CACHE_NAME = 'tiquiciatravel-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting(); // Fuerza la activación inmediata
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Pasa de largo, permite que la app cargue normalmente
});