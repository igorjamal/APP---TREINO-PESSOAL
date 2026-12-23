// Uso offline: guarda o app inteiro na instalação e responde pelo cache.
// Mudou qualquer arquivo? Suba o número da versão, senão o celular continua com a cópia antiga.
const VERSAO = 'treino-v11';
// Fotos e fonte ficam à parte e passam de uma versão para a outra. Trocou uma foto mantendo o nome? Suba este número também.
const FOTOS = 'fotos-1';
const FONTE = 'https://fonts.googleapis.com/css2?family=Figtree:wght@300;400;500;600&display=swap';
importScripts('data.js');

const fotos = new Set(['u1', 'u2', 'l1', 'l2', 'off'].map(k => `img/hero-${k}.webp`));
for (const [id, x] of Object.entries(E)) for (const i of [1, 2]) fotos.add(`img/${x.p || id}-${i}.webp`);
for (const a of AVOID) fotos.add(`img/${a[0]}-1.webp`);
const ARQUIVOS = ['./', 'app.css', 'data.js', 'along.js', 'store.js', 'copia.js', 'nuvem.js', 'alerta.js', 'app.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

// Traz um arquivo para o cache de fotos: usa o que já houver no aparelho (de qualquer versão) e só baixa o que falta.
async function trazer(c, u) {
  let r = await caches.match(u, {ignoreVary: true});
  if (r && await c.match(u, {ignoreVary: true})) return r;
  r ||= await fetch(u);
  if (!r.ok) throw new Error(`${r.status} ${u}`);
  await c.put(u, r.clone());
  return r;
}
// A fonte vem do Google: se falhar, o app instala assim mesmo e usa a fonte do sistema.
async function guardarFonte(c) {
  try {
    const css = await (await trazer(c, FONTE)).text();
    await Promise.all([...new Set([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]))].map(u => trazer(c, u)));
  } catch {}
}

addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(VERSAO), f = await caches.open(FOTOS);
  await Promise.all([c.addAll(ARQUIVOS.map(u => new Request(u, {cache: 'reload'}))), ...[...fotos].map(u => trazer(f, u)), guardarFonte(f)]);
  await skipWaiting();
})()));

addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (/^(treino|fotos)-/.test(k) && k !== VERSAO && k !== FOTOS) await caches.delete(k);
  await clients.claim();
})()));

// O Perfil pergunta qual versão está em uso.
addEventListener('message', e => { if (e.data === 'versao') e.ports[0]?.postMessage(VERSAO.replace('treino-v', '')); });

addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin !== location.origin && !/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSAO);
    const achado = await c.match(r, {ignoreVary: true}) || await (await caches.open(FOTOS)).match(r, {ignoreVary: true});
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
