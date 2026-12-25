/* ============================================================================
 * inti.js — sesi, klien API, cache instan (SWR), antrean simpan, router
 * Halaman tidak pernah memanggil fetch langsung; selalu lewat Data / Kirim / T().
 * ========================================================================== */
'use strict';
var CFG = window.APP_CONFIG || {};
var DEMO = !!CFG.DEMO || !CFG.GAS_URL || /GANTI|XXXX/.test(CFG.GAS_URL);
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function tunda(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
function uid() { return window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 12); }
function santai(fn, ms) { if (window.requestIdleCallback) requestIdleCallback(fn, { timeout: ms || 1500 }); else setTimeout(fn, 250); }
function Galat(kode, pesan, kolom) { this.kode = kode || 'SERVER'; this.message = pesan || 'Terjadi kesalahan.'; this.kolom = kolom || null; }
Galat.prototype = Object.create(Error.prototype);
var Simpanan = {                                                    // penyimpanan peramban bisa ditolak (mode privat): selalu aman
  ambil: function (w, k) { try { return JSON.parse(window[w].getItem(k)); } catch (e) { return null; } },
  taruh: function (w, k, v) { try { window[w].setItem(k, JSON.stringify(v)); } catch (e) { } },
  buang: function (w, k) { try { window[w].removeItem(k); } catch (e) { } }
};

/* ---------- Sesi ---------- */
var Sesi = {
  me: null, setelan: {}, hariIni: '', versi: '',
  token: function () { return API.token; },
  simpanToken: function (t) { API.token = t; Simpanan.taruh('localStorage', 'pl_token', t); },
  terapkan: function (b) { this.me = b.me; this.setelan = b.setelan || {}; this.hariIni = b.hariIni; this.versi = b.versi; Simpanan.taruh('sessionStorage', 'pl_boot', b); },
  hapus: function () { Data.kosongkan(); API.token = ''; this.me = null; Simpanan.buang('localStorage', 'pl_token'); Simpanan.buang('sessionStorage', 'pl_boot'); },
  berakhir: function (pesan) { if (!this.me && !API.token) return; if (this.me && Kirim.menunggu()) Simpanan.taruh('sessionStorage', 'pl_tunda', { u: this.me.id, d: Kirim.ringkas() }); this.hapus(); App.tampilLogin(pesan || 'Sesi berakhir. Silakan masuk kembali.'); },
  manager: function () { return !!this.me && PL.PERAN_KEBAL.indexOf(this.me.peran) > -1; },
  /* Hak akses peran (v1.6). me.akses null = akses penuh (Manager Lab) */
  boleh: function (fitur, mode) { if (!this.me) return false; var a = this.me.akses; if (!a) return true; var v = a[fitur] || 'tidak'; return mode === 'ubah' ? v === 'crud' : v !== 'tidak'; },
  bolehModul: function (m, mode) { return this.boleh(PL.fiturModul(m), mode); },
  bolehHal: function (id) { var f = PL.fiturMenu(id); return !f || this.boleh(f, 'baca'); },
  bolehAksi: function (aksi, p) { return !this.me || PL.bolehAksi(this.me.akses, aksi, p, function (id) { return Data.baris('lampiran').filter(function (x) { return x.id === id; })[0]; }); },
  halAwal: function () { var self = this, f = PL.FITUR.filter(function (x) { return self.boleh(x.id, 'baca'); })[0]; return f ? f.menu[0] : 'tanpa-akses'; },
};
/* Tanggal "hari ini" memakai jam perangkat, zona WIB sama dengan server */
function hariIni() { var t = new Date(Date.now() + 7 * 3600e3); return t.toISOString().slice(0, 10); }
function waktuKini() { var t = new Date(Date.now() + 7 * 3600e3); return t.toISOString().slice(0, 19).replace('T', ' '); }

/* ---------- Klien API ---------- */
var API = {
  token: '', berjalan: 0, terakhir: 0,
  panggil: function (aksi, payload, o) {
    o = o || {}; var self = this, req = { action: aksi, token: this.token, payload: payload || {} }, tok = this.token;
    if (o.sesudah) req.payload._sesudah = o.sesudah;
    if (!o.diam) Muat.mulai();
    return this._kirim(req, o, 0).then(function (res) {
      if (!o.diam) Muat.selesai();
      if (tok === self.token && res.tokenBaru) Sesi.simpanToken(res.tokenBaru);
      if (res.nq > 0) kurasAntrean();
      if (!res.ok) { var er = res.error || {}; if (er.code === 'AUTH_REQUIRED' && tok === self.token && tok) Sesi.berakhir(er.message); if (er.akses && window.App) App.segarkanBoot(); throw new Galat(er.code, er.message, er.fields); }
      return o.lengkap ? res : res.data;
    }, function (e) { if (!o.diam) Muat.selesai(); throw e instanceof Galat ? e : new Galat('JARINGAN', 'Tidak dapat terhubung ke server.'); });
  },
  _kirim: function (req, o, coba) {
    var self = this, ulang = !o.sekali;                             // tulis pun aman diulang karena memakai kunci idempotensi (_idem)
    return this._angkut(req, o.batas || 45000).then(function (res) {
      if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 3) return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
      return res;
    }, function (e) {
      if (ulang && coba < 2 && navigator.onLine !== false) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
      throw new Galat('JARINGAN', e && e.name === 'AbortError' ? 'Server terlalu lama merespons. Coba lagi.' : e && e.pesan || 'Tidak dapat terhubung ke server.');
    });
  },
  _angkut: function (req, batas) {                                  // text/plain = tanpa preflight CORS
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, batas);
    return fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: c.signal })
      .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }, function (e) { clearTimeout(t); throw e; })
      .then(function (s) { try { return JSON.parse(s); } catch (e) { var g = new Error('x'); g.pesan = 'Balasan server tidak dikenali. Periksa URL /exec dan akses "Siapa saja" pada deployment.'; throw g; } });
  },
  hangatkan: function () { if (DEMO) return; try { var t = +sessionStorage.getItem('pl_hangat') || 0; if (Date.now() - t < 240000) return; sessionStorage.setItem('pl_hangat', Date.now()); } catch (e) { } try { fetch(CFG.GAS_URL + '?w=1', { mode: 'no-cors' }).catch(function () { }); } catch (e2) { } }
};
var kurasAntrean = tunda(function () { API.panggil('antrean.kuras', {}, { diam: true }).then(function () { Data.tandaiBasi('trialmix.list'); }).catch(function () { }); }, 800);
function T(aksi, payload, o) { payload = payload || {}; payload._idem = payload._idem || uid(); return API.panggil(aksi, payload, o); }

/* ---------- Data: tampilkan cache seketika, segarkan di latar ---------- */
function sidik(d) { var s = JSON.stringify(d), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h + ':' + s.length; }
var Data = {
  c: {}, jalan: {}, masa: 0, antre: null, SEGAR: 30000,
  kunci: function (a, p) { var s = JSON.stringify(p || {}); return s === '{}' ? a : a + '|' + s; },
  _urai: function (raw) { return raw && raw.k && raw.b ? { k: raw.k, d: PL.urai(raw), total: raw.total === undefined ? raw.b.length : raw.total } : { d: raw }; },
  pasang: function (k, raw) { var e = this._urai(raw); e.t = Date.now(); e.h = sidik(raw); this.c[k] = e; Kirim.terapkanUlang(); simpanSesi(); return e; },
  ada: function (a, p) { return !!this.c[this.kunci(a, p)]; },
  isi: function (a, p) { var e = this.c[this.kunci(a, p)]; return e ? e.d : null; },
  entri: function (a, p) { return this.c[this.kunci(a, p)]; },
  baris: function (m) { return this.isi(m + '.list') || []; },
  ambil: function (a, p, o) {
    o = o || {}; var k = this.kunci(a, p), e = this.c[k];
    if (e && !o.paksa) { if (e.basi || Date.now() - e.t > this.SEGAR) this._jaringan(a, p, k, true).catch(function () { }); return Promise.resolve(e.d); }
    return this._jaringan(a, p, k, false);
  },
  _jaringan: function (a, p, k, latar) {
    var self = this, m = this.masa;
    if (this.jalan[k]) return this.jalan[k];
    var pr = new Promise(function (ok, gagal) { if (!self.antre) { self.antre = []; setTimeout(function () { self._kirimAntre(); }, 0); } self.antre.push({ a: a, p: p || {}, ok: ok, gagal: gagal, diam: latar }); })
      .then(function (raw) {
        delete self.jalan[k]; var lama = self.c[k];
        if (m !== self.masa && lama) { lama.basi = true; return lama.d; }                    // hasil dari sebelum perubahan terakhir: jangan menimpa
        var e = self.pasang(k, raw); if (lama && lama.h !== e.h) Router.segarkanDiam(); return e.d;
      }, function (er) { delete self.jalan[k]; throw er; });
    this.jalan[k] = pr; return pr;
  },
  _kirimAntre: function () {
    var q = this.antre; this.antre = null;
    while (q && q.length) (function (paket) {
      var diam = paket.every(function (j) { return j.diam; });
      if (paket.length === 1) { API.panggil(paket[0].a, paket[0].p, { diam: diam }).then(paket[0].ok, paket[0].gagal); return; }
      API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: diam }).then(function (hasil) {
        paket.forEach(function (j, i) { var r = hasil[i] || {}, er = r.error || {}; if (r.tokenBaru) Sesi.simpanToken(r.tokenBaru); if (r.ok) j.ok(r.data); else { if (er.code === 'AUTH_REQUIRED') Sesi.berakhir(er.message); if (er.akses && window.App) App.segarkanBoot(); j.gagal(new Galat(er.code, er.message)); } });
      }, function (e) { paket.forEach(function (j) { j.gagal(e); }); });
    })(q.splice(0, 12));
  },
  muatDulu: function (daftar, segera) { var self = this, f = function () { if (!API.token) return; daftar.forEach(function (x) { var k = self.kunci(x[0], x[1]); if (!self.c[k] && !self.jalan[k]) self._jaringan(x[0], x[1], k, true).catch(function () { }); }); }; if (segera) f(); else santai(f, 600); },
  tandaiBasi: function (awalan) { var c = this.c; Object.keys(c).forEach(function (k) { if (!awalan || k.indexOf(awalan) === 0) c[k].basi = true; }); },
  kosongkan: function () { this.c = {}; this.jalan = {}; this.masa++; Kirim.daftar = []; try { Object.keys(sessionStorage).forEach(function (k) { if (/^pl_(d|boot|kirim|draf)/.test(k)) sessionStorage.removeItem(k); }); } catch (e) { } },
  /* Muat ulang halaman (F5) tidak mulai dari nol: isi terakhir disimpan per tab, dibuang saat keluar */
  simpanSesi: function () { if (!Sesi.me) return; var o = {}; Object.keys(Data.c).forEach(function (k) { var e = Data.c[k]; if (/^(audit|pengguna)/.test(k)) return; o[k] = e.k ? { r: PL.padat(e.d.filter(function (r) { return !r._sinkron; }), e.k), n: e.total } : { r: e.d }; }); Simpanan.taruh('sessionStorage', 'pl_d_' + Sesi.me.id, o); },
  pulihkan: function () { var o = Simpanan.ambil('sessionStorage', 'pl_d_' + (Sesi.me || {}).id) || {}, self = this; Object.keys(o).forEach(function (k) { var e = self._urai(o[k].r); if (o[k].n !== undefined) e.total = o[k].n; e.t = 0; e.basi = true; e.h = ''; self.c[k] = e; }); }
};
var simpanSesi = tunda(function () { santai(Data.simpanSesi, 2000); }, 1000);
window.addEventListener('pagehide', function () { Data.simpanSesi(); });

/* ---------- Lingkungan logika di peramban: aturan server dijalankan dulu pada data lokal ---------- */
var TABEL_LOKAL = { fg: 1, rm: 1, coa: 1, sampel: 1, kirim: 1, alat: 1, spek_produk: 1, spek_material: 1, trialmix: 1, tindak: 1 };
PL.env = {
  db: {
    all: function (t) { if (t === 'pengaturan') return Object.keys(Sesi.setelan).map(function (k) { return { id: k, nilai: Sesi.setelan[k] }; }); if (!TABEL_LOKAL[t]) return []; var e = Data.c[t + '.list']; if (!e) { if (t === 'tindak') return []; throw new Galat('BELUM_SIAP', t); } return e.d; },
    get: function (t, id) { return this.all(t).filter(function (r) { return r.id === id; })[0] || null; },
    insert: function (t, rows) { var e = Data.c[t + '.list']; if (!TABEL_LOKAL[t] || !e) return; e.d = e.d.concat(rows.map(function (r) { var o = {}; e.k.forEach(function (k) { o[k] = r[k] === undefined ? '' : r[k]; }); o._sinkron = 1; return o; })); if (e.total !== undefined) e.total += rows.length; },
    update: function (t, id, patch) { var e = Data.c[t + '.list']; if (!TABEL_LOKAL[t] || !e) return; if (patch.dihapus) { e.d = e.d.filter(function (r) { return r.id !== id; }); if (e.total) e.total--; return; } e.d = e.d.map(function (r) { if (r.id !== id) return r; var o = {}; Object.keys(r).forEach(function (k) { if (k.charAt(0) !== '_') o[k] = r[k]; }); e.k.forEach(function (k) { if (patch[k] !== undefined) o[k] = patch[k]; }); o._sinkron = 1; return o; }); }
  },
  hariIni: hariIni, waktu: waktuKini, prop: function () { return ''; }, urut: function () { return 0; }, setUrut: function () { }, antre: function () { }
};

/* ---------- Kirim: tampilan berubah seketika, penyimpanan berjalan di latar ---------- */
var Kirim = {
  daftar: [], sibuk: false, tertahan: false,
  /* Mengembalikan hasil lokal seketika. Kesalahan isian dilempar langsung tanpa menunggu server. */
  simpan: function (aksi, payload, o) {
    o = o || {}; var hasil = null, lokal = true, salinan = JSON.parse(JSON.stringify(payload));
    try { hasil = PL.A[aksi].fn({ u: Sesi.me }, salinan); }
    catch (e) { if (e.kode === 'BELUM_SIAP') lokal = false; else throw new Galat(e.kode || 'VALIDATION', e.message, e.kolom); }
    var q = { id: uid(), aksi: aksi, payload: payload, lokal: lokal, hasil: hasil, modul: aksi.split('.')[0], sukses: o.sukses, saatGagal: o.saatGagal, saatBeres: o.saatBeres };
    q.payload._idem = q.id; Data.masa++; this.daftar.push(q); this.ingat(); this.lanjut(); Indikator.gambar(); simpanSesi();
    return { lokal: lokal, data: hasil, janji: new Promise(function (ok) { q.ok = ok; }) };
  },
  terapkanUlang: function () { this.daftar.forEach(function (q) { if (!q.lokal) return; try { PL.A[q.aksi].fn({ u: Sesi.me }, JSON.parse(JSON.stringify(q.payload))); } catch (e) { } }); },
  lanjut: function () {
    var self = this, q = this.daftar[0]; if (!q || this.sibuk) return; this.sibuk = true;
    var pl = JSON.parse(JSON.stringify(q.payload));
    API.panggil(q.aksi, pl, { diam: true }).then(function (d) {
      self.sibuk = false; self.tertahan = false; self.daftar.shift(); self.ingat(); self.beres(q, d); Indikator.gambar(true); self.lanjut();
    }, function (e) {
      self.sibuk = false;
      if (!API.token) return;
      if (e.kode === 'JARINGAN' || e.kode === 'SERVER_BUSY') { self.tertahan = true; Indikator.gambar(); clearTimeout(self.tik); self.tik = setTimeout(function () { self.lanjut(); }, 15000); return; }
      self.daftar.shift(); self.ingat(); self.batalkan(q, e); Indikator.gambar(); self.lanjut();
    });
  },
  beres: function (q, d) {
    Data.masa++; var m = d && d.modul || q.modul, e = Data.c[m + '.list'];
    if (e && d && d.baris) {                                        // ganti baris sementara dengan baris resmi dari server
      var br = {}, sem = q.hasil && (q.hasil.id || q.hasil.ref), ganti = false; e.k.forEach(function (k) { br[k] = d.baris[k] === undefined ? '' : d.baris[k]; });
      e.d = e.d.filter(function (r) { return !(r.id === br.id && sem !== br.id && !ganti); }).map(function (r) { if (r.id === sem || r.id === br.id) { ganti = true; return br; } return r; });
      if (!ganti) e.d = e.d.concat([br]);
    }
    if (q.modul === 'tindak' && Data.c['tindak.list']) Data.c['tindak.list'].d.forEach(function (r) { delete r._sinkron; });
    Data.tandaiBasi();
    if (q.sukses) Toast(q.sukses.replace('{id}', d && (d.id || d.ref) || ''), 'ok');
    if (q.saatBeres) q.saatBeres(d); q.ok && q.ok(d); simpanSesi(); Router.segarkanDiam(true);
  },
  batalkan: function (q, e) {                                       // ditolak server: kembalikan ke data server, tawarkan perbaikan
    Data.masa++; ['fg', 'rm', 'coa', 'sampel', 'kirim', 'alat', 'spek_produk', 'spek_material', 'trialmix', 'tindak'].forEach(function (m) { var k = m + '.list'; if (Data.c[k]) { Data.c[k].basi = true; if (Data.c[k].d.some(function (r) { return r._sinkron; })) Data._jaringan(k, {}, k, false).then(function () { Router.segarkanDiam(true); }, function () { }); } });
    Toast('Belum tersimpan: ' + e.message, 'salah', q.saatGagal ? { teks: 'Perbaiki', fn: function () { q.saatGagal(e); } } : null);
  },
  menunggu: function () { return this.daftar.length; },
  ringkas: function () { return this.daftar.map(function (q) { return { id: q.id, aksi: q.aksi, payload: q.payload, modul: q.modul, lokal: q.lokal }; }); },
  ingat: function () { Simpanan.taruh('sessionStorage', 'pl_kirim', this.ringkas()); },
  /* Sesi habis saat ada perubahan tertunda: lanjutkan setelah pengguna yang SAMA masuk kembali */
  lanjutkanTertunda: function () { var t = Simpanan.ambil('sessionStorage', 'pl_tunda'); Simpanan.buang('sessionStorage', 'pl_tunda'); if (t && t.u === Sesi.me.id) this.pulihkan(t.d); },
  pulihkan: function (isi) { var a = isi || Simpanan.ambil('sessionStorage', 'pl_kirim') || []; if (!a.length) return; this.daftar = a.map(function (q) { q.sukses = 'Perubahan yang tertunda sudah tersimpan.'; return q; }); this.terapkanUlang(); this.lanjut(); Indikator.gambar(); }
};
window.addEventListener('online', function () { Kirim.lanjut(); Indikator.gambar(); });
window.addEventListener('offline', function () { Indikator.gambar(); });
window.addEventListener('beforeunload', function (e) { if (Kirim.menunggu()) { e.preventDefault(); e.returnValue = ''; } });

/* ---------- Router: halaman lama ditukar sekali jadi, tanpa layar putih ---------- */
var Halaman = {};
var Router = {
  seq: 0, kini: '', q: {}, keadaan: {},
  urai: function () { var h = location.hash.replace(/^#\/?/, ''), a = h.split('?'), q = {}; (a[1] || '').split('&').forEach(function (x) { if (!x) return; var b = x.split('='); q[decodeURIComponent(b[0])] = decodeURIComponent(b[1] || ''); }); return { id: a[0] || 'dashboard', q: q }; },
  ke: function (id, q) { var s = Object.keys(q || {}).filter(function (k) { return q[k] !== '' && q[k] !== undefined; }).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(q[k]); }).join('&'), h = '#/' + id + (s ? '?' + s : ''); if (location.hash === h) this.tampil(); else location.hash = h; },
  keadaanHal: function (id) { return this.keadaan[id] = this.keadaan[id] || {}; },
  tampil: function (diam) {
    if (!Sesi.me) return; var r = this.urai(), hal = Halaman[r.id], self = this, seq = ++this.seq;
    if (!hal || (hal.manager && !Sesi.manager()) || !Sesi.bolehHal(r.id)) { var awal = Sesi.halAwal(); if (hal && r.id !== 'dashboard' && r.id !== awal) Toast('Peran Anda tidak diberi akses ke menu ini.', 'info'); if (r.id !== awal) location.hash = '#/' + awal; return; }
    var pindah = this.kini !== r.id; this.kini = r.id; this.q = r.q; Shell.aktif(r.id, hal);
    var isi = $('#isi'), perlu = (hal.muat ? hal.muat(r.q) : []), belum = perlu.filter(function (x) { return !Data.ada(x[0], x[1]); });
    var gambar = function () { if (seq !== self.seq) return; var el = document.createElement('div'); el.className = 'hal'; hal.gambar(el, { q: r.q, s: self.keadaanHal(r.id) }); isi.replaceChildren(el); if (hal.pasang) hal.pasang(el, { q: r.q, s: self.keadaanHal(r.id) }); if (pindah) window.scrollTo(0, 0); };
    if (!belum.length) { gambar(); perlu.forEach(function (x) { Data.ambil(x[0], x[1]).catch(function () { }); }); return; }
    var kerangka = setTimeout(function () { if (seq === self.seq && !diam) { isi.innerHTML = Kerangka(hal.kerangka); if (pindah) window.scrollTo(0, 0); } }, 90);
    Promise.all(perlu.map(function (x) { return Data.ambil(x[0], x[1]); })).then(function () { clearTimeout(kerangka); gambar(); }, function (e) {
      clearTimeout(kerangka); if (seq !== self.seq || !Sesi.me) return;
      isi.innerHTML = '<div class="hal"><div class="kartu kosong">' + ik('cloud_off') + '<h3>Data belum bisa dimuat</h3><p>' + esc(e.message) + '</p><button class="tbl emas" data-aksi="muat-ulang">Coba lagi</button></div></div>';
    });
  },
  /* Data berubah di latar: gambar ulang tanpa menggeser layar; ditunda bila pengguna sedang mengetik */
  segarkanDiam: tunda(function () {
    if (!Sesi.me) return; var hal = Halaman[Router.kini]; if (!hal || hal.tanpaSegar) return;
    var f = document.activeElement, isi = $('#isi'); if (f && isi.contains(f) && /^(INPUT|SELECT|TEXTAREA)$/.test(f.tagName) && hal.segarSebagian) { hal.segarSebagian($('.hal', isi), { q: Router.q, s: Router.keadaanHal(Router.kini) }); }
    else { var y = window.scrollY, gx = $$('.tabel-gulir', isi).map(function (t) { return t.scrollLeft; }); Router.tampil(true); window.scrollTo(0, y); $$('.tabel-gulir', isi).forEach(function (t, i) { t.scrollLeft = gx[i] || 0; }); }
    if (window.Laci && Laci.segarkan) Laci.segarkan();
  }, 60)
};
window.addEventListener('hashchange', function () { Tutup.semua(); Router.tampil(); });
/* Niat: kursor/jari menyentuh menu → datanya diambil sebelum klik selesai */
['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
  document.addEventListener(ev, function (e) { var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a || !Sesi.me) return; var id = a.getAttribute('href').slice(2).split('?')[0], h = Halaman[id]; if (h && h.muat && Sesi.bolehHal(id)) Data.muatDulu(h.muat({}), true); }, { passive: true });
});
/* Perubahan dari pengguna lain: cek ringan hanya saat tab terlihat dan dipakai */
var sentuh = Date.now(); ['pointerdown', 'keydown'].forEach(function (e) { document.addEventListener(e, function () { sentuh = Date.now(); }, { passive: true }); });
setInterval(function () { if (!Sesi.me || document.hidden || Kirim.menunggu() || Date.now() - sentuh > 600000) return; var h = Halaman[Router.kini]; if (h && h.muat) h.muat(Router.q).forEach(function (x) { Data.ambil(x[0], x[1]).catch(function () { }); }); }, 90000);
document.addEventListener('visibilitychange', function () { if (!document.hidden && Sesi.me) { var h = Halaman[Router.kini]; if (h && h.muat) h.muat(Router.q).forEach(function (x) { Data.ambil(x[0], x[1]).catch(function () { }); }); } });
