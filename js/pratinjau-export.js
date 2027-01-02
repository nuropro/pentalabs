/* pratinjau-export.js · pratinjau laporan, lalu unduh PDF atau PNG. Tanpa pustaka.
 * Satu susunan halaman (Dok) dipakai untuk PDF dan kanvas, jadi pratinjau, PDF, dan PNG selalu sama.
 * Lembar cetak polos secara bawaan: header dan footer hanya muncul bila tampilan.kepala / tampilan.kaki diisi. */
(function (global) {
  'use strict';

  /* ---------- lebar huruf Helvetica (per 1000), dikelompokkan menurut lebarnya */
  var KELOMPOK = {
    H: { 191: "'", 222: 'ijl', 260: '|', 278: ' !,./:;I[\\]ft', 333: '()-`r', 334: '{}', 355: '"', 389: '*', 469: '^', 500: 'Jcksvxyz', 584: '+<=>~', 611: 'FTZ', 667: '&ABEKPSVXY', 722: 'CDHNRUw', 778: 'GOQ', 833: 'Mm', 889: '%', 944: 'W', 1015: '@' },
    HB: { 238: "'", 278: ' ,./I\\ijl', 280: '|', 333: '!()-:;[]`ft', 389: '*r{}', 474: '"', 500: 'z', 584: '+<=>^~', 611: 'FLTZ?bdghnopqu', 667: 'EPSVXY', 722: '&ABCDHKNRU', 778: 'GOQw', 833: 'M', 889: '%m', 944: 'W', 975: '@' }
  };
  var LEBAR = {};
  Object.keys(KELOMPOK).forEach(function (f) { LEBAR[f] = {}; Object.keys(KELOMPOK[f]).forEach(function (w) { KELOMPOK[f][w].split('').forEach(function (c) { LEBAR[f][c] = +w; }); }); });

  /* ---------- huruf tambahan (TrueType): { k, nama, ps, tebal, css, naik, turun, kapital, batas, w: lebar kode 32-255, ttf: base64 }. Dipakai lewat teks(..., { f: k }) */
  var HURUF = {};
  function tambahHuruf(h) {
    if (HURUF[h.k]) return Promise.resolve(); HURUF[h.k] = h; LEBAR[h.k] = {}; h.w.forEach(function (w, i) { LEBAR[h.k][String.fromCharCode(32 + i)] = w; });
    h.isi = atob(h.ttf); var a = new Uint8Array(h.isi.length), i; for (i = 0; i < a.length; i++) a[i] = h.isi.charCodeAt(i);
    try { return new FontFace(h.nama, a.buffer, { weight: h.tebal ? 'bold' : 'normal' }).load().then(function (f) { document.fonts.add(f); }, function () { }); } catch (e) { return Promise.resolve(); }   // gagal: kanvas memakai huruf cadangan, lebarnya tetap disamakan
  }

  function latin(s) {
    return String(s == null ? '' : s).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g, '...').replace(/\u2022/g, '\u00b7').replace(/\t/g, ' ').replace(/[^\n\x20-\x7e\xa0-\xff]/g, '?');
  }
  function lebar(s, f, z) { s = latin(s); var n = 0, i; for (i = 0; i < s.length; i++) n += LEBAR[f][s[i]] || 556; return n * z / 1000; }
  function bungkus(s, f, z, maks) {
    var out = [];
    latin(s).split('\n').forEach(function (par) {
      var b = '';
      par.split(/ +/).forEach(function (k) {
        while (lebar(k, f, z) > maks && k.length > 1) {                      // kata lebih panjang dari kolom: dipotong
          if (b) { out.push(b); b = ''; }
          var n = k.length; while (n > 1 && lebar(k.slice(0, n), f, z) > maks) n--;
          out.push(k.slice(0, n)); k = k.slice(n);
        }
        var t = b ? b + ' ' + k : k;
        if (b && lebar(t, f, z) > maks) { out.push(b); b = k; } else b = t;
      });
      out.push(b);
    });
    return out;
  }

  /* ---------- dokumen: daftar halaman berisi perintah gambar */
  var KERTAS = { A4: [595.28, 841.89], F4: [609.45, 935.43] };
  function Dok(o) {
    o = o || {}; var k = KERTAS[o.kertas] || KERTAS.A4;
    this.W = o.lanskap ? k[1] : k[0]; this.H = o.lanskap ? k[0] : k[1]; this.hal = []; this.gbr = null; this.baru();
  }
  Dok.prototype = {
    baru: function () { this.isi = []; this.hal.push(this.isi); return this; },
    teks: function (x, y, s, o) {
      o = o || {}; var f = o.f || 'H', z = o.z || 10, t = latin(s).replace(/\n/g, ' '), w = lebar(t, f, z);
      if (o.rata === 'tengah') x -= w / 2; if (o.rata === 'kanan') x -= w;
      this.isi.push({ j: 'teks', x: x, y: y, s: t, f: f, z: z, w: o.w || '#111827', l: w }); return this;
    },
    paragraf: function (x, y, s, o) {
      var me = this, z = o.z || 10, j = o.jarak || z * 1.45;
      bungkus(s, o.f || 'H', z, o.maks).forEach(function (b) { if (o.bawah && y > o.bawah) { me.baru(); y = o.atas || 56; } me.teks(x, y, b, o); y += j; });
      return y;
    },
    garis: function (x1, y1, x2, y2, t, w) { this.isi.push({ j: 'garis', x: x1, y: y1, x2: x2, y2: y2, t: t || 0.5, w: w || '#111827' }); return this; },
    kotak: function (x, y, l, t, w) { this.isi.push({ j: 'kotak', x: x, y: y, l: l, t: t, w: w }); return this; },
    logo: function (g, x, y, t) { if (!g) return 0; this.gbr = g; var l = t * g.l / g.t; this.isi.push({ j: 'logo', x: x, y: y, l: l, t: t }); return l; }
  };

  /* ---------- susunan tabel */
  function tulis(v, t) {
    if (v === null || v === undefined || v === '') return '-';
    if (t === 'uang') return 'Rp ' + Number(v).toLocaleString('id-ID');
    if (t === 'angka') return Number(v).toLocaleString('id-ID');
    if (t === 'tgl') { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(v); return m ? m[3] + '-' + m[2] + '-' + m[1] : String(v); }
    return String(v);
  }
  function susunTabel(L, op) {
    var o = op.tampilan, f = op.format || tulis, K = L.kolom, B = L.baris || [], z = 8.5;
    var d = new Dok({ kertas: o.kertas, lanskap: o.lanskap === undefined ? K.length > 6 : o.lanskap }), x = 36, LT = d.W - 72, atas = o.kepala ? 44 : 36, bawah = d.H - (o.kaki ? 46 : 36), y = atas - 8;
    var kanan = function (i) { return K[i][1] === 'uang' || K[i][1] === 'angka'; };
    var mau = K.map(function (k, i) { var m = lebar(k[0], 'HB', z); B.slice(0, 400).forEach(function (b) { m = Math.max(m, lebar(f(b[i], k[1]), 'H', z)); }); return Math.min(m, 230) + 12; });
    var jum = mau.reduce(function (a, b) { return a + b; }, 0), tetap = 0, lentur = 0, bisa = function (i) { return K[i][1] === 'teks' && mau[i] > 70; };
    mau.forEach(function (w, i) { if (bisa(i)) lentur += w; else tetap += w; });
    var kw = mau.map(function (w, i) { return jum <= LT || !lentur || tetap > LT * 0.8 ? w * LT / jum : bisa(i) ? w * (LT - tetap) / lentur : w; });
    function kepala() {
      var ds = K.map(function (k, i) { return bungkus(k[0], 'HB', z, kw[i] - 12); }), t = Math.max.apply(null, ds.map(function (a) { return a.length; })) * 11 + 7, cx = x;
      if (o.warna) d.kotak(x, y, LT, t, o.warna); else d.garis(x, y, x + LT, y, 0.8);
      ds.forEach(function (a, i) { a.forEach(function (s, r) { d.teks(kanan(i) ? cx + kw[i] - 6 : cx + 6, y + 12 + r * 11, s, { f: 'HB', z: z, w: o.warna ? '#FFFFFF' : '', rata: kanan(i) ? 'kanan' : '' }); }); cx += kw[i]; });
      y += t; if (!o.warna) d.garis(x, y, x + LT, y, 0.8);
    }
    var geser = d.logo(op.logo, x, y, 44); if (geser) geser += 10;
    y += 16; bungkus(L.judul, 'HB', 15, LT - geser).forEach(function (s) { d.teks(x + geser, y, s, { f: 'HB', z: 15 }); y += 17; });
    if (L.subjudul) bungkus(L.subjudul, 'H', 9.5, LT - geser).forEach(function (s) { d.teks(x + geser, y, s, { z: 9.5, w: '#4B5563' }); y += 13; });
    y = Math.max(y + 4, atas + (geser ? 48 : 0)); kepala();
    B.forEach(function (b, n) {
      var ds = K.map(function (k, i) { return bungkus(f(b[i], k[1]), 'H', z, kw[i] - 12); }), t = Math.max.apply(null, ds.map(function (a) { return a.length; })), awal = 0;
      while (awal < t) {
        var muat = Math.min(t - awal, Math.floor((bawah - y - 6) / 11));
        if (muat < 1 || (muat < t - awal && t < 30)) { d.baru(); y = atas; kepala(); muat = Math.min(t - awal, Math.floor((bawah - y - 6) / 11)); }   // baris pendek tidak dibelah
        var h = muat * 11 + 6, cx = x; if (o.belang && n % 2) d.kotak(x, y, LT, h, '#F6F8F9');
        ds.forEach(function (a, i) { a.slice(awal, awal + muat).forEach(function (s, r) { d.teks(kanan(i) ? cx + kw[i] - 6 : cx + 6, y + 11 + r * 11, s, { z: z, rata: kanan(i) ? 'kanan' : '' }); }); cx += kw[i]; });
        y += h; d.garis(x, y, x + LT, y, 0.4, '#E5E7EB'); awal += muat;
      }
    });
    if (!B.length) { d.teks(x + 6, y + 16, 'Tidak ada data.', { z: 9.5, w: '#4B5563' }); y += 24; }
    var T = L.total || []; if (T.length && y + 18 + T.length * 15 > bawah) { d.baru(); y = atas; }
    y += 18; T.forEach(function (t) { d.teks(x + 6, y, t[0], { z: 10 }); d.teks(x + 280, y, f(t[1], t[2]), { f: 'HB', z: 10, rata: 'kanan' }); y += 15; });
    return d;
  }
  /** Header dan footer, hanya bila diminta. */
  function bingkai(d, o) {
    [['kepala', 22], ['kaki', d.H - 20]].forEach(function (b) {
      var v = o[b[0]]; if (!v) return; if (typeof v === 'string') v = { kiri: v };
      d.hal.forEach(function (h, i) {
        var data = { halaman: i + 1, jumlah: d.hal.length, tanggal: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }), pencetak: o.pencetak || '' }; d.isi = h;
        [['kiri', 36, ''], ['tengah', d.W / 2, 'tengah'], ['kanan', d.W - 36, 'kanan']].forEach(function (p) { if (v[p[0]]) d.teks(p[1], b[1], v[p[0]].replace(/\{(\w+)\}/g, function (m, k) { return k in data ? data[k] : m; }), { z: 7.5, w: '#4B5563', rata: p[2] }); });
      });
    });
    return d;
  }

  /* ---------- keluaran PDF */
  function rgb(h) { return [1, 3, 5].map(function (i) { return (parseInt(h.substr(i, 2), 16) / 255).toFixed(3); }).join(' '); }
  function pdf(d) {
    var n2 = function (v) { return v.toFixed(2); }, ob = [], n = d.hal.length, dasar = d.gbr ? 6 : 5, pakai = Object.keys(HURUF).filter(function (k) { return d.hal.some(function (isi) { return isi.some(function (p) { return p.f === k; }); }); }), dasarAda = !pakai.length || d.hal.some(function (isi) { return isi.some(function (p) { return p.f === 'H' || p.f === 'HB'; }); }), awal = dasar + pakai.length * 3, out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', pos = [];
    ob.push('<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Count ' + n + ' /Kids [' + d.hal.map(function (x, i) { return (awal + i * 2) + ' 0 R'; }).join(' ') + '] >>');
    ['Helvetica', 'Helvetica-Bold'].forEach(function (f) { ob.push('<< /Type /Font /Subtype /Type1 /BaseFont /' + f + ' /Encoding /WinAnsiEncoding >>'); });
    if (d.gbr) { var b = atob(d.gbr.b64); ob.push('<< /Type /XObject /Subtype /Image /Width ' + d.gbr.l + ' /Height ' + d.gbr.t + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + b.length + ' >>\nstream\n' + b + '\nendstream'); }
    pakai.forEach(function (k, i) {
      var h = HURUF[k], no = dasar + i * 3, nm = '/' + (h.tebal ? 'PLDOKB' : 'PLDOKA') + '+' + h.ps;
      ob.push('<< /Type /Font /Subtype /TrueType /BaseFont ' + nm + ' /Encoding /WinAnsiEncoding /FirstChar 32 /LastChar 255 /Widths [' + h.w.join(' ') + '] /FontDescriptor ' + (no + 1) + ' 0 R >>',
        '<< /Type /FontDescriptor /FontName ' + nm + ' /Flags 32 /FontBBox [' + h.batas.join(' ') + '] /ItalicAngle 0 /Ascent ' + h.naik + ' /Descent ' + h.turun + ' /CapHeight ' + h.kapital + ' /StemV ' + (h.tebal ? 140 : 80) + ' /FontFile2 ' + (no + 2) + ' 0 R >>',
        '<< /Length ' + h.isi.length + ' /Length1 ' + h.isi.length + ' >>\nstream\n' + h.isi + '\nendstream');
    });
    d.hal.forEach(function (isi, i) {
      var s = isi.map(function (p) {
        if (p.j === 'teks') return 'BT ' + rgb(p.w) + ' rg /' + p.f + ' ' + p.z + ' Tf ' + n2(p.x) + ' ' + n2(d.H - p.y) + ' Td (' + p.s.replace(/([\\()])/g, '\\$1') + ') Tj ET';
        if (p.j === 'garis') return rgb(p.w) + ' RG ' + p.t + ' w ' + n2(p.x) + ' ' + n2(d.H - p.y) + ' m ' + n2(p.x2) + ' ' + n2(d.H - p.y2) + ' l S';
        if (p.j === 'kotak') return rgb(p.w) + ' rg ' + n2(p.x) + ' ' + n2(d.H - p.y - p.t) + ' ' + n2(p.l) + ' ' + n2(p.t) + ' re f';
        return 'q ' + n2(p.l) + ' 0 0 ' + n2(p.t) + ' ' + n2(p.x) + ' ' + n2(d.H - p.y - p.t) + ' cm /Logo Do Q';
      }).join('\n');
      ob.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + d.W + ' ' + d.H + '] /Contents ' + (awal + i * 2 + 1) + ' 0 R /Resources << /Font <<' + (dasarAda ? ' /H 3 0 R /HB 4 0 R' : '') + pakai.map(function (k, j) { return ' /' + k + ' ' + (dasar + j * 3) + ' 0 R'; }).join('') + ' >>' + (d.gbr ? ' /XObject << /Logo 5 0 R >>' : '') + ' >> >>', '<< /Length ' + s.length + ' >>\nstream\n' + s + '\nendstream');
    });
    ob.forEach(function (o, i) { pos.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    var x = out.length, a, i;
    out += 'xref\n0 ' + (ob.length + 1) + '\n0000000000 65535 f \n' + pos.map(function (p) { return ('000000000' + p).slice(-10) + ' 00000 n \n'; }).join('') + 'trailer\n<< /Size ' + (ob.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + x + '\n%%EOF';
    a = new Uint8Array(out.length); for (i = 0; i < a.length; i++) a[i] = out.charCodeAt(i) & 255;
    return new Blob([a], { type: 'application/pdf' });
  }

  /* ---------- keluaran kanvas dan PNG */
  function muatGambar(src) { return new Promise(function (ok, gagal) { var g = new Image(); g.onload = function () { ok(g); }; g.onerror = function () { gagal(new Error('Logo tidak bisa dimuat.')); }; g.src = src; }); }
  function teksHuruf(c, p, h) {
    c.save(); c.font = (h.tebal ? 'bold ' : '') + p.z + 'px ' + h.css; c.textRendering = 'geometricPrecision'; c.fontKerning = 'none'; c.letterSpacing = '0.001px'; var L = c.measureText(p.s).width;   // jarak huruf halus, tanpa kerning dan ligatur, seperti di PDF
    c.translate(p.x, p.y); if (L) c.scale(p.l / L, 1); c.fillText(p.s, 0, 0); c.restore();
  }
  function gambar(kv, d, i, logo, skala) {
    kv.width = Math.round(d.W * skala); kv.height = Math.round(d.H * skala);
    var c = kv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, kv.width, kv.height); c.setTransform(skala, 0, 0, skala, 0, 0);
    d.hal[i].forEach(function (p) {
      c.fillStyle = c.strokeStyle = p.w || '#000';
      if (p.j === 'teks') {
        if (!p.s) return; if (HURUF[p.f]) return teksHuruf(c, p, HURUF[p.f]); c.font = (p.f === 'HB' ? 'bold ' : '') + p.z + 'px Arial, Helvetica, "Liberation Sans", sans-serif'; var L = c.measureText(p.s).width;
        c.save(); c.translate(p.x, p.y); if (L && !/[^ -~]/.test(p.s)) c.scale(p.l / L, 1); c.fillText(p.s, 0, 0); c.restore();     // lebar disamakan dengan PDF walau huruf perangkat berbeda
      } else if (p.j === 'garis') { c.lineWidth = p.t; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x2, p.y2); c.stroke(); }
      else if (p.j === 'kotak') c.fillRect(p.x, p.y, p.l, p.t);
      else if (logo) c.drawImage(logo, p.x, p.y, p.l, p.t);
    });
    return kv;
  }
  function png(d, i, logo, skala) {
    return new Promise(function (ok, gagal) {
      var kv = gambar(document.createElement('canvas'), d, i, logo, skala);
      kv.toBlob(function (b) { kv.width = kv.height = 0; if (b) ok(b); else gagal(new Error('Gambar tidak bisa dibuat di perangkat ini. Coba format PDF.')); }, 'image/png');
    });
  }
  /** Ubah gambar apa pun (PNG, WebP, SVG) menjadi JPEG yang diterima PDF. */
  function siapkanLogo(src) {
    return muatGambar(src).then(function (g) {
      var s = Math.min(1, 400 / Math.max(g.naturalWidth, g.naturalHeight)), kv = document.createElement('canvas'); kv.width = Math.round(g.naturalWidth * s); kv.height = Math.round(g.naturalHeight * s);
      var c = kv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, kv.width, kv.height); c.drawImage(g, 0, 0, kv.width, kv.height);
      return { b64: kv.toDataURL('image/jpeg', 0.92).split(',')[1], l: kv.width, t: kv.height };
    });
  }

  /* ---------- ZIP tanpa kompresi: [[nama, Uint8Array]] */
  function zip(berkas) {
    var enc = new TextEncoder(), isi = [], pusat = [], pos = 0, uk = 0, tab = [], n, k, c;
    for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; tab[n] = c; }
    berkas.forEach(function (f) {
      var nm = enc.encode(f[0]), d = f[1], r = -1, i, h = new DataView(new ArrayBuffer(30)), p = new DataView(new ArrayBuffer(46));
      for (i = 0; i < d.length; i++) r = tab[(r ^ d[i]) & 255] ^ (r >>> 8); r = (r ^ -1) >>> 0;
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); p.setUint32(0, 0x02014b50, true); p.setUint16(4, 20, true); p.setUint16(6, 20, true);
      [[h, 6], [p, 8]].forEach(function (q) { var v = q[0], o = q[1]; v.setUint16(o, 0x800, true); v.setUint16(o + 6, 33, true); v.setUint32(o + 8, r, true); v.setUint32(o + 12, d.length, true); v.setUint32(o + 16, d.length, true); v.setUint16(o + 20, nm.length, true); });
      p.setUint32(42, pos, true); isi.push(h, nm, d); pusat.push(p, nm); pos += 30 + nm.length + d.length; uk += 46 + nm.length;
    });
    var a = new DataView(new ArrayBuffer(22)); a.setUint32(0, 0x06054b50, true); a.setUint16(8, berkas.length, true); a.setUint16(10, berkas.length, true); a.setUint32(12, uk, true); a.setUint32(16, pos, true);
    return new Blob(isi.concat(pusat, [a]), { type: 'application/zip' });
  }
  function unduh(nama, blob) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama.replace(/[\\\/:*?"<>|]+/g, '-'); document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
  }

  /* ---------- jendela pratinjau */
  var GAYA = '.pe{--l:var(--pe-latar,#EEF1F4);--k:var(--pe-kartu,#fff);--t:var(--pe-teks,#111827);--r:var(--pe-redup,#4B5563);--g:var(--pe-garis,#D5DAE0);--u:var(--pe-utama,#1F2937);--ut:var(--pe-utama-teks,#fff);width:min(860px,calc(100% - 32px));max-width:none;max-height:calc(100dvh - 32px);margin:auto;padding:0;border:0;border-radius:20px;background:var(--k);color:var(--t);font:inherit;overflow:hidden}'
    + '.pe[open]{display:flex;flex-direction:column}.pe::backdrop{background:rgba(10,16,24,.55)}.pe.gelap{--l:var(--pe-latar,#0D1217);--k:var(--pe-kartu,#171E26);--t:var(--pe-teks,#EEF2F6);--r:var(--pe-redup,#A9B4C0);--g:var(--pe-garis,#35404C);--u:var(--pe-utama,#E5E9EE);--ut:var(--pe-utama-teks,#111827);color-scheme:dark}'
    + '.pe *{box-sizing:border-box}.pe [hidden]{display:none!important}.pe header{display:flex;align-items:center;gap:12px;padding:16px 20px 8px}.pe h2{flex:1;min-width:0;margin:0;font-size:18px;overflow-wrap:anywhere}.pe-isi{flex:1;min-height:0;overflow:auto;padding:8px 20px 16px;display:grid;gap:12px;align-content:start}.pe footer{padding:12px 20px max(12px,env(safe-area-inset-bottom));border-top:1px solid var(--g);display:flex;justify-content:flex-end}'
    + '.pe button{font:inherit;font-size:14px;font-weight:600;min-height:40px;padding:0 16px;border-radius:999px;border:1px solid var(--g);background:none;color:var(--t);cursor:pointer;white-space:nowrap}.pe button:disabled{opacity:.45;cursor:default}.pe button:focus-visible,.pe-kertas:focus-visible{outline:3px solid #3B82F6;outline-offset:2px}.pe .pe-unduh{min-height:46px;padding:0 26px;background:var(--u);border-color:var(--u);color:var(--ut)}'
    + '.pe-alat{display:flex;flex-wrap:wrap;gap:10px 24px}.pe small,.pe-ket{display:block;font-size:13px;color:var(--r);margin:0}.pe-seg{display:inline-flex;margin-top:6px;padding:3px;border:1px solid var(--g);border-radius:999px}.pe-seg button{border:0}.pe-seg [aria-pressed=true]{background:var(--u);color:var(--ut)}'
    + '.pe-kertas{height:50vh;overflow:auto;padding:12px;border:1px solid var(--g);border-radius:12px;background:var(--l)}.pe-kertas canvas{display:block;width:100%;height:auto;background:#fff;box-shadow:0 2px 12px rgba(0,0,0,.18)}.pe-kertas.besar canvas{width:220%}.pe-nav{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;font-size:13px;color:var(--r)}.pe-galat{color:#C62828;font-size:14px;margin:0}.pe.gelap .pe-galat{color:#FF9C94}'
    + '@media (max-width:600px){.pe{width:100%;max-height:92dvh;margin:auto 0 0;border-radius:20px 20px 0 0}.pe footer button{width:100%}.pe-kertas{height:34vh;padding:8px}.pe-kertas.besar canvas{width:300%}}';
  function seg(k, d) { return '<div class="pe-seg" role="group">' + d.map(function (x, i) { return '<button type="button" data-' + k + '="' + x[0] + '" aria-pressed="' + !i + '">' + x[1] + '</button>'; }).join('') + '</div>'; }

  function buka(op) {
    op = Object.assign({ toast: function () { } }, op); op.tampilan = Object.assign({ kertas: 'A4', warna: '#1F2937', belang: true, kepala: null, kaki: null }, op.tampilan);
    var SKALA = 2.5, nama = op.nama || op.data.judul, fmt = 'pdf', semua = true, ke = 0, sibuk = false, asal = document.activeElement;
    var susun = function (data) { return bingkai(op.susun ? op.susun(Dok, data) : susunTabel(data, op), op.tampilan); }, dok = susun(op.data), n = dok.hal.length;
    var asing = /[^\u0000-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026]/.test(JSON.stringify([op.data, op.tampilan]));
    return (dok.gbr ? muatGambar('data:image/jpeg;base64,' + dok.gbr.b64) : Promise.resolve(null)).then(function (logo) {
      if (!document.getElementById('pe-gaya')) { var st = document.createElement('style'); st.id = 'pe-gaya'; st.textContent = GAYA; document.head.appendChild(st); }
      var m = document.createElement('dialog'); m.className = 'pe' + (op.gelap ? ' gelap' : ''); m.setAttribute('aria-labelledby', 'pe-judul');
      m.innerHTML = '<header><h2 id="pe-judul"></h2><button type="button" data-tutup>Tutup</button></header><div class="pe-isi"><div class="pe-alat"><div><small>Format berkas</small>' + seg('fmt', [['pdf', 'PDF'], ['png', 'PNG']]) + '</div><div data-lingkup hidden><small>Halaman yang diunduh</small>' + seg('isi', [['semua', 'Semua halaman'], ['ini', 'Halaman ini']]) + '</div></div>'
        + '<p class="pe-ket" data-ket></p><p class="pe-ket" data-asing hidden>Sebagian huruf (misalnya Arab atau emoji) tidak didukung dan tampil sebagai tanda tanya.</p><p class="pe-galat" role="alert" hidden></p><div class="pe-kertas" tabindex="0" role="region" aria-label="Pratinjau halaman"><canvas role="img"></canvas></div>'
        + '<div class="pe-nav"><button type="button" data-ke="-1">Sebelumnya</button><span aria-live="polite"></span><button type="button" data-ke="1">Berikutnya</button><button type="button" data-besar aria-pressed="false">Perbesar</button></div></div><footer><button type="button" class="pe-unduh"></button></footer>';
      var q = function (s) { return m.querySelector(s); }, kertas = q('.pe-kertas'), tb = q('.pe-unduh'), galat = q('.pe-galat');
      q('h2').textContent = 'Pratinjau ' + op.data.judul; q('[data-asing]').hidden = !asing;
      function lukis() {
        gambar(q('canvas'), dok, ke, logo, SKALA); q('canvas').setAttribute('aria-label', op.data.judul + ', halaman ' + (ke + 1) + ' dari ' + n); q('.pe-nav span').textContent = 'Halaman ' + (ke + 1) + ' dari ' + n;
        q('[data-ke="-1"]').disabled = !ke; q('[data-ke="1"]').disabled = ke >= n - 1; kertas.scrollTop = 0;
      }
      function ket() {
        tb.textContent = 'Unduh ' + fmt.toUpperCase(); q('[data-lingkup]').hidden = fmt !== 'png' || n < 2;
        q('[data-ket]').textContent = fmt === 'pdf' ? 'Satu berkas PDF' + (n > 1 ? ' berisi ' + n + ' halaman' : '') + ', cocok untuk dicetak.' : semua && n > 1 ? n + ' gambar PNG dalam satu berkas ZIP.' : 'Satu gambar PNG, cocok untuk dikirim lewat WhatsApp.';
      }
      function tutup() { if (!sibuk) m.close(); }
      function kerjakan() {
        sibuk = true; tb.disabled = true; tb.textContent = 'Menyiapkan…'; galat.hidden = true; var f = fmt, sm = semua, hal = ke;
        Promise.resolve().then(function () { return op.saatUnduh && op.saatUnduh(f); }).then(function (baru) {
          var d = baru && baru.kolom ? susun(baru) : dok, h = d.hal.length;
          if (f === 'pdf') return unduh(nama + '.pdf', pdf(d));
          if (!sm || h < 2) { var i = Math.min(hal, h - 1); return png(d, i, logo, SKALA).then(function (b) { unduh(nama + (h > 1 ? ' halaman ' + (i + 1) : '') + '.png', b); }); }
          var isi = [], rantai = Promise.resolve(), digit = Math.max(2, String(h).length);
          d.hal.forEach(function (x, i) { rantai = rantai.then(function () { return png(d, i, logo, SKALA); }).then(function (b) { return b.arrayBuffer(); }).then(function (a) { isi.push([nama + ' halaman ' + ('000' + (i + 1)).slice(-digit) + '.png', new Uint8Array(a)]); }); });   // satu per satu agar memori HP tidak penuh
          return rantai.then(function () { unduh(nama + ' PNG.zip', zip(isi)); });
        }).then(function () { sibuk = false; tutup(); op.toast('Berkas diunduh sebagai ' + f.toUpperCase() + '.'); }, function (e) { sibuk = false; tb.disabled = false; ket(); galat.textContent = (e && e.message) || 'Unduhan gagal. Coba lagi.'; galat.hidden = false; });
      }
      m.addEventListener('click', function (e) {
        if (e.target === m) return tutup(); var b = e.target.closest('button'); if (!b || sibuk) return; var s = b.dataset;
        if (s.fmt || s.isi) { b.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); if (s.fmt) fmt = s.fmt; else semua = s.isi === 'semua'; ket(); }
        else if (s.ke) { ke += +s.ke; lukis(); }
        else if ('besar' in s) { var v = kertas.classList.toggle('besar'); b.setAttribute('aria-pressed', String(v)); b.textContent = v ? 'Perkecil' : 'Perbesar'; }
        else if ('tutup' in s) tutup(); else if (b === tb) kerjakan();
      });
      m.addEventListener('cancel', function (e) { e.preventDefault(); tutup(); });
      m.addEventListener('close', function () { m.remove(); if (asal && asal.isConnected && asal.focus) asal.focus({ preventScroll: true }); });
      document.body.appendChild(m); lukis(); ket(); m.showModal(); return m;
    });
  }
  global.PratinjauExport = { buka: buka, siapkanLogo: siapkanLogo, Dok: Dok, lebar: lebar, tambahHuruf: tambahHuruf, pdf: pdf };
})(window);
