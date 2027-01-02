/* Service worker PENTALABS: hanya menyimpan berkas tampilan. Data (Google Apps Script) TIDAK PERNAH di-cache.
   Naikkan VERSI setiap kali berkas tampilan diperbarui. */
const VERSI = 'pentalabs-2.0.2';
const V = '?v=2.0.2';
const ASET = ['./', './index.html', './manifest.json', './css/style.css' + V, './js/config.js', ...['ikon', 'logika', 'inti', 'ui', 'halaman', 'trialmix', 'laporan', 'app', 'ekspor', 'pratinjau-export', 'huruf-coa'].map((n) => './js/' + n + '.js' + V), ...[400, 500, 600, 700].map((w) => './fonts/poppins-' + w + '.woff2'), './ikon/icon-192.png', './ikon/icon-512.png', './ikon/favicon.png', './ikon/apple-touch-icon.png', './ikon/logo.png', './ikon/lab.jpg'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSI).then((c) => c.addAll(ASET.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('pentalabs-') && k !== VERSI).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;                 // API GAS & Google: langsung ke jaringan
  const simpan = (r) => { if (r.ok) { const s = r.clone(); caches.open(VERSI).then((c) => c.put(e.request, s)); } return r; };
  if (e.request.mode === 'navigate' || u.pathname.endsWith('/js/config.js')) {                  // jaringan dulu, cadangan offline
    e.respondWith(fetch(e.request).then(simpan).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))); return;
  }
  e.respondWith(caches.match(e.request).then((r) => { const baru = fetch(e.request).then(simpan); if (r) { baru.catch(() => { }); return r; } return baru; }));   // cache dulu, segarkan di latar
});
