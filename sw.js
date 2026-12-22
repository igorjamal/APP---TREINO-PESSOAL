// Uso offline: guarda o app inteiro na instalação e responde pelo cache.
// Mudou qualquer arquivo? Suba o número da versão, senão o celular continua com a cópia antiga.
const VERSAO = 'treino-v5';
const FONTE = 'https://fonts.googleapis.com/css2?family=Figtree:wght@300;400;500;600&display=swap';
importScripts('data.js');

const fotos = new Set(['u1', 'u2', 'l1', 'l2', 'off'].map(k => `img/hero-${k}.webp`));
for (const [id, x] of Object.entries(E)) for (const i of [1, 2]) fotos.add(`img/${x.p || id}-${i}.webp`);
for (const a of AVOID) fotos.add(`img/${a[0]}-1.webp`);
const ARQUIVOS = ['./', 'app.css', 'data.js', 'store.js', 'copia.js', 'alerta.js', 'app.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', ...fotos];

// A fonte vem do Google: se falhar, o app instala assim mesmo e usa a fonte do sistema.
async function guardarFonte(c) {
  try {
    const r = await fetch(FONTE); if (!r.ok) return;
    const css = await r.clone().text();
    await c.put(FONTE, r);
    await c.addAll([...new Set([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]))]); // addAll recusa repetidas
  } catch {}
}

addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(VERSAO);
  await c.addAll(ARQUIVOS.map(u => new Request(u, {cache: 'reload'})));
  await guardarFonte(c);
  await skipWaiting();
})()));

addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('treino-') && k !== VERSAO) await caches.delete(k);
  await clients.claim();
})()));

addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin !== location.origin && !/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSAO);
    const achado = await c.match(r, {ignoreVary: true});
    if (achado) return achado;
    if (r.mode === 'navigate') return (await c.match('./')) || fetch(r);
    return fetch(r);
  })());
});

addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({type: 'window', includeUncontrolled: true})
    .then(l => l.length ? l[0].focus() : clients.openWindow('./')));
});
