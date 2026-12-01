// Funzionamento offline + aggiornamenti sicuri
const CACHE = 'avvento-v20';
const FILES = [
 "./",
 "apple-touch-icon.png",
 "case/anta-1.png",
 "case/anta-10.png",
 "case/anta-11.png",
 "case/anta-12.png",
 "case/anta-13.png",
 "case/anta-14.png",
 "case/anta-15.png",
 "case/anta-16.png",
 "case/anta-17.png",
 "case/anta-18.png",
 "case/anta-19.png",
 "case/anta-2.png",
 "case/anta-20.png",
 "case/anta-21.png",
 "case/anta-23.png",
 "case/anta-3.png",
 "case/anta-4.png",
 "case/anta-5.png",
 "case/anta-6.png",
 "case/anta-7.png",
 "case/anta-8.png",
 "case/anta-9.png",
 "case/luce-1.png",
 "case/luce-10.png",
 "case/luce-11.png",
 "case/luce-12.png",
 "case/luce-13.png",
 "case/luce-14.png",
 "case/luce-15.png",
 "case/luce-16.png",
 "case/luce-17.png",
 "case/luce-18.png",
 "case/luce-19.png",
 "case/luce-2.png",
 "case/luce-20.png",
 "case/luce-21.png",
 "case/luce-23.png",
 "case/luce-3.png",
 "case/luce-4.png",
 "case/luce-5.png",
 "case/luce-6.png",
 "case/luce-7.png",
 "case/luce-8.png",
 "case/luce-9.png",
 "cornice-bonus.png",
 "cornice-lunga.png",
 "cornice.png",
 "film/1.jpg",
 "film/10.jpg",
 "film/11.jpg",
 "film/12.jpg",
 "film/13.jpg",
 "film/14.jpg",
 "film/15.jpg",
 "film/16.jpg",
 "film/17.jpg",
 "film/18.jpg",
 "film/19.jpg",
 "film/2.jpg",
 "film/20.jpg",
 "film/21.jpg",
 "film/22.jpg",
 "film/23.jpg",
 "film/24.jpg",
 "film/3.jpg",
 "film/4.jpg",
 "film/5.jpg",
 "film/6.jpg",
 "film/7.jpg",
 "film/8.jpg",
 "film/9.jpg",
 "favicon.ico",
 "favicon-32.png",
 "icona-192.png",
 "icona-512.png",
 "icona-maskable.png",
 "index.html",
 "luci-a.png",
 "luci-b.png",
 "luci/luce-casa-1.png",
 "luci/luce-casa-10.png",
 "luci/luce-casa-11.png",
 "luci/luce-casa-12.png",
 "luci/luce-casa-13.png",
 "luci/luce-casa-14.png",
 "luci/luce-casa-15.png",
 "luci/luce-casa-16.png",
 "luci/luce-casa-17.png",
 "luci/luce-casa-18.png",
 "luci/luce-casa-19.png",
 "luci/luce-casa-2.png",
 "luci/luce-casa-20.png",
 "luci/luce-casa-21.png",
 "luci/luce-casa-22.png",
 "luci/luce-casa-23.png",
 "luci/luce-casa-24.png",
 "luci/luce-casa-3.png",
 "luci/luce-casa-4.png",
 "luci/luce-casa-5.png",
 "luci/luce-casa-6.png",
 "luci/luce-casa-7.png",
 "luci/luce-casa-8.png",
 "luci/luce-casa-9.png",
 "manifest.webmanifest",
 "sfondo.jpg"
];
self.addEventListener('install', e => {
  // 'reload' = scarica sempre dalla rete, mai dalla copia vecchia del browser
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // musica: la gestisce il browser (richieste a pezzi), il service worker non la tocca
  if (req.destination === 'audio' || /\.mp3$/.test(new URL(req.url).pathname) || req.headers.has('range')) return;
  const pagina = req.mode === 'navigate' || req.destination === 'document' || /\.(html|js|webmanifest)$/.test(new URL(req.url).pathname) || new URL(req.url).pathname.endsWith('/');
  if (pagina){
    // pagina e codice: prima la rete (sempre aggiornati), la memoria solo se offline
    e.respondWith(fetch(req, {cache: 'no-store'}).then(r => {
      if (r && r.ok){ const copia = r.clone(); caches.open(CACHE).then(c => c.put(req, copia)) }
      return r;
    }).catch(() => caches.match(req, {ignoreSearch: true})));
    return;
  }
  // immagini: prima la memoria (veloce), intanto si aggiornano dalla rete
  e.respondWith(caches.open(CACHE).then(async c => {
    const salvato = await c.match(req, {ignoreSearch: true});
    const rete = fetch(req).then(r => { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(() => salvato);
    return salvato || rete;
  }));
});
