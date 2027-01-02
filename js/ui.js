/* ============================================================================
 * ui.js — unsur tampilan yang dipakai semua halaman
 * ========================================================================== */
'use strict';
var Muat = { n: 0, mulai: function () { var s = this; this.n++; clearTimeout(this.t); this.t = setTimeout(function () { if (s.n > 0) $('#muat').classList.add('on'); }, 120); }, selesai: function () { this.n = Math.max(0, this.n - 1); if (!this.n) { clearTimeout(this.t); $('#muat').classList.remove('on'); } } };
function Toast(pesan, jenis, aksi) {
  var w = $('#toast'), d = document.createElement('div'); d.className = 'tst ' + (jenis || ''); d.setAttribute('role', jenis === 'salah' ? 'alert' : 'status');
  d.innerHTML = ik(jenis === 'salah' ? 'error' : jenis === 'info' ? 'info' : 'check_circle') + '<span></span>'; d.children[1].textContent = pesan;
  if (aksi) { var b = document.createElement('button'); b.type = 'button'; b.textContent = aksi.teks; b.onclick = function () { d.remove(); aksi.fn(); }; d.appendChild(b); }
  while (w.children.length > 2) w.firstChild.remove(); w.appendChild(d);
  if (w.showPopover) { try { w.hidePopover(); } catch (e) { } try { w.showPopover(); } catch (e2) { } }                       // selalu di atas dialog
  setTimeout(function () { d.remove(); }, aksi || jenis === 'salah' ? 9000 : 2800);
}
var Indikator = { gambar: function (baruSelesai) {
  var el = $('#sinkron'), n = Kirim.menunggu(); if (!el) return; clearTimeout(this.t);
  if (Kirim.tertahan || navigator.onLine === false) { el.className = 'sinkron putus'; el.innerHTML = ik('cloud_off', 'k') + '<span>' + (n ? n + ' belum tersimpan' : 'Offline') + '</span>' + (n ? '<button class="tbl polos" data-aksi="coba-kirim">Coba lagi</button>' : ''); el.hidden = false; return; }
  if (n) { el.className = 'sinkron putar'; el.innerHTML = ik('sync', 'k') + '<span>Menyimpan' + (n > 1 ? ' ' + n : '') + '…</span>'; el.hidden = false; return; }
  if (baruSelesai) { el.className = 'sinkron'; el.innerHTML = ik('cloud_done', 'k') + '<span>Tersimpan</span>'; el.hidden = false; this.t = setTimeout(function () { el.hidden = true; }, 2500); } else el.hidden = true;
} };
var KELAS = { Lulus: 'lulus', Diterima: 'lulus', Layak: 'lulus', Selesai: 'lulus', Terkirim: 'lulus', Terjadwal: 'lulus', Ya: 'awas', Gagal: 'gagal', Ditolak: 'gagal', 'Tidak Layak': 'gagal', 'Sudah Kadaluarsa': 'gagal', Overdue: 'gagal', Terlambat: 'gagal', Mendekati: 'awas', 'Belum Dicek': 'awas', 'Mendekati Re-test': 'awas', Due: 'awas', Menunggu: 'awas', Adjustment: 'awas' };
function lencana(s, teks) { return s ? '<span class="lencana ' + (KELAS[s] || '') + '">' + esc(teks || s) + '</span>' : ''; }
function tglTeks(v) { return PL.fmtTgl(v) || esc(v || ''); }
function qtyTeks(r) { return r.qty === '' || r.qty === undefined ? '' : PL.fmtLentur(r.qty, 3) + ' ' + (r.satuan === 'Liter' ? 'L' : esc(r.satuan || 'KG')); }
function inisial(n) { var a = String(n || '?').trim().split(/\s+/); return ((a[0] || '')[0] + (a.length > 1 ? a[a.length - 1][0] : (a[0] || '')[1] || '')).toUpperCase(); }
function Kerangka(j) {
  var k = function (h, w) { return '<div class="kb" style="height:' + h + 'px;width:' + (w || '100%') + '"></div>'; };
  if (j === 'dashboard') return '<div class="hal" aria-busy="true"><div class="kpi">' + k(106) + k(106) + k(106) + k(106) + '</div><div class="b12"><div class="c6">' + k(390) + '</div><div class="c3">' + k(390) + '</div><div class="c3">' + k(390) + '</div></div></div>';
  if (j === 'form') return '<div class="hal" aria-busy="true">' + k(140) + k(220) + k(320) + '</div>';
  return '<div class="hal" aria-busy="true"><div class="alat">' + k(38, '260px') + k(38, '160px') + '</div><div class="kartu isi" style="display:flex;flex-direction:column;gap:18px">' + [1, 2, 3, 4, 5, 6, 7, 8].map(function () { return k(22); }).join('') + '</div></div>';
}

/* ---------- Dialog (bawaan peramban: fokus terkunci, Esc menutup) ---------- */
var Tutup = { semua: function () { $$('dialog[open]').forEach(function (d) { d._paksa = true; d.close(); }); Menu.tutup(); document.documentElement.classList.remove('buka-sisi'); } };
function Dialog(kelas, isi, o) {
  o = o || {}; var d = document.createElement('dialog'); d.className = kelas; d.innerHTML = isi; document.body.appendChild(d);
  var tutup = function () { if (d.open) d.close(); };
  d.addEventListener('close', function () { d.remove(); if (o.tutup) o.tutup(); });
  d.addEventListener('cancel', function (e) { if (o.kotor && o.kotor() && !d._paksa) { e.preventDefault(); tanya('Buang isian ini?', 'Data yang Anda ketik belum disimpan.', 'Buang', function () { d._paksa = true; d.close(); }, true); } });
  var minta = function () { if (o.kotor && o.kotor()) tanya('Buang isian ini?', 'Data yang Anda ketik belum disimpan.', 'Buang', tutup, true); else tutup(); };
  var turun = null; d.addEventListener('pointerdown', function (e) { turun = e.target; }); d.addEventListener('click', function (e) { if (e.target === d && turun === d) minta(); var t = e.target.closest('[data-tutup]'); if (t && d.contains(t)) minta(); });
  d.showModal(); d.tutup = tutup; return d;
}
function tanya(judul, teks, ya, fn, bahaya) {
  var d = Dialog('modal kecil', '<div class="bdn"><div class="m-kepala"><h2>' + esc(judul) + '</h2></div><div class="m-isi"><p>' + esc(teks) + '</p></div><div class="m-kaki"><button type="button" class="tbl" data-tutup>Batal</button><button type="button" class="tbl ' + (bahaya ? 'bahaya' : 'emas') + '" id="ya">' + esc(ya) + '</button></div></div>');
  $('#ya', d).onclick = function () { d.tutup(); fn(); }; return d;
}
var Menu = {
  buka: function (jangkar, html, o) { if (this.el && this.jangkar === jangkar) return this.tutup(); this.tutup(); var m = document.createElement('div'), r = jangkar.getBoundingClientRect(); m.className = 'menu'; m.innerHTML = html; m.style.top = r.bottom + 6 + window.scrollY + 'px'; m.style.right = Math.max(8, document.documentElement.clientWidth - r.right) + 'px'; if (o && o.tetap) { m.style.position = 'fixed'; m.style.top = r.bottom + 6 + 'px'; } document.body.appendChild(m); this.el = m; this.jangkar = jangkar; jangkar.setAttribute('aria-expanded', 'true'); var f = $('button,a', m); if (f) f.focus({ preventScroll: true }); },
  tutup: function () { if (this.el) { this.el.remove(); this.jangkar.setAttribute('aria-expanded', 'false'); } this.el = null; this.jangkar = null; }
};
document.addEventListener('pointerdown', function (e) { if (Menu.el && !Menu.el.contains(e.target) && !Menu.jangkar.contains(e.target)) Menu.tutup(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') Menu.tutup(); });

/* ---------- Kolom isian ---------- */
var _nf = 0;
function isian(f, v) {
  var id = 'f' + (++_nf), at = ' id="' + id + '" name="' + f.k + '"' + (f.tempat ? ' placeholder="' + esc(f.tempat) + '"' : '') + (f.mati ? ' readonly' : ''), c;
  v = v === undefined || v === null ? '' : v;
  if (f.t === 'sembunyi') return '<input type="hidden" name="' + f.k + '" value="' + esc(v) + '">';
  if (f.t === 'angka') c = '<input class="isian" type="text" inputmode="decimal" autocomplete="off"' + at + ' value="' + esc(typeof v === 'number' ? PL.fmtIsi(v) : v) + '">';
  else if (f.t === 'tanggal') c = '<input class="isian" type="date"' + at + ' value="' + esc(v) + '">';
  else if (f.t === 'panjang') c = '<textarea class="isian"' + at + '>' + esc(v) + '</textarea>';
  else if (f.t === 'yatidak') c = '<div class="saklar" role="radiogroup" aria-labelledby="' + id + 'l">' + (f.opsi || ['Tidak', 'Ya']).map(function (o) { return '<label><input type="radio" name="' + f.k + '" value="' + o + '"' + (o === (v || (f.opsi ? f.opsi[0] : 'Tidak')) ? ' checked' : '') + '>' + o + '</label>'; }).join('') + '</div>';
  else if (f.t === 'pilih') c = '<select class="isian"' + at + '>' + (f.kosong !== undefined ? '<option value="">' + esc(f.kosong) + '</option>' : '') + (f.opsi.indexOf(v) < 0 && v !== '' ? [v] : []).concat(f.opsi).map(function (o) { return '<option' + (String(o) === String(v) ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
  else if (f.t === 'kombo') c = '<div class="kombo"><input class="isian" type="text" role="combobox" aria-expanded="false" aria-autocomplete="list" autocomplete="off"' + at + ' value="' + esc(v) + '"></div>';
  else if (f.t === 'po') { var aw = PL.rapi(Sesi.setelan.AWALAN_PO), pakai = PL.adaAwalanPO(v, aw); c = pakai ? '<div class="awalan"><span aria-hidden="true">' + esc(aw) + '</span><input class="isian" type="text" autocomplete="off" data-awalan="' + esc(aw) + '"' + at + ' value="' + esc(PL.lepasAwalanPO(v, aw)) + '"></div>' : '<input class="isian" type="text" autocomplete="off"' + at + ' value="' + esc(v) + '">'; if (pakai) f = Object.assign({}, f, { bantu: 'Ketik nomornya saja, awalan ' + aw + ' ditambahkan otomatis. Pisahkan beberapa PO dengan titik koma.' }); }
  else if (f.t === 'periode') { var sat = f.satuan === 'Minggu' ? 'Minggu' : 'Bulan'; c = '<div class="periode-isi"><input class="isian" type="text" inputmode="numeric" autocomplete="off" id="' + id + '" name="' + f.k + '" placeholder="' + (sat === 'Minggu' ? '1, 2, atau 4' : '6, 12, atau 24') + '" value="' + esc(v) + '"><div class="saklar" role="radiogroup" aria-label="Satuan periode">' + ['Bulan', 'Minggu'].map(function (o) { return '<label><input type="radio" name="' + f.k + '_satuan" value="' + o + '"' + (o === sat ? ' checked' : '') + '>' + o + '</label>'; }).join('') + '</div></div>'; }
  else if (f.t === 'saran') c = '<div class="kombo"><input class="isian" type="text" role="combobox" aria-expanded="false" aria-autocomplete="list" autocomplete="off" data-saran' + at + ' value="' + esc(v) + '"></div>';
  else if (f.t === 'batchmulti') c = '<input type="hidden" name="' + f.k + '" value="' + esc(v) + '"><div class="bm"><div class="bm-chip" data-bm-chip></div><div class="kombo"><input class="isian" type="text" role="combobox" aria-expanded="false" aria-autocomplete="list" autocomplete="off" id="' + id + '" data-bm-cari' + (f.tempat ? ' placeholder="' + esc(f.tempat) + '"' : '') + '></div></div>';
  else if (f.t === 'paramlain') c = '<div class="pl-ed"><input type="hidden"' + at + ' value="' + esc(v) + '"><div class="pl-kepala" aria-hidden="true"><span>Nama parameter</span><span>Satuan</span><span>Minimum</span><span>Maksimum</span><span></span></div><div data-pl-baris>' + PL.paramLain({ param_lain: v }).map(barisParam).join('') + '</div><p class="ket pl-kosong">Belum ada parameter lain. Contoh: Viskositas, Kadar Padatan, Kehalusan.</p><button type="button" class="tbl" data-pl-tambah>' + ik('add', 'k') + 'Tambah Parameter</button></div>';
  else if (f.t === 'formatcoa') return '<div class="f ' + (f.l || '') + '" data-f="' + f.k + '"><label for="' + id + 'p"><span>Isi CoA untuk produk ini</span></label>' + edFormat(v, id) + '<div class="salah" role="alert" hidden></div></div>';
  else if (f.t === 'dokumen') c = '<div class="dok-isi"><input class="isian" type="date"' + at + ' value="' + esc(v) + '"><label class="tbl">' + ik('upload', 'k') + '<span data-dok-nama>Pilih berkas</span><input type="file" class="sr" data-dok-file="' + f.dok + '" accept=".pdf,.png,.jpg,.jpeg,.webp,.docx,.doc" aria-label="Berkas ' + f.dok.toUpperCase() + '"></label></div>';
  else if (f.t === 'hasillain') return '<div class="' + (f.l || '') + ' hl"><input type="hidden" name="' + f.k + '" value="' + esc(v) + '"><div class="f-kisi" data-hl-wadah hidden></div><div class="f" data-f="' + f.k + '"><div class="salah" role="alert" hidden></div></div></div>';
  else if (f.t === 'sandi') c = '<div class="sandi"><input class="isian" type="password" autocomplete="new-password"' + at + '><button type="button" class="tbl-ikon" data-intip aria-label="Tampilkan kata sandi">' + ik('visibility') + '</button></div>';
  else c = '<input class="isian" type="' + (f.t || 'text') + '" autocomplete="off"' + at + ' value="' + esc(v) + '"' + (f.saran ? ' list="' + id + 's"' : '') + '>' + (f.saran ? '<datalist id="' + id + 's">' + f.saran.map(function (s) { return '<option value="' + esc(s) + '">'; }).join('') + '</datalist>' : '');
  return '<div class="f ' + (f.l || '') + '" data-f="' + f.k + '">' + (f.t === 'yatidak' ? '<div class="lbl" id="' + id + 'l"><span' : '<label for="' + id + '"><span') + (f.wajib ? ' class="wajib"' : '') + '>' + esc(f.h) + '</span><span class="nilai"></span>' + (f.t === 'yatidak' ? '</div>' : '</label>') + c + (f.bantu ? '<div class="bantu">' + esc(f.bantu) + '</div>' : '') + '<div class="salah" role="alert" hidden></div></div>';
}
function barisParam(q) { q = q || {}; var a = function (k, ph, num) { var x = q[k]; return '<input class="isian" type="text" autocomplete="off" data-pl="' + k + '"' + (num ? ' inputmode="decimal"' : '') + ' placeholder="' + ph + '" aria-label="' + { n: 'Nama parameter', s: 'Satuan', min: 'Batas minimum', maks: 'Batas maksimum' }[k] + '" value="' + esc(typeof x === 'number' ? PL.fmtIsi(x) : x || '') + '">'; }; return '<div class="pl-b">' + a('n', 'Contoh: Viskositas') + a('s', 'cP') + a('min', 'Min', 1) + a('maks', 'Maks', 1) + '<button type="button" class="tbl-ikon" data-pl-hapus aria-label="Hapus parameter">' + ik('delete') + '</button></div>'; }
function sinkronParam(ed) { var a = $$('.pl-b', ed).map(function (b) { var o = {}; $$('[data-pl]', b).forEach(function (i) { if (i.value.trim()) o[i.dataset.pl] = i.value.trim(); }); return o; }).filter(function (o) { return Object.keys(o).length; }); $('input[type=hidden]', ed).value = a.length ? JSON.stringify(a) : ''; }
document.addEventListener('click', function (e) { var t = e.target.closest('[data-pl-tambah],[data-pl-hapus]'); if (!t) return; var ed = t.closest('.pl-ed'); if (t.hasAttribute('data-pl-tambah')) { var w = $('[data-pl-baris]', ed); w.insertAdjacentHTML('beforeend', barisParam()); $('.pl-b:last-child [data-pl=n]', w).focus(); } else { t.closest('.pl-b').remove(); sinkronParam(ed); } });
document.addEventListener('input', function (e) { if (e.target.dataset && e.target.dataset.pl) sinkronParam(e.target.closest('.pl-ed')); });
document.addEventListener('click', function (e) { var b = e.target.closest('[data-intip]'); if (!b) return; var i = b.parentNode.querySelector('input'), lihat = i.type === 'password'; i.type = lihat ? 'text' : 'password'; b.innerHTML = ik(lihat ? 'visibility_off' : 'visibility'); b.setAttribute('aria-label', lihat ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'); });
/* ---------- Editor format CoA per produk ---------- */
function fcPreset(v) { if (!v) return ''; v = PL.rapikanFormat(v).v; var f = PL.FORMAT_COA.filter(function (x) { return PL.rapikanFormat(x.b).v === v; }); return !v ? '' : f.length ? f[0].id : 'sendiri'; }
function edFormat(v, id) {
  var b = PL.formatCoa({ format_coa: v }), sendiri = b.sendiri, pilih = sendiri ? fcPreset(v) : '';
  return '<div class="fc-ed"><input type="hidden" name="format_coa" value="' + esc(sendiri ? PL.rapikanFormat(v).v : '') + '"><select class="isian" id="' + id + 'p" data-fc-pilih><option value="">Otomatis mengikuti nama produk</option>' + PL.FORMAT_COA.map(function (f) { return '<option value="' + f.id + '"' + (f.id === pilih ? ' selected' : '') + '>' + esc(f.nama) + '</option>'; }).join('') + '<option value="sendiri"' + (pilih === 'sendiri' ? ' selected' : '') + '>Diatur khusus</option></select><div data-fc-isi></div></div>';
}
function fcParam(ed) { var h = ed.closest('form').param_lain; return PL.paramLain({ param_lain: h ? h.value : '' }); }
function fcOpsi(ed, k) {
  var o = Object.keys(PL.LABEL_COA).map(function (x) { return [x, { appearance: 'Appearance', ph: 'pH', sg: 'SG', ts: 'Kadar Air', cl: 'Cl Content', ftir: 'Korelasi FTIR' }[x]]; }).concat(fcParam(ed).map(function (q) { return [PL.kunciLain(q.n), q.n]; }));
  if (/^x:/.test(k) && !o.some(function (x) { return x[0] === k; })) o.push([k, k.slice(2) + ' (belum ada di parameter lain)']);
  return o.concat([['', 'Teks tetap']]).map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === k ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('');
}
function fcBaris(ed, x) {
  var i = function (k, ph, lb) { return '<input class="isian" type="text" autocomplete="off" data-fc="' + k + '" value="' + esc(String(x[k] || '').replace(/\n/g, ' ')) + '" placeholder="' + ph + '" aria-label="' + lb + '">'; };
  return '<div class="fc-b"><select class="isian" data-fc="k" aria-label="Asal hasil">' + fcOpsi(ed, x.k || '') + '</select>' + i('n', 'Nama di CoA', 'Nama yang tercetak di CoA') + i('s', x.k ? 'Spesifikasi otomatis' : 'Teks spesifikasi', 'Teks spesifikasi') + i('h', x.k ? 'Hasil otomatis' : 'Teks hasil', 'Teks hasil') + '<span class="fc-t"><button type="button" class="tbl-ikon" data-fc-naik aria-label="Naikkan">' + ik('arrow_upward', 'k') + '</button><button type="button" class="tbl-ikon" data-fc-turun aria-label="Turunkan">' + ik('arrow_downward', 'k') + '</button><button type="button" class="tbl-ikon" data-fc-hapus aria-label="Hapus baris">' + ik('delete', 'k') + '</button></span></div>';
}
function fcSpek(ed) { var d = bacaForm(ed.closest('form')), s = {}; Object.keys(d).forEach(function (k) { s[k] = /_(min|maks)$/.test(k) ? (function (n) { return n === '' || isNaN(n) ? '' : n; })(PL.angka(d[k])) : d[k]; }); return s; }
/* Mode otomatis: daftar yang akan tercetak. Mode khusus: baris yang bisa diubah */
function fcGambar(ed) {
  var s = fcSpek(ed), f = PL.formatCoa(s), w = $('[data-fc-isi]', ed);
  if (f.sendiri) w.innerHTML = '<div class="fc-kepala" aria-hidden="true"><span>Asal hasil</span><span>Parameters</span><span>Specifications</span><span>Results</span><span></span></div>' + f.b.map(function (x) { return fcBaris(ed, x); }).join('') + '<button type="button" class="tbl" data-fc-tambah>' + ik('add', 'k') + 'Tambah Baris</button><p class="ket">Kolom yang dikosongkan diisi otomatis dari batas spesifikasi dan hasil Inspeksi FG.</p>';
  else w.innerHTML = '<p class="ket">' + (f.id === 'umum' ? 'Format umum dipakai karena nama produk tidak termasuk format khusus.' : 'Memakai format <b>' + esc(f.nama) + '</b>.') + ' Parameter yang tercetak: ' + f.b.map(function (x) { return esc(x.n); }).join(', ') + '.</p>';
}
function fcSinkron(ed) { var a = $$('.fc-b', ed).map(function (b) { var o = {}; $$('[data-fc]', b).forEach(function (i) { o[i.dataset.fc] = i.value.trim(); }); return o; }); var v = ed.querySelector('[name=format_coa]').value = a.length ? JSON.stringify(a) : ''; $('[data-fc-pilih]', ed).value = v ? 'sendiri' : ''; }
document.addEventListener('change', function (e) {
  var t = e.target; if (!t.closest) return; var ed = t.closest('.fc-ed');
  if (t.matches('[data-dok-file]')) { var n = t.files[0], lb = $('[data-dok-nama]', t.closest('label')); if (n && n.size > 8 * 1024 * 1024) { Toast('Ukuran berkas maksimal 8 MB.', 'salah'); t.value = ''; n = null; } lb.textContent = n ? n.name : 'Pilih berkas'; return; }
  if (!ed) return;
  if (t.hasAttribute('data-fc-pilih')) {
    var h = ed.querySelector('[name=format_coa]'), f = PL.FORMAT_COA.filter(function (x) { return x.id === t.value; })[0], form = ed.closest('form');
    if (f || t.value === 'sendiri') {
      h.value = JSON.stringify(f ? f.b : PL.formatCoa(fcSpek(ed)).b); var kurang = PL.formatCoa({ format_coa: h.value }).b.filter(function (x) { return /^x:/.test(x.k) && !fcParam(ed).some(function (q) { return PL.kunciLain(q.n) === x.k; }); });
      kurang.forEach(function (x) { var pe = $('.pl-ed', form), w = pe && $('[data-pl-baris]', pe); if (!w) return; w.insertAdjacentHTML('beforeend', barisParam({ n: x.n, s: x.n === 'Viscosity' ? 'cps' : '' })); sinkronParam(pe); Toast('Parameter ' + x.n + ' ditambahkan ke Parameter lain. Isi batasnya bila ada.', 'info'); });
    } else h.value = '';
    fcGambar(ed);
  } else if (t.dataset.fc === 'k') { var b = t.closest('.fc-b'), nm = $('[data-fc=n]', b), lama = b.dataset.oto || ''; if (!nm.value || nm.value === lama || Object.keys(PL.LABEL_COA).some(function (k) { return PL.LABEL_COA[k] === nm.value; })) nm.value = PL.LABEL_COA[t.value] || (/^x:/.test(t.value) ? t.selectedOptions[0].textContent : ''); $('[data-fc=s]', b).placeholder = t.value ? 'Spesifikasi otomatis' : 'Teks spesifikasi'; $('[data-fc=h]', b).placeholder = t.value ? 'Hasil otomatis' : 'Teks hasil'; fcSinkron(ed); }
});
document.addEventListener('input', function (e) { var ed = e.target.closest && e.target.closest('.fc-ed'); if (ed && e.target.dataset.fc) fcSinkron(ed); });
document.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches('.fc-b select')) { var k = e.target.value; e.target.innerHTML = fcOpsi(e.target.closest('.fc-ed'), k); } });   // parameter lain bisa baru saja ditambah
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-fc-tambah],[data-fc-naik],[data-fc-turun],[data-fc-hapus]'); if (!t) return; var ed = t.closest('.fc-ed'), b = t.closest('.fc-b');
  if (t.hasAttribute('data-fc-tambah')) { t.insertAdjacentHTML('beforebegin', fcBaris(ed, { k: '' })); $('[data-fc=n]', t.previousElementSibling).focus(); return; }
  if (t.hasAttribute('data-fc-naik')) { var a = b.previousElementSibling; if (a && a.matches('.fc-b')) a.before(b); } else if (t.hasAttribute('data-fc-turun')) { var c = b.nextElementSibling; if (c && c.matches('.fc-b')) c.after(b); } else b.remove();
  fcSinkron(ed); if (!$('.fc-b', ed)) { $('[data-fc-pilih]', ed).value = ''; fcGambar(ed); }
});
function bacaForm(form) { var o = {}; $$('[name]', form).forEach(function (i) { if (i.type === 'radio') { if (i.checked) o[i.name] = i.value; } else if (i.type === 'checkbox') o[i.name] = i.checked; else o[i.name] = i.value.trim(); }); return o; }
function tandaiSalah(form, kolom) {
  $$('.f', form).forEach(function (f) { var s = $('.salah', f), p = (kolom || {})[f.dataset.f], i = $('.isian', f); if (!s) return; s.hidden = !p; s.textContent = p || ''; if (i) { if (p) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); } });
  var satu = $('.isian[aria-invalid]', form); if (satu) { satu.focus(); satu.scrollIntoView({ block: 'center' }); } return !!satu;
}
/* Pesan salah hilang begitu kolomnya diperbaiki */
function rapikanSalah(form, nama) { $$('.f', form).forEach(function (f) { var i = $('.isian', f), s = $('.salah', f); if (!s || s.hidden) return; if (f.dataset.f === nama || (i && i.value && /wajib diisi/.test(s.textContent))) { s.hidden = true; if (i) i.removeAttribute('aria-invalid'); } }); }
['input', 'change'].forEach(function (ev) { document.addEventListener(ev, function (e) { var f = e.target.closest && e.target.closest('form'); if (f && e.target.name) rapikanSalah(f, e.target.name); }); });
/* Pilihan dengan pencarian: dropdown untuk kode produk dan batch */
function pasangKombo(input, sumber, pilih) {
  var w = input.parentNode, ul = null, aktif = -1, hasil = [];
  var tutup = function () { if (ul) ul.remove(); ul = null; input.setAttribute('aria-expanded', 'false'); };
  var buka = function (semua) {
    var q = semua ? '' : PL.norma(input.value); hasil = sumber().filter(function (x) { return !q || PL.norma(x.v + ' ' + (x.ket || '')).indexOf(q) > -1; }).slice(0, 60); aktif = hasil.length && q ? 0 : -1;
    if (!ul) { ul = document.createElement('ul'); ul.setAttribute('role', 'listbox'); w.appendChild(ul); ul.addEventListener('pointerdown', function (e) { e.preventDefault(); var li = e.target.closest('li[data-i]'); if (li) ambil(+li.dataset.i); }); }
    ul.innerHTML = hasil.length ? hasil.map(function (x, i) { return '<li role="option" data-i="' + i + '" aria-selected="' + (i === aktif) + '">' + esc(x.v) + (x.ket ? '<small>' + esc(x.ket) + '</small>' : '') + '</li>'; }).join('') : '<li class="tiada">Tidak ada yang cocok</li>'; input.setAttribute('aria-expanded', 'true');
  };
  var ambil = function (i) { var x = hasil[i]; if (!x) return; input.value = x.v; tutup(); pilih(x); rapikanSalah(input.form, input.name); };
  input.addEventListener('focus', function () { if (!input.readOnly) buka(true); }); input.addEventListener('click', function () { if (!ul && !input.readOnly) buka(true); }); input.addEventListener('input', function () { buka(); }); input.addEventListener('blur', function () { tutup(); var x = sumber().filter(function (y) { return PL.norma(y.v) === PL.norma(input.value); }); x = x.length > 1 && x[0].ganda ? null : x[0]; if (x && x.v !== input.value) { input.value = x.v; pilih(x); } });
  input.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!ul) return buka(true); aktif = Math.max(0, Math.min(hasil.length - 1, aktif + (e.key === 'ArrowDown' ? 1 : -1))); $$('li', ul).forEach(function (li, i) { li.setAttribute('aria-selected', i === aktif); if (i === aktif) li.scrollIntoView({ block: 'nearest' }); }); } else if (e.key === 'Enter' && ul && aktif > -1) { e.preventDefault(); ambil(aktif); } else if (e.key === 'Escape' && ul) { e.preventDefault(); e.stopPropagation(); tutup(); } });
}

/* ---------- Tabel: cari, saring, urut, dan halaman di memori (tanpa jaringan) ---------- */
var layarHP = window.matchMedia('(max-width: 767px)'); layarHP.addEventListener('change', function () { Router.segarkanDiam(); });
function selNilai(c, r) { return c.nilai ? c.nilai(r) : r[c.k]; }
function olahBaris(rows, c, s) {
  var q = PL.norma(s.cari), out = rows; if (q) { var kata = q.split(' '); out = out.filter(function (r) { if (!r._c || r._cv !== c) { r._c = PL.norma(c.kolom.map(function (k) { var v = selNilai(k, r); return (v === undefined ? '' : v) + (k.t === 'tgl' ? ' ' + PL.fmtTgl(v) : ''); }).join(' ')); r._cv = c; } return kata.every(function (k) { return r._c.indexOf(k) > -1; }); }); }
  (c.saring || []).forEach(function (f) { var v = s[f.k]; if (v) out = out.filter(function (r) { return f.cocok ? f.cocok(r, v) : String(selNilai(f, r)) === v; }); });
  if (c.pil && s.pil) out = out.filter(function (r) { return c.pil.cocok(r, s.pil); });
  if (c.periode && (s.dari || s.sampai)) out = out.filter(function (r) { var v = String((c.periode.fn ? c.periode.fn(r) : r[c.periode.k]) || '').slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(v) && (!s.dari || v >= s.dari) && (!s.sampai || v <= s.sampai); });
  var uk = s.urut || c.urut, kol = c.kolom.filter(function (k) { return k.k === uk.k; })[0] || { k: uk.k }, ar = uk.turun ? -1 : 1;
  return out.slice().sort(function (a, b) { var x = selNilai(kol, a), y = selNilai(kol, b), kx = x === '' || x === undefined || x === null, ky = y === '' || y === undefined || y === null; if (kx || ky) return kx && ky ? 0 : kx ? 1 : -1; var d = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'id', { numeric: true }); return d * ar || String(b.id).localeCompare(String(a.id), 'id', { numeric: true }); });
}
function nomorHalaman(h, n) { var a = []; for (var i = 1; i <= n; i++) if (i === 1 || i === n || Math.abs(i - h) <= 1 || (h <= 2 && i <= 3)) a.push(i); else if (a[a.length - 1] !== 0) a.push(0); return a; }
function gambarTabel(rows, c, s, total) {
  var d = olahBaris(rows, c, s), per = c.per || 10, n = Math.max(1, Math.ceil(d.length / per)); s.hal = Math.min(Math.max(1, s.hal || 1), n); var a = (s.hal - 1) * per, lihat = d.slice(a, a + per), uk = s.urut || c.urut, isi;
  if (!d.length) isi = '<div class="kartu kosong">' + ik(rows.length ? 'search' : c.ikon || 'description') + '<h3>' + (rows.length ? 'Tidak ada yang cocok' : 'Belum ada ' + c.nama) + '</h3><p>' + (rows.length ? 'Ubah kata kunci atau saringan di atas.' : c.ajakan || 'Data yang Anda tambahkan akan muncul di sini.') + '</p>' + (rows.length ? '<button class="tbl" data-aksi="reset-saring">Hapus saringan</button>' : '') + '</div>';
  else if (layarHP.matches && c.kartu) isi = '<div class="kartu-baris">' + lihat.map(function (r) { var st = c.status ? c.status(r) : ''; return '<button type="button" class="kartu-data" data-id="' + esc(r.id) + '"><header><span><b>' + esc(c.judulKartu ? c.judulKartu(r) : r.id) + tandaSinkron(r) + '</b><small>' + (c.subKartu ? c.subKartu(r) : '') + '</small></span>' + (st ? lencana(st) : '') + '</header><dl>' + c.kartu.map(function (k) { var q = c.kolom.filter(function (x) { return x.k === k; })[0]; return '<div><dt>' + esc(q.h) + '</dt><dd>' + (selHTML(q, r) || '–') + '</dd></div>'; }).join('') + '</dl></button>'; }).join('') + '</div>';
  else isi = '<div class="kartu"><div class="tabel-gulir" tabindex="0" role="region" aria-label="Tabel ' + esc(c.nama) + '"><table class="tabel"><thead><tr>' + c.kolom.map(function (k, i) { var u = uk.k === k.k ? uk.turun ? 'descending' : 'ascending' : 'none'; return '<th class="' + kls(k, i, c) + '" aria-sort="' + u + '">' + (k.tanpaUrut ? esc(k.h) : '<button type="button" data-urut="' + k.k + '">' + esc(k.h) + ik(u === 'descending' ? 'arrow_downward' : u === 'ascending' ? 'arrow_upward' : 'swap_vert') + '</button>') + '</th>'; }).join('') + '</tr></thead><tbody>' + lihat.map(function (r) { return '<tr data-id="' + esc(r.id) + '">' + c.kolom.map(function (k, i) { return '<td class="' + kls(k, i, c) + ' ' + (k.kelas || '') + '">' + (i === 0 ? '<button type="button" class="id" data-buka>' + (selHTML(k, r) || '–') + '</button>' + tandaSinkron(r) : selHTML(k, r) || '<span class="rdp">–</span>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  var kaki = !d.length ? '' : '<div class="kaki-tabel"><span>Menampilkan <b>' + (a + 1) + '–' + (a + lihat.length) + '</b> dari <b>' + PL.fmt(d.length) + '</b> ' + c.nama + (total > rows.length ? ' · ' + PL.fmt(rows.length) + ' terbaru dimuat. <button class="tbl polos" data-aksi="muat-semua">Muat semua ' + PL.fmt(total) + '</button>' : '') + '</span>' + (n > 1 ? '<nav class="halaman" aria-label="Halaman"><button data-hal="' + (s.hal - 1) + '" aria-label="Sebelumnya"' + (s.hal === 1 ? ' disabled' : '') + '>' + ik('chevron_left', 'k') + '</button>' + nomorHalaman(s.hal, n).map(function (i) { return i ? '<button data-hal="' + i + '"' + (i === s.hal ? ' aria-current="page"' : '') + '>' + i + '</button>' : '<span>…</span>'; }).join('') + '<button data-hal="' + (s.hal + 1) + '" aria-label="Berikutnya"' + (s.hal === n ? ' disabled' : '') + '>' + ik('chevron_right', 'k') + '</button></nav>' : '') + '</div>';
  return d.length && !(layarHP.matches && c.kartu) ? isi + kaki + '</div>' : isi + kaki;
}
function kls(k, i, c) { return (i === 0 ? 'kr ' : '') + (i === c.kolom.length - 1 && k.lekat ? 'kn' : ''); }
function tandaSinkron(r) { return r._sinkron ? '<span class="sedang-simpan" title="Sedang disimpan">' + ik('sync') + '</span>' : ''; }
function selHTML(k, r) { var v = selNilai(k, r); if (k.html) return k.html(r, v); if (v === '' || v === undefined || v === null) return ''; if (k.t === 'tgl') return tglTeks(v); if (k.t === 'angka') return '<span class="angka">' + PL.fmt(v, k.des) + '</span>'; if (k.t === 'persen') return '<span class="angka">' + PL.fmtLentur(v, k.des) + '%</span>'; if (k.t === 'lencana') return lencana(v); return esc(v); }

/* ---------- Muat skrip berat hanya saat diperlukan ---------- */
var _skrip = {};
function muatSkrip(u) { if (window.APP_SATU_BERKAS) return Promise.resolve(); return _skrip[u] = _skrip[u] || new Promise(function (ok, gagal) { var s = document.createElement('script'); s.src = u + '?v=' + PL.VERSI; s.onload = ok; s.onerror = function () { delete _skrip[u]; gagal(new Galat('JARINGAN', 'Modul ekspor belum bisa dimuat. Periksa koneksi.')); }; document.head.appendChild(s); }); }
function unduh(blob, nama) { var u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = nama; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }
function denganTombol(b, fn) { if (b.disabled) return; b.disabled = true; var h = b.innerHTML; b.innerHTML = ik('sync', 'k') + 'Memproses…'; Promise.resolve().then(fn).catch(function (e) { if (!e.kolomDitandai) Toast(e.message || 'Gagal diproses.', 'salah'); }).then(function () { b.disabled = false; b.innerHTML = h; }); }
/* Gambar dikecilkan di peramban sebelum dikirim: sisi terpanjang `sisi` px, hasil JPEG paling besar `maks` huruf */
function kecilkanGambar(berkas, sisi, maks) {
  return new Promise(function (ok, gagal) {
    if (!/^image\/(jpeg|png|webp)$/.test(berkas.type)) return gagal(new Error('Gunakan gambar JPG, PNG, atau WebP.'));
    if (berkas.size > 30 * 1024 * 1024) return gagal(new Error('Ukuran gambar maksimal 30 MB.'));
    var r = new FileReader(), g = new Image(), rusak = function () { gagal(new Error('Gambar tidak bisa dibaca. Coba simpan ulang sebagai JPG.')); };
    r.onerror = g.onerror = rusak; r.onload = function () { g.src = r.result; };
    g.onload = function () {
      var L = g.naturalWidth, T1 = g.naturalHeight, s = Math.min(1, sisi / Math.max(L, T1)), c = document.createElement('canvas'), x, q, h; if (!L || !T1) return rusak();
      for (var i = 0; i < 6; i++, s *= .8) {
        c.width = Math.max(1, Math.round(L * s)); c.height = Math.max(1, Math.round(T1 * s)); x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(g, 0, 0, c.width, c.height);
        for (q = .86; q > .5; q -= .12) { h = c.toDataURL('image/jpeg', q); if (h.length <= maks) return ok({ url: h, lebar: L, tinggi: T1 }); }
      }
      gagal(new Error('Gambar ini terlalu besar. Pilih gambar lain.'));
    };
    r.readAsDataURL(berkas);
  });
}
function keBase64(blob) { return new Promise(function (ok, gagal) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1] || ''); }; r.onerror = gagal; r.readAsDataURL(blob); }); }
