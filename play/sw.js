// Keeps the game working without a connection. build.py writes sw.js from sw.template.js.
const VERSION = 'chess-bingo-78819318b458', ENGINE = 'chess-bingo-engine';
const FILES = ["anim.js", "be.js", "bg.js", "icon.png", "index.html", "intro.js", "manifest.webmanifest", "mqtt.min.js", "p/cburnett/bB.svg", "p/cburnett/bK.svg", "p/cburnett/bN.svg", "p/cburnett/bP.svg", "p/cburnett/bQ.svg", "p/cburnett/bR.svg", "p/cburnett/wB.svg", "p/cburnett/wK.svg", "p/cburnett/wN.svg", "p/cburnett/wP.svg", "p/cburnett/wQ.svg", "p/cburnett/wR.svg", "p/chessnut/bB.svg", "p/chessnut/bK.svg", "p/chessnut/bN.svg", "p/chessnut/bP.svg", "p/chessnut/bQ.svg", "p/chessnut/bR.svg", "p/chessnut/wB.svg", "p/chessnut/wK.svg", "p/chessnut/wN.svg", "p/chessnut/wP.svg", "p/chessnut/wQ.svg", "p/chessnut/wR.svg", "p/merida/bB.svg", "p/merida/bK.svg", "p/merida/bN.svg", "p/merida/bP.svg", "p/merida/bQ.svg", "p/merida/bR.svg", "p/merida/wB.svg", "p/merida/wK.svg", "p/merida/wN.svg", "p/merida/wP.svg", "p/merida/wQ.svg", "p/merida/wR.svg", "sf/stockfish-17.1-lite-single-03e3232.js", "sf/stockfish-17.1-lite-single-03e3232.wasm", "touch-icon.png", "u.js", "v17.js", "web.js", "x.js"];
const isEngine = f => f.startsWith('sf/');
const fresh = f => new Request(f, { cache: 'reload' });

self.addEventListener('install', e => e.waitUntil((async () => {
  await (await caches.open(VERSION)).addAll(FILES.filter(f => !isEngine(f)).map(fresh));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('chess-bingo-') && k !== VERSION && k !== ENGINE) await caches.delete(k);
  const engine = await caches.open(ENGINE), keep = FILES.map(f => new URL(f, registration.scope).href);
  for (const r of await engine.keys()) if (!keep.includes(r.url)) await engine.delete(r);
  await self.clients.claim();
})()));

// The engine is large, so it is stored when it is first used, or when the Home Screen version asks.
self.addEventListener('message', e => {
  if (e.data === 'engine') e.waitUntil((async () => {
    const c = await caches.open(ENGINE);
    for (const f of FILES.filter(isEngine)) if (!await c.match(f)) await c.add(fresh(f));
  })());
});

self.addEventListener('fetch', e => {
  const url = e.request.url.split(/[?#]/)[0];
  if (e.request.method !== 'GET' || !url.startsWith(registration.scope)) return;
  const file = url.slice(registration.scope.length) || 'index.html';
  if (!FILES.includes(file)) return;
  e.respondWith((async () => {
    const c = await caches.open(isEngine(file) ? ENGINE : VERSION);
    const hit = await c.match(file);
    if (hit) return hit;
    const r = await fetch(e.request);
    if (r.ok) await c.put(file, r.clone());
    return r;
  })());
});
