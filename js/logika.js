/* ============================================================================
 * Logika PENTALABS — aturan bisnis murni.
 * Berkas ini SAMA PERSIS di server (Logika.gs) dan di frontend (js/logika.js).
 * Tidak memanggil layanan Google maupun DOM; semua akses luar lewat PL.env.
 * ========================================================================== */
function buatPL() {
  'use strict';
  var PL = { VERSI: '2.0.2', A: {}, env: null };

  /* ---------- 1. Skema tabel: satu modul = satu tab di Google Sheets ---------- */
  function K(k, h, t, o) { var c = { k: k, h: h, t: t || 'teks' }; if (o) Object.keys(o).forEach(function (x) { c[x] = o[x]; }); return c; }
  var JEJAK = [K('dibuat', 'Dibuat', 'waktu'), K('dibuat_oleh', 'Dibuat Oleh'), K('diubah', 'Diubah', 'waktu'), K('diubah_oleh', 'Diubah Oleh'), K('dihapus', 'Dihapus', 'waktu')];
  var BATAS = [
    K('ph_min', 'pH Min', 'angka', { des: 2 }), K('ph_maks', 'pH Maks', 'angka', { des: 2 }), K('suhu_ph', 'Suhu Uji pH', 'teks', { suhu: 1, alias: ['suhu ph', 'suhu ph (°c)', 'suhu uji ph (°c)'] }),
    K('sg_min', 'SG Min', 'angka', { des: 3 }), K('sg_maks', 'SG Maks', 'angka', { des: 3 }), K('suhu_sg', 'Suhu Uji SG', 'teks', { suhu: 1, alias: ['suhu sg', 'suhu sg (°c)', 'suhu uji sg (°c)'] }),
    K('wc_min', 'Water Content Min (%)', 'angka', { des: 2 }), K('wc_maks', 'Water Content Maks (%)', 'angka', { des: 2 }),
    K('cl_min', 'Cl Content Min (%)', 'angka', { des: 3 }), K('cl_maks', 'Cl Content Maks (%)', 'angka', { des: 3 }),
    K('ftir_min', 'Korelasi FTIR Min', 'angka', { des: 4, lama: ['Korelasi FTIR Min (%)'] }), K('ftir_maks', 'Korelasi FTIR Maks', 'angka', { des: 4, lama: ['Korelasi FTIR Maks (%)'] }),
    K('param_lain', 'Parameter Tambahan', 'json', { json: 'param' })
  ];
  var DOKUMEN = [K('tgl_msds', 'Tanggal Revisi MSDS', 'tanggal', { alias: ['revisi msds', 'tgl revisi msds'] }), K('tgl_pds', 'Tanggal Revisi PDS', 'tanggal', { alias: ['revisi pds', 'tgl revisi pds'] })];
  var YT = { pilihan: ['Ya', 'Tidak'] };

  PL.TABEL = {
    fg: { tab: 'FG', awalan: 'FG', kolom: [
      K('id', 'NO ID'), K('tgl_produksi', 'Tanggal Produksi', 'tanggal', { wajib: 1 }), K('kategori', 'Kategori Produk', 'teks', { wajib: 1, alias: ['kategori'] }),
      K('kode', 'Kode Produk', 'teks', { wajib: 1, alias: ['nama produk', 'produk', 'product', 'product code', 'product name'] }), K('batch', 'No Batch Internal', 'teks', { wajib: 1, alias: ['no batch', 'batch', 'nomor batch', 'batch no', 'batch number', 'nomor batch internal', 'batch internal'] }), K('spek_id', 'ID Spesifikasi'),
      K('qty', 'Quantity (KG/Liter)', 'angka', { wajib: 1, ribuan: 1, des: 3, alias: ['quantity', 'qty', 'quantity (kg/l)', 'quantity kg/liter', 'jumlah'] }), K('satuan', 'Satuan', 'teks', { pilihan: ['KG', 'Liter'], baku: 'KG' }),
      K('appearance', 'Appearance'), K('ph', 'pH', 'angka', { des: 2 }), K('sg', 'SG', 'angka', { des: 3 }),
      K('ts', 'TS/MC Content', 'angka', { des: 2, alias: ['ts/mc', 'ts', 'mc', 'ts content', 'mc content', 'water content', 'kadar air', 'ts/mc content (%)', 'water content (%)', 'water content %'] }), K('cl', 'Cl Content', 'angka', { des: 3, alias: ['cl', 'chloride', 'cl content (%)'] }), K('ftir', 'Korelasi FTIR', 'angka', { des: 4, alias: ['ftir', 'korelasi ftir (%)'] }), K('hasil_lain', 'Hasil Parameter Tambahan', 'json', { json: 'hasil' }),
      K('adj', 'Adjustment', 'yatidak', { pilihan: YT.pilihan, baku: 'Tidak', alias: ['adj', '1st adjustment'] }), K('adj2', '2nd Adjustment', 'yatidak', { pilihan: YT.pilihan, baku: 'Tidak' }),
      K('tgl_retest', 'Expiry/Re-test Date', 'tanggal', { alias: ['expiry date', 're-test date', 'retest date', 'expiry', 'expiry / re-test date', 'exp date'] }),
      K('status', 'Status Uji'), K('tutup', 'Pengingat Ditutup'), K('keterangan', 'Keterangan', 'panjang', { alias: ['remark', 'remarks', 'catatan'] })].concat(JEJAK) },

    rm: { tab: 'RM', awalan: 'RM', kolom: [
      K('id', 'NO ID'), K('kode', 'Kode Material', 'teks', { wajib: 1, alias: ['material', 'nama material', 'material code'] }), K('po', 'Nomor PO', 'teks', { wajib: 1, alias: ['no po', 'po', 'po number'] }),
      K('tgl_terima', 'Tanggal Terima', 'tanggal', { wajib: 1, alias: ['tanggal kedatangan', 'receive date', 'tgl terima'] }), K('qty', 'Quantity (KG/L)', 'angka', { wajib: 1, ribuan: 1, des: 3, alias: ['quantity', 'qty', 'jumlah', 'quantity (kg/liter)'] }), K('satuan', 'Satuan', 'teks', { pilihan: ['KG', 'Liter'], baku: 'KG' }),
      K('batch', 'Nomor Batch/Lot', 'teks', { wajib: 1, alias: ['batch', 'lot', 'no batch', 'nomor batch', 'no batch/lot', 'batch/lot', 'batch no'] }), K('supplier', 'Supplier', 'teks', { wajib: 1, alias: ['pemasok', 'vendor'] }),
      K('tgl_buat', 'Manufacture Date', 'tanggal', { alias: ['mfg date', 'manufacturing date', 'tanggal produksi'] }), K('tgl_exp', 'Expiry Date', 'tanggal', { alias: ['exp date', 'expired date', 'expiry'] }), K('tgl_retest', 'Re-test Date', 'tanggal', { alias: ['retest date', 'retest', 're test date'] }),
      K('appearance', 'Appearance'), K('ph', 'pH', 'angka', { des: 2 }), K('sg', 'SG', 'angka', { des: 3 }), K('ts', 'TS/MC', 'angka', { des: 2, alias: ['ts/mc content', 'ts', 'mc', 'water content', 'kadar air', 'water content %'] }), K('ftir', 'Korelasi FTIR', 'angka', { des: 4, alias: ['ftir'] }), K('hasil_lain', 'Hasil Parameter Tambahan', 'json', { json: 'hasil' }),
      K('lain', 'Lain-lain', 'panjang', { alias: ['lain lain', 'others', 'keterangan', 'remark'] }), K('life', 'Life Time Storage', 'rumus', { rumus: function (no, kol) { var x = kol('tgl_exp') + no; return '=IF(' + x + '="";"";IF(' + x + '-TODAY()>0;' + x + '-TODAY();"SUDAH KADALUARSA"))'; } }),
      K('status', 'Status Uji'), K('tutup', 'Pengingat Ditutup')].concat(JEJAK) },

    coa: { tab: 'COA', awalan: 'COA', kolom: [
      K('id', 'NO ID'), K('fg_id', 'ID Inspeksi FG'), K('kategori', 'Kategori Produk'), K('kode', 'Kode Produk', 'teks', { wajib: 1, alias: ['produk', 'nama produk'] }),
      K('batch', 'No Batch Internal', 'teks', { wajib: 1, alias: ['batch internal', 'nomor batch internal', 'no batch int'] }), K('batch_eks', 'No Batch Eksternal', 'teks', { wajib: 1, alias: ['batch eksternal', 'nomor batch eksternal', 'no batch eks'] }),
      K('qty', 'Quantity', 'angka', { wajib: 1, ribuan: 1, des: 3, alias: ['qty', 'jumlah', 'quantity (kg/liter)', 'quantity (kg/l)'] }), K('satuan', 'Satuan', 'teks', { pilihan: ['KG', 'Liter'], baku: 'KG' }),
      K('appearance', 'Appearance'), K('ph', 'pH', 'angka', { des: 2 }), K('sg', 'SG', 'angka', { des: 3 }),
      K('tgl_produksi', 'Tanggal Produksi', 'tanggal'), K('tgl_issue', 'Tanggal Issue', 'tanggal', { wajib: 1, alias: ['issue date'] }), K('tgl_kirim', 'Tanggal Kirim', 'tanggal', { alias: ['delivery date', 'tanggal pengiriman'] }), K('tgl_konfirmasi', 'Tanggal Konfirmasi', 'tanggal', { alias: ['tgl konfirmasi', 'konfirmasi', 'confirmation date', 'tanggal konfirmasi pengiriman'] }),
      K('customer', 'Customer', 'teks', { wajib: 1, alias: ['pelanggan', 'nama customer'] })].concat(JEJAK) },

    sampel: { tab: 'Penerimaan Sampel', awalan: 'SMP', kolom: [
      K('id', 'NO ID'), K('tgl_terima', 'Tanggal Terima', 'tanggal', { wajib: 1, alias: ['tanggal'] }), K('kategori', 'Kategori Sampel', 'teks', { wajib: 1, pilihan: ['Kimia', 'Semen', 'Material Semen'], alias: ['kategori'] }),
      K('kode', 'Kode Sampel', 'teks', { wajib: 1, alias: ['nama sampel', 'sampel'] }), K('jumlah', 'Jumlah', 'teks', { wajib: 1, alias: ['qty', 'quantity'] }), K('asal', 'Asal', 'teks', { wajib: 1, alias: ['supplier', 'asal sampel', 'customer'] }),
      K('hasil', 'Hasil Pengujian', 'panjang', { alias: ['hasil', 'hasil uji'] }), K('status', 'Status', 'teks', { wajib: 1, pilihan: ['Menunggu', 'Diterima', 'Ditolak'], baku: 'Diterima' }), K('keterangan', 'Keterangan', 'panjang')].concat(JEJAK) },

    kirim: { tab: 'Pengiriman Sampel', awalan: 'KS', kolom: [
      K('id', 'NO ID'), K('nomor', 'Nomor Surat Jalan', 'teks', { alias: ['no surat jalan', 'surat jalan', 'nomor sj', 'no sj'] }), K('tgl_kirim', 'Tanggal Kirim', 'tanggal', { wajib: 1, alias: ['tanggal', 'tanggal pengiriman'] }), K('nama', 'Nama Sampel', 'teks', { wajib: 1, alias: ['sampel'] }),
      K('jumlah', 'Jumlah', 'teks', { wajib: 1, alias: ['qty', 'quantity'] }), K('request', 'Request By', 'teks', { wajib: 1, alias: ['request', 'diminta oleh'] }), K('penerima', 'Penerima', 'teks', { wajib: 1 }), K('pengirim', 'Pengirim', 'teks', { wajib: 1 }), K('keterangan', 'Keterangan', 'panjang')].concat(JEJAK) },

    alat: { tab: 'Alat dan Kalibrasi', kolom: [
      K('id', 'Kode Alat', 'teks', { wajib: 1, kunci: 1 }), K('nama', 'Description', 'teks', { wajib: 1, label: 'Deskripsi', alias: ['deskripsi', 'nama alat', 'alat'] }), K('brand', 'Brand/Model/Series No', 'teks', { label: 'Brand/Model/Serial', alias: ['brand/model/serial', 'brand', 'merk', 'brand / model / series no', 'brand/model series no'] }),
      K('periode', 'Periode Kalibrasi', 'angka', { des: 0, wajib: 1, label: 'Periode Kalibrasi', alias: ['periode', 'periode kalibrasi (bulan)', 'periode kalibrasi (minggu)'] }), K('periode_satuan', 'Satuan Periode', 'teks', { pilihan: ['Bulan', 'Minggu'], baku: 'Bulan', label: 'Satuan Periode', alias: ['satuan periode', 'satuan periode kalibrasi', 'satuan'] }), K('tgl_kal', 'Tanggal Kalibrasi', 'tanggal', { alias: ['tgl kalibrasi'] }), K('tgl_next', 'Kalibrasi Berikutnya', 'tanggal', { alias: ['next calibration', 'kalibrasi selanjutnya'] }),
      K('lembaga', 'Lembaga Kalibrasi', 'teks', { alias: ['lembaga'] }), K('status', 'Status', 'teks', { pilihan: ['Layak', 'Tidak Layak'] }), K('lokasi', 'Lokasi'), K('keterangan', 'Keterangan', 'panjang')].concat(JEJAK) },

    spek_produk: { tab: 'Spesifikasi Produk', kolom: [
      K('id', 'ID', 'teks', { wajib: 1, kunci: 1, alias: ['id produk', 'kode'] }), K('nama', 'Nama Produk', 'teks', { wajib: 1, alias: ['nama', 'produk', 'kode produk'] }), K('kategori', 'Kategori Produk', 'teks', { alias: ['kategori'] }), K('appearance', 'Appearance')].concat(BATAS, [K('format_coa', 'Format CoA', 'json', { json: 'format' })], DOKUMEN, [K('keterangan', 'Keterangan', 'panjang')], JEJAK) },

    spek_material: { tab: 'Spesifikasi Material', kolom: [
      K('id', 'ID', 'teks', { wajib: 1, kunci: 1, alias: ['id material', 'kode'] }), K('nama', 'Nama Material', 'teks', { wajib: 1, alias: ['nama', 'material', 'kode material'] }), K('appearance', 'Appearance')].concat(BATAS, DOKUMEN, [K('keterangan', 'Keterangan', 'panjang')], JEJAK) },

    trialmix: { tab: 'Trialmix', awalan: 'TMX', kolom: [
      K('id', 'NO ID'), K('template', 'Tipe Uji', 'teks', { wajib: 1 }), K('tipe_uji', 'Nama Pengujian'), K('customer', 'Customer', 'teks', { wajib: 1 }), K('tgl', 'Tanggal Trial', 'tanggal', { wajib: 1 }), K('tipe_semen', 'Tipe Semen', 'teks', { wajib: 1 }),
      K('s1', 'Sample-1'), K('s2', 'Sample-2'), K('s3', 'Sample-3'), K('s4', 'Sample-4'), K('s5', 'Sample-5'), K('s6', 'Sample-6'),
      K('terisi', 'Umur Terisi (hari)'), K('status', 'Status'), K('teknisi', 'Nama Teknisi', 'teks', { wajib: 1 }), K('catatan', 'Remarks', 'panjang'), K('lembar', 'Tautan Sheet'), K('tutup', 'Pengingat Ditutup'), K('data', 'Data Formulir', 'json')].concat(JEJAK) },

    tindak: { tab: 'Riwayat Tindak Lanjut', awalan: 'TL', kolom: [
      K('id', 'NO ID'), K('jenis', 'Jenis'), K('modul', 'Modul'), K('ref', 'ID Data'), K('judul', 'Uraian'), K('jatuh', 'Jatuh Tempo', 'tanggal'), K('tgl', 'Tanggal Selesai', 'tanggal'), K('hasil', 'Hasil'),
      K('berikut', 'Jadwal Berikutnya', 'tanggal'), K('lembaga', 'Lembaga'), K('catatan', 'Catatan', 'panjang')].concat(JEJAK) },

    lampiran: { tab: 'Lampiran', awalan: 'LMP', kolom: [
      K('id', 'NO ID'), K('modul', 'Modul'), K('ref', 'ID Data'), K('batch', 'No Batch'), K('jenis', 'Jenis'), K('nama', 'Nama Berkas'), K('mime', 'Tipe'), K('ukuran', 'Ukuran (byte)', 'angka'), K('file_id', 'ID Berkas Drive')].concat(JEJAK) },

    pengguna: { tab: 'Pengguna', awalan: 'USR', kolom: [
      K('id', 'NO ID'), K('nama', 'Nama', 'teks', { wajib: 1 }), K('username', 'Username', 'teks', { wajib: 1 }), K('email', 'Email Google'), K('peran', 'Peran', 'teks', { wajib: 1 }),
      K('aktif', 'Aktif', 'yatidak', { pilihan: YT.pilihan, baku: 'Ya' }), K('ganti', 'Wajib Ganti Sandi', 'yatidak', { pilihan: YT.pilihan, baku: 'Ya' })].concat(JEJAK) },

    pengaturan: { tab: 'Pengaturan', kolom: [K('id', 'Kunci'), K('nilai', 'Nilai', 'panjang'), K('ket', 'Keterangan', 'panjang')] },
    antrean: { tab: 'Antrean', senyap: true, kolom: [K('id', 'ID'), K('tugas', 'Tugas'), K('ref', 'ID Data'), K('status', 'Status'), K('coba', 'Percobaan', 'angka'), K('pesan', 'Pesan', 'panjang'), K('dibuat', 'Dibuat', 'waktu'), K('selesai', 'Selesai', 'waktu')] },
    audit: { tab: 'Audit Log', tambahSaja: true, kolom: [K('waktu', 'Waktu', 'waktu'), K('oleh', 'Oleh'), K('aksi', 'Aksi'), K('modul', 'Modul'), K('ref', 'ID Data'), K('detail', 'Detail', 'panjang')] }
  };

  PL.PERAN = ['Staf Laboratorium', 'Manager Lab', 'Superadmin'];
  /* Katalog fitur untuk hak akses. menu = id halaman di aplikasi; ubah: 0 = fitur hanya bisa dilihat */
  PL.FITUR = [
    { id: 'dashboard', label: 'Dashboard & Pengingat', ikon: 'dashboard', menu: ['dashboard', 'pengingat'], ubah: 0 },
    { id: 'spek', label: 'Master Spesifikasi', ikon: 'description', menu: ['spek'], ubah: 1 },
    { id: 'fg', label: 'Inspeksi FG', ikon: 'fact_check', menu: ['fg'], ubah: 1 },
    { id: 'rm', label: 'Inspeksi RM', ikon: 'inventory_2', menu: ['rm'], ubah: 1 },
    { id: 'coa', label: 'Pengiriman CoA', ikon: 'local_shipping', menu: ['coa'], ubah: 1 },
    { id: 'sampel', label: 'Penerimaan Sampel', ikon: 'move_to_inbox', menu: ['sampel'], ubah: 1 },
    { id: 'kirim', label: 'Pengiriman Sampel', ikon: 'outbox', menu: ['kirim'], ubah: 1 },
    { id: 'trialmix', label: 'Trialmix Semen', ikon: 'science', menu: ['trialmix'], ubah: 1 },
    { id: 'alat', label: 'Alat dan Kalibrasi', ikon: 'build', menu: ['alat'], ubah: 1 },
    { id: 'laporan', label: 'Laporan', ikon: 'assessment', menu: ['laporan'], ubah: 0 }
  ];
  PL.LEVEL = ['crud', 'baca', 'tidak'];
  PL.PERAN_KEBAL = ['Manager Lab', 'Superadmin']; PL.PERAN_STAF = 'Staf Laboratorium'; PL.KUNCI_PERAN = 'HAK_AKSES';
  PL.fiturModul = function (m) { return /^spek/.test(String(m)) ? 'spek' : String(m); };
  PL.fiturMenu = function (id) { var f = PL.FITUR.filter(function (x) { return x.menu.indexOf(id) > -1; })[0]; return f ? f.id : null; };
  PL.rapikanAkses = function (a) { var o = {}; PL.FITUR.forEach(function (f) { var v = a && a[f.id]; v = PL.LEVEL.indexOf(v) > -1 ? v : 'tidak'; if (v === 'crud' && !f.ubah) v = 'baca'; o[f.id] = v; }); return o; };
  PL.aksesPenuh = function () { var o = {}; PL.FITUR.forEach(function (f) { o[f.id] = f.ubah ? 'crud' : 'baca'; }); return o; };
  PL.uraiPeran = function (nilai) {
    var j = null; try { j = typeof nilai === 'string' ? JSON.parse(nilai || '{}') : nilai; } catch (e) { j = null; }
    var d = (j && Array.isArray(j.peran) ? j.peran : []).filter(function (p) { return p && String(p.nama || '').trim() && PL.PERAN_KEBAL.indexOf(String(p.nama).trim()) < 0; })
      .map(function (p) { return { nama: String(p.nama).trim().replace(/\s+/g, ' ').slice(0, 40), ket: String(p.ket || '').trim().slice(0, 120), akses: p.akses ? PL.rapikanAkses(p.akses) : null }; });
    if (!d.some(function (p) { return p.nama === PL.PERAN_STAF; })) d.unshift({ nama: PL.PERAN_STAF, ket: '', akses: null });
    return d;
  };
  /* Peran yang belum diatur khusus memakai hak bawaan: semua fitur, seperti sebelum v1.6 */
  PL.aksesUntuk = function (daftar, peran) {
    if (PL.PERAN_KEBAL.indexOf(peran) > -1) return PL.aksesPenuh();
    var n = String(peran || '').trim().toLowerCase(), p = (daftar || []).filter(function (x) { return x.nama.toLowerCase() === n; })[0];
    return !p ? PL.rapikanAkses({}) : p.akses ? p.akses : PL.aksesPenuh();
  };
  /* Aksi server -> fitur yang dibutuhkan. Aksi yang tidak terdaftar (login, boot, ganti sandi) bebas */
  PL.syaratAksi = function (aksi, p, cariLampiran) {
    aksi = String(aksi); p = p || {}; var i = aksi.lastIndexOf('.'), m = aksi.slice(0, i), op = aksi.slice(i + 1), r;
    if (aksi === 'dash.data') return { mode: 'baca', fitur: ['dashboard'] };
    if (aksi === 'tindak.list') return { mode: 'baca', fitur: ['dashboard', 'fg', 'rm', 'alat', 'trialmix'] };
    if (aksi === 'tindak.simpan' || aksi === 'lampiran.unggah') return { mode: 'tulis', fitur: [PL.fiturModul(p.modul)] };
    if (aksi === 'lampiran.ambil' || aksi === 'lampiran.hapus') { r = cariLampiran ? cariLampiran(p.id) : null; return r ? { mode: op === 'ambil' ? 'baca' : 'tulis', fitur: [PL.fiturModul(r.modul)] } : null; }
    if (aksi === 'unduh.catat') return { mode: 'baca', fitur: [PL.fiturModul(p.modul)] };
    if (PL.MODUL.indexOf(m) < 0) return null;
    if (op === 'list' || op === 'ambil') return { mode: 'baca', fitur: [PL.fiturModul(m), 'laporan'].concat({ fg: ['coa'], spek_produk: ['fg', 'coa'], spek_material: ['rm'] }[m] || []) };
    if (op === 'simpan' || op === 'hapus') return { mode: 'tulis', fitur: [PL.fiturModul(m)] };
    return null;
  };
  PL.bolehAksi = function (akses, aksi, p, cariLampiran) {
    if (!akses) return true; var s = PL.syaratAksi(aksi, p, cariLampiran); if (!s) return true;
    return s.fitur.some(function (f) { var v = akses[f] || 'tidak'; return v === 'crud' || (s.mode === 'baca' && v === 'baca'); });
  };
  PL.PENGATURAN = [
    { id: 'PERUSAHAAN', baku: 'PENTACHEM', bakuLama: 'PENTALABS', ket: 'Nama perusahaan di kop laporan dan hasil uji' },
    { id: 'ALAMAT', baku: '', ket: 'Alamat di kop laporan dan hasil uji' },
    { id: 'PENANDATANGAN', baku: '', ket: 'Nama penanda tangan CoA' },
    { id: 'JABATAN', baku: 'Chemist', bakuLama: 'Manager Lab', sadar: 1, ket: 'Jabatan penanda tangan CoA, tercetak di bawah tanda tangan' },
    { id: 'KATEGORI_PRODUK', baku: 'Cement Additive; Concrete Additive; Dry Mortar Additive; Fuel Additive; Degreaser; Custom', bakuLama: 'Admixture; Superplasticizer; Grinding Aid; Retarder; Accelerator; Waterproofing; Mortar; Grouting', ket: 'Daftar kategori produk, pisahkan dengan titik koma' },
    { id: 'AWALAN_SJ', baku: 'PCI-SMF', ket: 'Awalan nomor surat jalan otomatis, diikuti tanggal (contoh: PCI-SMF 20261217)' },
    { id: 'AWALAN_PO', baku: 'PCI-PO', kosong: 1, ket: 'Awalan nomor PO Inspeksi RM, ditambahkan otomatis (contoh: PCI-PO 26/XII/001). Kosongkan untuk mematikan' },
    { id: 'HARI_RETEST', baku: '30', ket: 'Pengingat re-test muncul berapa hari sebelum jatuh tempo', angka: 1 },
    { id: 'HARI_KALIBRASI', baku: '30', ket: 'Pengingat kalibrasi muncul berapa hari sebelum jatuh tempo', angka: 1 },
    { id: 'HARI_MSDS', baku: '90', ket: 'Pengingat MSDS muncul berapa hari sebelum masa berlaku 5 tahun habis', angka: 1 },
    { id: 'TARGET_INDEKS', baku: '95', ket: 'Target indeks kuat tekan terhadap blanko (%)', angka: 1 }
  ];

  /* Halaman masuk: gambar latar dan kalimat standar mutu. Satu baris JSON di tab Pengaturan,
     di luar PL.PENGATURAN karena boleh dibaca sebelum login. */
  PL.KUNCI_TAMPILAN = 'TAMPILAN_LOGIN'; PL.SUMBER_BAKU = 'Standar Mutu PENTALABS'; PL.JEDA_BAKU = 7; PL.MAKS_KUTIPAN = 12;
  PL.KUTIPAN_BAKU = ['Kualitas bukanlah kebetulan, melainkan hasil dari pengujian yang presisi dan konsisten.', 'Data yang tercatat rapi hari ini adalah jaminan mutu untuk pelanggan besok.', 'Setiap batch diuji, setiap hasil dapat ditelusuri.'].map(function (t) { return { teks: t, sumber: PL.SUMBER_BAKU }; });
  PL.rapikanKutipan = function (a) { return (Array.isArray(a) ? a : []).map(function (q) { return { teks: rapi(q && q.teks).slice(0, 240), sumber: rapi(q && q.sumber).slice(0, 80) || PL.SUMBER_BAKU }; }).filter(function (q) { return q.teks; }).slice(0, PL.MAKS_KUTIPAN); };
  PL.rapikanTampilan = function (d) {
    d = d && typeof d === 'object' ? d : {}; var k = PL.rapikanKutipan(d.kutipan), j = Math.round(+d.jeda);
    return { kutipan: k.length ? k : PL.KUTIPAN_BAKU, jeda: j >= 3 && j <= 60 ? j : PL.JEDA_BAKU, gambar: /^[\w-]{1,40}$/.test(String(d.gambar || '')) ? String(d.gambar) : '' };
  };

  /* Isi awal Master Spesifikasi, dari berkas 7_Master_Spesifikasi.xlsx */
  PL.SPEK_AWAL = {
    spek_produk: [
      { id: '1005', nama: 'PENTA-212', appearance: 'Cairan berwarna coklat', ph_min: 10, ph_maks: 13, sg_min: 1.06, sg_maks: 1.16, wc_maks: 54, cl_maks: 1, ftir_min: 0.965, ftir_maks: 1 },
      { id: 'C208', nama: 'PENTA-1801A', appearance: 'Cairan berwarna coklat', ph_min: 9, ph_maks: 11, sg_min: 1.06, sg_maks: 1.14 }],
    spek_material: [
      { id: 'RM001', nama: 'VIBO', appearance: 'Cairan bening /tidak coklat', ph_min: 10, ph_maks: 12, sg_min: 1.074, sg_maks: 1.085, wc_maks: 15 },
      { id: 'RM002', nama: 'GEDI', appearance: 'Cairan bening /tidak coklat', sg_min: 1.117, sg_maks: 1.12, wc_maks: 5 }]
  };

  /* ---------- 2. Alat bantu umum ---------- */
  function galat(kode, pesan, kolom) { var e = new Error(pesan); e.kode = kode; e.kolom = kolom || null; return e; }
  PL.galat = galat;
  function rapi(s) { return String(s === null || s === undefined ? '' : s).trim().replace(/\s+/g, ' '); }
  function norma(s) { return rapi(s).toLowerCase(); }
  PL.rapi = rapi; PL.norma = norma;
  PL.huruf = function (i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = (i - m - 1) / 26; } return s; };   // 0 → A, 26 → AA

  /* "10,50" → 10.5 · "1.074" → 1.074 · dengan ribuan: "1.200" → 1200 */
  PL.angka = function (v, ribuan) {
    if (v === null || v === undefined || v === '') return '';
    if (typeof v === 'number') return isFinite(v) ? v : NaN;
    var s = String(v).replace(/[%\s\u00a0]/g, '').replace(/^(≤|<=|<|≥|>=|>)/, '');
    if (s === '' || s === '-') return '';
    if (s.indexOf(',') > -1 && s.indexOf('.') > -1) s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
    else if (s.indexOf(',') > -1) s = ribuan && /^\d{1,3}(,\d{3}){2,}$/.test(s) ? s.replace(/,/g, '') : s.replace(',', '.');
    else if (ribuan && /^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    return /^-?\d*\.?\d+$/.test(s) ? parseFloat(s) : NaN;
  };
  /* Korelasi FTIR berupa nilai 0–1 (mis. 0,9650). Bila terketik sebagai persen (96,5) dijadikan 0,965 */
  PL.angkaKolom = function (k, v, ribuan) { var n = PL.angka(v, ribuan); return /^ftir/.test(k) && typeof n === 'number' && n > 1 && n <= 100 ? Math.round(n * 1e4) / 1e6 : n; };
  PL.fmt = function (n, des) {
    if (n === '' || n === null || n === undefined || isNaN(n)) return '';
    var p = (des === undefined ? String(+(+n).toFixed(3)) : (+n).toFixed(des)).split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return p.join(',');
  };
  PL.fmtLentur = function (n, des) { return n === '' || n === null || n === undefined || isNaN(n) ? '' : PL.fmt(+(+n).toFixed(des === undefined ? 3 : des)); };

  /* untuk kolom isian: tanpa titik ribuan, supaya tidak terbaca sebagai desimal saat disimpan */
  PL.fmtIsi = function (n, des) { return n === '' || n === null || n === undefined || isNaN(n) ? '' : String(+(+n).toFixed(des === undefined ? 4 : des)).replace('.', ','); };
  PL.RIBUAN_TRIAL = { semen: 1, pasir: 1, air: 1, blaine: 1 };

  var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var BLN_PETA = { jan: 1, feb: 2, peb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, ags: 8, agt: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, nop: 11, des: 12, dec: 12 };
  PL.BLN = BLN;
  function dua(n) { return (n < 10 ? '0' : '') + n; }
  function isoDari(y, m, d) {
    y = +y; m = +m; d = +d; if (y < 100) y += 2000;
    var t = new Date(Date.UTC(y, m - 1, d));
    return y > 1900 && y < 2200 && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? y + '-' + dua(m) + '-' + dua(d) : null;
  }
  /* menerima ISO, dd/mm/yyyy, "12 Mei 2025", dan nomor seri Excel; null = tidak terbaca */
  PL.tanggal = function (v) {
    if (v === null || v === undefined || v === '') return '';
    if (typeof v === 'number') { if (v < 20000 || v > 80000) return null; var t = new Date(Math.round((v - 25569) * 864e5)); return isoDari(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()); }
    var s = rapi(v), m;
    if (s === '' || s === '-') return '';
    if ((m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/))) return isoDari(m[1], m[2], m[3]);
    if ((m = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})$/))) return isoDari(m[3], m[2], m[1]);
    if ((m = s.match(/^(\d{1,2})[-\s]([A-Za-z]{3,})[-\s,]*(\d{2,4})$/))) { var b = BLN_PETA[m[2].toLowerCase().slice(0, 3)]; return b ? isoDari(m[3], b, m[1]) : null; }
    if (/^\d{5}(\.\d+)?$/.test(s)) return PL.tanggal(parseFloat(s));
    return null;
  };
  PL.fmtTgl = function (iso) { var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + ' ' + BLN[+m[2] - 1] + ' ' + m[1] : ''; };
  /* Isi sel yang bukan tanggal (mis. "akhir bulan") menghasilkan NaN, tidak menjatuhkan dashboard */
  function hariKe(iso) { if (!/^\d{4}-\d{2}-\d{2}/.test(String(iso))) return NaN; var p = String(iso).split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2].slice(0, 2)) / 864e5); }
  function isoHari(n) { var t = new Date(n * 864e5); return t.getUTCFullYear() + '-' + dua(t.getUTCMonth() + 1) + '-' + dua(t.getUTCDate()); }
  PL.selisih = function (a, b) { return hariKe(b) - hariKe(a); };                 // b − a dalam hari
  PL.tambahHari = function (iso, n) { return isoHari(hariKe(iso) + n); };
  PL.tambahBulan = function (iso, n) {
    if (isNaN(hariKe(iso)) || isNaN(n)) return '';
    var p = iso.split('-').map(Number), t = p[0] * 12 + (p[1] - 1) + Math.round(n), y = Math.floor(t / 12), m = t - y * 12;
    return y + '-' + dua(m + 1) + '-' + dua(Math.min(p[2], new Date(Date.UTC(y, m + 1, 0)).getUTCDate()));
  };

  /* Kelipatan 12 bulan dihitung 365 hari, sama dengan rumus "+365" di berkas Excel */
  /* Periode kalibrasi: angka + satuan (Bulan bawaan, atau Minggu). Baris lama tanpa satuan = Bulan */
  PL.satuanPeriode = function (r) { return /^(minggu|week)/.test(norma(r && r.periode_satuan)) ? 'Minggu' : 'Bulan'; };
  PL.teksPeriodeAlat = function (r) { return r && ada(r.periode) && r.periode !== '' ? r.periode + ' ' + PL.satuanPeriode(r) : ''; };
  /* Alat mingguan: pengingat "mendekati" dibatasi sekitar seperempat periode (1 minggu = 2 hari) agar tidak selalu berstatus Mendekati */
  PL.batasAlat = function (r) { return PL.satuanPeriode(r) === 'Minggu' ? Math.max(1, Math.round(7 * (+r.periode || 1) / 4)) : null; };
  PL.ambangAlat = function (r, ambang) { var b = PL.batasAlat(r); return b === null ? ambang : Math.min(ambang, b); };
  PL.tambahPeriode = function (iso, bulan, satuan) { bulan = +bulan; if (satuan === 'Minggu') return bulan && !isNaN(hariKe(iso)) ? PL.tambahHari(iso, 7 * bulan) : ''; return bulan && bulan % 12 === 0 ? (isNaN(hariKe(iso)) ? '' : PL.tambahHari(iso, 365 * bulan / 12)) : PL.tambahBulan(iso, bulan); };
  PL.HARI_RETEST_BAKU = 365;
  /* Life Time Storage = sisa hari menuju Expiry Date */
  PL.sisaSimpan = function (r, hariIni) { var n = PL.selisih(hariIni, r.tgl_exp); return isNaN(n) ? '' : n > 0 ? PL.fmt(n) + ' hari' : 'Sudah Kadaluarsa'; };
  /* Pengingat memakai tanggal yang lebih dulu tiba: Re-test Date atau Expiry Date */
  PL.tglPengingat = function (r) { var a = [r.tgl_retest, r.tgl_exp].filter(function (x) { return x && !isNaN(hariKe(x)); }).sort(); return a[0] || ''; };

  /* daftar dikirim padat (nama kolom sekali saja) agar respons kecil */
  PL.padat = function (rows, kunci) { return { k: kunci, b: rows.map(function (r) { return kunci.map(function (k) { return r[k] === undefined ? '' : r[k]; }); }) }; };
  PL.urai = function (p) { if (!p || !p.k) return p || []; return p.b.map(function (b) { var o = {}; for (var i = 0; i < p.k.length; i++) o[p.k[i]] = b[i]; return o; }); };

  /* ---------- 3. Aturan Lulus / Gagal ---------- */
  PL.PARAM = [
    { k: 'appearance', label: 'Appearance', utama: true },
    { k: 'ph', label: 'pH (25–27 °C)', min: 'ph_min', maks: 'ph_maks', des: 2, utama: true },
    { k: 'sg', label: 'SG (25–27 °C)', min: 'sg_min', maks: 'sg_maks', des: 3, utama: true },
    { k: 'ts', label: 'Kadar Air (%)', min: 'wc_min', maks: 'wc_maks', des: 2, persen: true },
    { k: 'cl', label: 'Cl Content (%)', min: 'cl_min', maks: 'cl_maks', des: 3, persen: true },
    { k: 'ftir', label: 'Korelasi FTIR', min: 'ftir_min', maks: 'ftir_maks', des: 4, korelasi: true }
  ];
  function ada(v) { return v !== '' && v !== null && v !== undefined; }
  PL.ada = ada;
  PL.batasTeks = function (min, maks, des, persen) {
    var u = persen ? '%' : '', f = function (x) { return persen ? PL.fmtLentur(x, des) : PL.fmt(x, des); };
    if (ada(min) && ada(maks)) return f(min) + '–' + f(maks) + u;
    if (ada(maks)) return 'Maks. ' + f(maks) + u;
    if (ada(min)) return 'Min. ' + f(min) + u;
    return '';
  };
  /* Suhu uji pH dan SG diisi manual per spesifikasi. Kosong = 25–27 °C seperti sebelumnya */
  PL.SUHU_BAKU = '25–27 °C';
  PL.rapikanSuhu = function (v) { var s = rapi(v).slice(0, 40), n = s.replace(/\s*(°|º|derajat|deg)?\s*(c|celcius|celsius)?\.?$/i, ''); return /^\d+(?:[.,]\d+)?(?:\s*[-–—]\s*\d+(?:[.,]\d+)?)?$/.test(n) ? n.replace(/\s*[-–—]\s*/, '–') + ' °C' : s; };
  PL.suhuUji = function (spek, k) { return (spek && rapi(spek['suhu_' + k])) || PL.SUHU_BAKU; };
  PL.labelUji = function (spek, k) { var p = PL.PARAM.filter(function (x) { return x.k === k; })[0]; return k === 'ph' || k === 'sg' ? (k === 'ph' ? 'pH' : 'SG') + ' (' + PL.suhuUji(spek, k) + ')' : p ? p.label : k; };
  function normaTampak(s) { return norma(s).replace(/cokelat/g, 'coklat').replace(/\b(ber)?warna\b/g, ' ').replace(/cairan/g, 'cair').replace(/[-.,]/g, ' ').replace(/\s+/g, ' ').trim(); }
  PL.cariSpek = function (daftar, kode) {
    var n = norma(kode); if (!n) return null;
    for (var i = 0; i < daftar.length; i++) if (norma(daftar[i].nama) === n) return daftar[i];
    for (var j = 0; j < daftar.length; j++) if (norma(daftar[j].id) === n) return daftar[j];
    return null;
  };
  /* Nama produk boleh sama asal ID berbeda: baris FG menyimpan ID spesifikasinya (spek_id) */
  PL.spekKembar = function (daftar, kode) { var n = norma(kode); return n ? (daftar || []).filter(function (s) { return norma(s.nama) === n; }) : []; };
  PL.spekBaris = function (daftar, r) {
    daftar = daftar || []; r = r || {}; var id = norma(r.spek_id), a = id ? daftar.filter(function (s) { return norma(s.id) === id; })[0] : null, b = PL.cariSpek(daftar, r.kode);
    return a && (!b || norma(a.nama) === norma(r.kode)) ? a : b;
  };
  PL.spekRancu = function (daftar, r) { var k = PL.spekKembar(daftar, r && r.kode), id = norma(r && r.spek_id); return k.length > 1 && !k.some(function (s) { return norma(s.id) === id; }); };
  PL.spekCoa = function (daftar, r, fg) { var a = PL.fgCoa(r, fg).ada[0]; return PL.spekBaris(daftar, a || r); };
  /* Nilai satu per satu: Lulus | Gagal | Belum diuji | Tanpa batas */
  /* Parameter uji tambahan per spesifikasi: [{ n: nama, s: satuan, min, maks }] disimpan sebagai JSON di satu sel */
  function uraiJSON(v, baku) { if (v && typeof v === 'object') return v; try { var o = JSON.parse(String(v || '')); return o && typeof o === 'object' ? o : baku; } catch (e) { return baku; } }
  PL.paramLain = function (spek) { var a = uraiJSON(spek && spek.param_lain, []); return Array.isArray(a) ? a.filter(function (x) { return x && rapi(x.n); }) : []; };
  PL.hasilLain = function (r) { var o = uraiJSON(r && r.hasil_lain, {}); return Array.isArray(o) ? {} : o; };
  PL.rapikanParam = function (v) {
    var a = uraiJSON(v, null); if (v === '' || v === null || v === undefined) return { v: '' }; if (!Array.isArray(a)) return { v: '', salah: 'Format parameter tambahan tidak dikenali.' };
    var out = [], lihat = {}, salah = '';
    a.slice(0, 30).forEach(function (x, i) {
      x = x || {}; var n = rapi(x.n).slice(0, 80), sat = rapi(x.s).slice(0, 24), mn = PL.angka(x.min), mx = PL.angka(x.maks);
      if (!n) { if (ada(mn) || ada(mx) || sat) salah = salah || 'Nama parameter tambahan baris ' + (i + 1) + ' wajib diisi.'; return; }
      if (lihat[norma(n)]) { salah = salah || 'Parameter "' + n + '" tercatat dua kali.'; return; } lihat[norma(n)] = 1;
      if (PL.PARAM.some(function (p) { return norma(p.label).split(' (')[0] === norma(n) || p.k === norma(n); })) { salah = salah || '"' + n + '" sudah ada sebagai parameter bawaan.'; return; }
      if ((ada(mn) && isNaN(mn)) || (ada(mx) && isNaN(mx))) { salah = salah || 'Batas "' + n + '" harus berupa angka.'; return; }
      if (ada(mn) && ada(mx) && mn > mx) { salah = salah || 'Batas maksimum "' + n + '" lebih kecil dari minimum.'; return; }
      var o = { n: n }; if (sat) o.s = sat; if (ada(mn)) o.min = mn; if (ada(mx)) o.maks = mx; out.push(o);
    });
    return { v: out.length ? JSON.stringify(out) : '', salah: salah };
  };
  PL.rapikanHasil = function (v) {
    if (v === '' || v === null || v === undefined) return { v: '' }; var o = uraiJSON(v, null); if (!o || Array.isArray(o)) return { v: '', salah: 'Format hasil parameter tambahan tidak dikenali.' };
    var out = {}, n = 0; Object.keys(o).slice(0, 30).forEach(function (k) { var kk = rapi(k).slice(0, 80), x = o[k]; if (!kk || !ada(x) || rapi(x) === '') return; var a = PL.angka(x); out[kk] = typeof a === 'number' && !isNaN(a) ? a : rapi(x).slice(0, 60); n++; });
    return { v: n ? JSON.stringify(out) : '' };
  };
  PL.kunciLain = function (nama) { return 'x:' + norma(nama); };
  PL.fmtHasil = function (x) { if (!ada(x.hasil)) return ''; if (x.k === 'appearance' || typeof x.hasil !== 'number' && isNaN(PL.angka(x.hasil))) return String(x.hasil); return x.persen ? PL.fmtLentur(x.hasil, x.des) : x.lain ? PL.fmtLentur(x.hasil, 4) : PL.fmt(x.hasil, x.des); };
  PL.nilai = function (spek, h) {
    var hl = PL.hasilLain(h), cariHasil = function (n) { var k = Object.keys(hl).filter(function (q) { return norma(q) === norma(n); })[0]; return k === undefined ? '' : hl[k]; };
    var lain = PL.paramLain(spek).map(function (p) {
      var out = { k: PL.kunciLain(p.n), nama: p.n, label: p.n + (p.s ? ' (' + p.s + ')' : ''), satuan: p.s || '', utama: false, lain: true, hasil: cariHasil(p.n), batas: PL.batasTeks(ada(p.min) ? p.min : '', ada(p.maks) ? p.maks : ''), status: 'Tanpa batas' };
      if (!ada(p.min) && !ada(p.maks)) return out;
      if (!ada(out.hasil)) { out.status = 'Belum diuji'; return out; }
      var v = PL.angka(out.hasil); if (typeof v !== 'number' || isNaN(v)) { out.status = 'Gagal'; return out; }
      out.status = (ada(p.min) && v < +p.min) || (ada(p.maks) && v > +p.maks) ? 'Gagal' : 'Lulus'; return out;
    });
    return PL.PARAM.map(function (p) {
      var out = { k: p.k, label: PL.labelUji(spek, p.k), utama: !!p.utama, hasil: h[p.k], batas: '', status: 'Tanpa batas', des: p.des, persen: !!p.persen };
      if (!spek) return out;
      if (p.k === 'appearance') {
        if (!ada(spek.appearance)) return out;
        out.batas = spek.appearance;
        if (!ada(h.appearance)) { out.status = 'Belum diuji'; return out; }
        var cocok = [spek.appearance].concat(String(spek.appearance).split(/[;\/|]/)).some(function (x) { return normaTampak(x) && normaTampak(x) === normaTampak(h.appearance); });
        out.status = cocok ? 'Lulus' : 'Gagal'; return out;
      }
      var min = spek[p.min], maks = spek[p.maks];
      if (!ada(min) && !ada(maks)) return out;
      out.batas = PL.batasTeks(min, p.korelasi && +maks === 1 ? '' : maks, p.des, p.persen);
      if (!ada(h[p.k])) { out.status = 'Belum diuji'; return out; }
      var v = +h[p.k];
      out.status = (ada(min) && v < +min) || (ada(maks) && v > +maks) ? 'Gagal' : 'Lulus';
      return out;
    }).concat(lain);
  };
  /* Satu parameter gagal → Gagal. Parameter utama (Appearance, pH, SG) yang punya batas tetapi belum diisi → Menunggu. */
  PL.statusUji = function (spek, h) {
    if (!spek) return 'Menunggu';
    var n = PL.nilai(spek, h), dinilai = 0;
    for (var i = 0; i < n.length; i++) { if (n[i].status === 'Gagal') return 'Gagal'; if (n[i].status === 'Lulus') dinilai++; }
    if (!dinilai || n.some(function (x) { return x.utama && x.status === 'Belum diuji'; })) return 'Menunggu';
    return 'Lulus';
  };
  PL.statusRM = function (r, hariIni, ambang) {
    if (r.tgl_exp && r.tgl_exp < hariIni) return 'Sudah Kadaluarsa';
    if (r.status === 'Gagal') return 'Gagal';
    var t = r.tutup === 'Ya' ? '' : PL.tglPengingat(r);
    if (t && PL.selisih(hariIni, t) <= ambang) return 'Mendekati Re-test';
    return r.status || 'Menunggu';
  };
  PL.statusAlat = function (r, hariIni, ambang) {
    if (r.status === 'Tidak Layak') return 'Tidak Layak';
    if (r.tgl_next) { var s = PL.selisih(hariIni, r.tgl_next); if (s < 0) return 'Terlambat'; if (s <= PL.ambangAlat(r, ambang)) return 'Mendekati'; }
    return r.status || 'Belum Dicek';
  };

  /* ---------- 4. Trialmix semen ---------- */
  var SEMEN_ASTM = ['OPC (Ordinary Portland Cement)', 'PPC (Portland Pozzolan Cement)', 'PCC (Portland Composite Cement)', 'Masonry Cement'];
  PL.TEMPLATE = {                                                  // umur: [hari, jumlah benda uji]
    'C109-9': { nama: 'ASTM C109 (9 Benda Uji)', standar: 'ASTM C109', lencana: 'Standar ASTM', ket: 'Umur 1, 3, 7, dan 28 hari dengan 2, 2, 2, dan 3 benda uji.', benda: 'Kubus', dimensi: 'Kubus 50×50 mm', luas: 2500, umur: [[1, 2], [3, 2], [7, 2], [28, 3]], mortar: { semen: 740, pasir: 2035, air: 359 }, semen: SEMEN_ASTM },
    'C109-6': { nama: 'ASTM C109 (6 Benda Uji)', standar: 'ASTM C109', lencana: 'Standar ASTM', ket: 'Umur 3, 7, dan 28 hari dengan 2, 2, dan 2 benda uji.', benda: 'Kubus', dimensi: 'Kubus 50×50 mm', luas: 2500, umur: [[3, 2], [7, 2], [28, 2]], mortar: { semen: 500, pasir: 1375, air: '' }, semen: SEMEN_ASTM },
    'EN197': { nama: 'EN 197', standar: 'EN 197', lencana: 'Standar Eropa', ket: 'Umur 2, 7, dan 28 hari dengan 2 benda uji per umur.', benda: 'Prisma', dimensi: 'Bidang tekan 40×40 mm', luas: 1600, umur: [[2, 2], [7, 2], [28, 2]], mortar: { semen: 450, pasir: 1350, air: 225 }, semen: ['CEM I', 'CEM II', 'CEM III', 'CEM IV', 'CEM V'] }
  };
  PL.KOMPOSISI = [['clinker', 'Clinker (%)'], ['gypsum', 'Gypsum (%)'], ['lmst', 'Lmst (%)'], ['pozzolan', 'Pozzolan (%)'], ['flyash', 'Fly Ash (%)'], ['slag', 'Slag (%)'], ['additive', 'Additive (%)']];
  PL.FISIK = [['blaine', 'Blaine (cm²/g)'], ['r45', 'R45 (%)']];
  /* [kunci, label di aplikasi, label di lembar form] */
  PL.MORTAR = [['semen', 'Semen (g)', 'Cement (gr)'], ['pasir', 'Pasir Ottawa (g)', 'Sand Ottawa (gr)'], ['air', 'Air (g)', 'Water (gr)'], ['flow_cm', 'Flow (cm)', 'Flow (cm)'], ['flow', 'Flow (%)', 'Flow (%)'], ['waktu', 'Time', 'Time'], ['packset', 'Pack Set', 'Pack Set'], ['ist', 'Initial ST (menit)', 'Initial ST (min)'], ['fst', 'Final ST (menit)', 'Final ST (min)'], ['nc', 'Normal Cons. (%)', 'Nor Cons (%)'], ['blaine', 'Blaine (cm²/g)', 'Blaine (cm2/gr)'], ['r45', 'R45 (%)', 'R45 (%)']];
  PL.MORTAR_TEKS = { waktu: 1, packset: 1 };
  PL.SAMPEL = ['s1', 's2', 's3', 's4', 's5', 's6'];
  PL.mpa = function (kn, luas) { return ada(kn) && !isNaN(kn) ? +kn * 1000 / luas : ''; };
  PL.rata = function (a) { var n = a.filter(function (x) { return ada(x) && !isNaN(x); }); return n.length ? n.reduce(function (s, x) { return s + (+x); }, 0) / n.length : ''; };
  PL.flowPersen = function (cm) { return ada(cm) && !isNaN(cm) && +cm > 0 ? (+cm - 10) / 10 * 100 : ''; };   // diameter dasar cincin flow 10 cm
  PL.totalKomposisi = function (k) { var s = 0, n = 0; PL.KOMPOSISI.forEach(function (x) { if (k && ada(k[x[0]]) && !isNaN(k[x[0]])) { s += +k[x[0]]; n++; } }); return n ? Math.round(s * 1000) / 1000 : ''; };
  PL.trialKosong = function (template) {
    var t = PL.TEMPLATE[template], d = { komposisi: {}, tekan: {}, mortar: {} };
    PL.SAMPEL.forEach(function (s) { d.tekan[s] = {}; d.mortar[s] = {}; t.umur.forEach(function (u) { d.tekan[s][u[0]] = []; for (var i = 0; i < u[1]; i++) d.tekan[s][u[0]].push({ g: '', kn: '' }); }); });
    d.mortar.s1 = { semen: t.mortar.semen, pasir: t.mortar.pasir, air: t.mortar.air };
    return d;
  };
  /* Komposisi semen berlaku untuk satu formulir. Data versi 1.3 (komposisi per sampel) tetap terbaca; yang berbeda dipindah ke `lama` */
  PL.normalTrial = function (d) {
    d = d || {}; var k = d.komposisi || {}, o = { komposisi: k, tekan: d.tekan || {}, mortar: d.mortar || {}, lama: '' };
    var per = PL.SAMPEL.filter(function (s) { return k[s] && typeof k[s] === 'object'; }); if (!per.length) return o;
    var isi = per.filter(function (s) { return Object.keys(k[s]).some(function (x) { return ada(k[s][x]); }); }), utama = isi[0] ? k[isi[0]] : {};
    o.komposisi = utama; o.lama = isi.slice(1).filter(function (s) { return JSON.stringify(k[s]) !== JSON.stringify(utama); }).map(function (s) { return 'Komposisi Sample-' + s.slice(1) + ': ' + PL.KOMPOSISI.concat(PL.FISIK).filter(function (x) { return ada(k[s][x[0]]); }).map(function (x) { return x[1] + ' ' + PL.fmtLentur(k[s][x[0]], 3); }).join(', '); }).join('\n');
    return o;
  };
  PL.rataUmur = function (template, data, s, umur) {
    var t = PL.TEMPLATE[template], b = (data.tekan && data.tekan[s] && data.tekan[s][umur]) || [];
    return PL.rata(b.map(function (x) { return PL.mpa(x.kn, t.luas); }));
  };
  PL.indeks = function (template, data, s, umur) { var b = PL.rataUmur(template, data, 's1', umur), u = PL.rataUmur(template, data, s, umur); return ada(b) && ada(u) && b > 0 ? u / b * 100 : ''; };
  PL.sampelTerpakai = function (r, data) {
    return PL.SAMPEL.filter(function (s) {
      return rapi(r[s]) ||
        Object.keys((data.tekan || {})[s] || {}).some(function (u) { return data.tekan[s][u].some(function (x) { return ada(x.kn); }); });
    });
  };
  /* Umur dianggap terisi bila semua sampel terpakai sudah punya minimal satu beban pada umur itu */
  PL.umurTerisi = function (r, data) {
    var sp = PL.sampelTerpakai(r, data);
    return PL.TEMPLATE[r.template].umur.map(function (u) { return u[0]; }).filter(function (u) { return sp.length && sp.every(function (s) { return ada(PL.rataUmur(r.template, data, s, u)); }); });
  };

  /* Lembar trialmix mengikuti form R&D: posisi sel, rumus, dan warna sama untuk Excel, PDF, dan tab Google Sheets.
   * baris[nomor-1][kolom] = { v, f, g } · gabung = [baris, kolom, jumlah baris, jumlah kolom] (mulai 1) */
  PL.GAYA_TRIAL = {
    tJudul: { b: 1, z: 14, al: 'l', polos: 1 }, tPt: { b: 1, z: 14, al: 'r', polos: 1, fg: '#2A3590' }, tNo: { z: 9, al: 'l', polos: 1 },
    tKuning: { bg: '#FFFF99', b: 1, z: 10, al: 'c' }, tKuningL: { bg: '#FFFF99', b: 1, z: 10, al: 'l' },
    tIsi: { b: 1, z: 9, al: 'l', fg: '#002060' }, tIsiTgl: { b: 1, z: 9, al: 'l', fg: '#002060', fmt: 'd-mmm-yy', tgl: 1 }, tTeks: { b: 1, z: 9, al: 'l' }, tCat: { z: 9, al: 'l', atas: 1 },
    tNama: { bg: '#D9E2F3', b: 1, z: 9, al: 'l' }, tSampel: { bg: '#DDEBF7', b: 1, z: 9, al: 'c' }, tKepala: { b: 1, z: 9, al: 'c' },
    tHijau: { bg: '#92D050', b: 1, z: 9, al: 'l' }, tBiru: { bg: '#DDEBF7', b: 1, z: 9, al: 'l' }, tTgl: { b: 1, z: 9, al: 'l', fmt: 'd-mmm-yy', tgl: 1 },
    tG: { z: 9, al: 'c', fmt: '0.0' }, tKn: { z: 9, al: 'c', fmt: '0.00' }, tMpa: { b: 1, z: 9, al: 'c', fmt: '0.00' },
    tNum: { z: 9, al: 'c' }, tTot: { b: 1, z: 9, al: 'c' }, tPersik: { bg: '#FBE5D6', b: 1, z: 9, al: 'c' }, tSampelK: { bg: '#DDEBF7', b: 1, z: 8, al: 'c' }, tPersikK: { bg: '#FBE5D6', b: 1, z: 8, al: 'c' }, tUmur: { b: 1, z: 8, al: 'c' }, tIdx: { bg: '#FBE5D6', b: 1, z: 8, al: 'c', fmt: '0.0' }
  };
  PL.pakaiLogo = function (cfg) { return /pentachem/i.test((cfg || {}).PERUSAHAAN || ''); };
  PL.lembarTrialmix = function (r, data, cfg) {
    var t = PL.TEMPLATE[r.template], d = PL.normalTrial(data), B = [], G = [], H = [], L = 'ABCDEFGHIJKLMNOPQRSTU', sp = PL.SAMPEL, ki = function (h) { return L.indexOf(h); };
    var taruh = function (a, no, v, g, nk, nb, f) { nk = nk || 1; nb = nb || 1; for (var y = 0; y < nb; y++) for (var x = 0; x < nk; x++) (B[no - 1 + y] = B[no - 1 + y] || [])[ki(a) + x] = x || y ? { g: g } : { v: v === undefined || v === null ? '' : v, g: g, f: f }; if (nk * nb > 1) G.push([no, ki(a) + 1, nb, nk]); };
    H[0] = 15; H[1] = 9; H[2] = 22;
    taruh('B', 3, 'R&D and Quality dept', 'tJudul', 5); taruh('J', 3, 'No. ' + (r.id || ''), 'tNo', 4);
    if (!PL.pakaiLogo(cfg)) taruh('N', 3, (cfg || {}).PERUSAHAAN || '', 'tPt', 8);
    [['Type of Test', r.tipe_uji || t.nama, 'tIsi'], ['Customer', r.customer, 'tIsi'], ['Date of trial', r.tgl, 'tIsiTgl'], ['Type of cement', r.tipe_semen, 'tIsi']].forEach(function (x, i) { taruh('B', 4 + i, x[0], 'tKuningL'); taruh('C', 4 + i, x[1], x[2], 7); });
    taruh('B', 8, '', 'tTeks', 8);
    sp.forEach(function (s, i) { taruh('B', 9 + i, 'Sample-' + (i + 1), 'tNama'); taruh('C', 9 + i, r[s], 'tTeks', 7); });
    taruh('J', 4, 'Cement Composition', 'tKuning', 4);
    PL.KOMPOSISI.forEach(function (x, i) { taruh('J', 5 + i, x[1], 'tTeks', 2); taruh('L', 5 + i, d.komposisi[x[0]], 'tNum', 2); });
    taruh('J', 12, 'Total (%)', 'tTeks', 2); taruh('L', 12, PL.totalKomposisi(d.komposisi), 'tTot', 2, 1, 'IF(COUNT(L5:M11)=0,"",SUM(L5:M11))');
    taruh('J', 13, 'Blaine (cm2/gr)', 'tTeks', 2); taruh('L', 13, d.komposisi.blaine, 'tTot', 2); taruh('J', 14, 'R45 (%)', 'tTeks', 2); taruh('L', 14, d.komposisi.r45, 'tTot', 2);
    taruh('N', 4, 'Remarks', 'tKuning', 8); taruh('N', 5, r.catatan, 'tCat', 8, 10);
    taruh('B', 15, 'COMPRESSIVE STRENGTH - ' + t.standar, 'tKuning', 8); taruh('J', 15, '', 'tTeks', 12);
    taruh('B', 16, '', 'tKepala', 2, 2);
    sp.forEach(function (s, i) { var c = 3 + i * 3; taruh(L[c], 16, 'Sample-' + (i + 1), 'tSampel', 3); ['Weight', 'KN', 'Mpa'].forEach(function (h, j) { taruh(L[c + j], 17, h, 'tKepala'); }); });
    var no = 18, rata = {};
    t.umur.forEach(function (u) {
      var n = Math.max.apply(null, sp.map(function (s) { return ((d.tekan[s] || {})[u[0]] || []).length; }).concat([u[1]])), a = no, z = no + n - 1, tgl = r.tgl ? PL.tambahHari(r.tgl, u[0]) : '';
      taruh('B', a, u[0] + (u[0] === 1 ? ' DAY' : ' DAYS'), 'tHijau'); taruh('B', a + 1, 'Date:', 'tBiru'); taruh('B', a + 2, tgl, 'tTgl', 1, 1, 'C6+' + u[0]); for (var q = 3; q <= n; q++) taruh('B', a + q, '', 'tTeks');
      for (q = 0; q < n; q++) { taruh('C', a + q, 'Sp-' + (q + 1), 'tTeks'); sp.forEach(function (s, i) { var x = ((d.tekan[s] || {})[u[0]] || [])[q] || {}, c = 3 + i * 3, k = L[c + 1] + (a + q); taruh(L[c], a + q, x.g, 'tG'); taruh(L[c + 1], a + q, x.kn, 'tKn'); taruh(L[c + 2], a + q, PL.mpa(x.kn, t.luas), 'tMpa', 1, 1, 'IF(' + k + '="","",(' + k + '*1000)/' + t.luas + ')'); }); }
      no = z + 1; rata[u[0]] = no; taruh('C', no, 'Average', 'tTeks');
      sp.forEach(function (s, i) { var c = 3 + i * 3, m = L[c + 2]; taruh(L[c], no, '', 'tG'); taruh(L[c + 1], no, '', 'tKn'); taruh(m, no, PL.rataUmur(r.template, d, s, u[0]), 'tMpa', 1, 1, 'IFERROR(AVERAGE(' + m + a + ':' + m + z + '),"")'); });
      no++;
    });
    H[no - 1] = 9; var M = no + 1;
    taruh('B', M, "Mortar's Data", 'tKepala', 2); sp.forEach(function (s, i) { taruh(L[3 + i * 2], M, 'Sample-' + (i + 1), i % 2 ? 'tSampel' : 'tPersik', 2); });
    PL.MORTAR.forEach(function (x, j) { var y = M + 1 + j; taruh('B', y, x[2], 'tTeks', 2); sp.forEach(function (s, i) { var m = d.mortar[s] || {}, v = m[x[0]], c = L[3 + i * 2], f = null; if (x[0] === 'flow' && !ada(v)) { v = PL.flowPersen(m.flow_cm); f = 'IF(' + c + (y - 1) + '="","",((' + c + (y - 1) + '-10)/10)*100)'; } taruh(c, y, v, x[0] === 'flow_cm' ? 'tG' : x[0] === 'flow' ? 'tG' : 'tNum', 2, 1, f); }); });
    taruh('P', M, 'Comparison to Blank (%)', 'tKuning', 6);
    sp.forEach(function (s, i) {
      var c = L[15 + i], m = L[5 + i * 3]; taruh(c, M + 1, 'Sample-' + (i + 1), i % 2 ? 'tSampelK' : 'tPersikK');
      t.umur.forEach(function (u, j) { var k = rata[u[0]]; taruh(c, M + 2 + j * 2, u[0] + 'D', 'tUmur'); taruh(c, M + 3 + j * 2, PL.indeks(r.template, d, s, u[0]), 'tIdx', 1, 1, 'IFERROR((' + m + k + '/F' + k + ')*100,"")'); });
    });
    var sisa = M + 2 + t.umur.length * 2; taruh('P', sisa, '', 'tKepala', 6, M + 11 - sisa); taruh('P', M + 11, r.teknisi, 'tKepala', 6); taruh('P', M + 12, 'Nama Teknisi', 'tKepala', 6);
    for (var i = 3; i < M + 12; i++) if (!H[i]) H[i] = 18; for (i = 0; i < B.length; i++) B[i] = B[i] || [];
    return { baris: B, gabung: G, kolom: 21, tinggi: H, lebar: [2.44, 16.33, 10.66, 8.33, 8.33, 8.55, 8.55, 8.55, 8.33, 8.66, 8.66, 8.33, 8.66, 8.33, 8.66, 8.66, 8.66, 8.55, 8.66, 8.55, 8.66], bingkai: [[4, 2, M - 5, 20], [M, 2, 13, 20]], rata: rata, mortar: M };
  };
  /* Baca form trialmix Excel (form R&D lama maupun hasil ekspor aplikasi) menjadi isian formulir */
  PL.bacaFormTrialmix = function (B) {
    var sel = function (i, j) { var v = B[i] ? B[i][j] : ''; return v === undefined || v === null ? '' : v; }, isi = function (v) { return /^(isi manual|pilihan\s*:)/i.test(rapi(v)) ? '' : typeof v === 'number' ? v : rapi(v); };
    var cari = function (p) { for (var i = 0; i < B.length; i++) for (var j = 0; j < (B[i] || []).length; j++) if (typeof B[i][j] === 'string' && p.test(rapi(B[i][j]))) return [i, j]; return null; };
    var jd = cari(/^compres+ive strength/i), cu = cari(/^customer$/i), ko = cari(/^cement composition$/i), re = cari(/^remarks$/i), mo = cari(/^mortar.?s data$/i), hari = []; if (!jd || !cu || !mo) return null;
    for (var i = jd[0] + 1; i < mo[0]; i++) { var h = String(sel(i, cu[1])).match(/^\s*(\d+)\s*days?/i); if (h) hari.push([+h[1], i]); }
    var tpl = /197/.test(sel(jd[0], jd[1])) ? 'EN197' : hari.some(function (x) { return x[0] === 1; }) ? 'C109-9' : 'C109-6', o = PL.trialKosong(tpl), r = { template: tpl, catatan: '', teknisi: '' }, k = cu[1], num = function (v) { var n = PL.angka(isi(v)); return n === '' || isNaN(n) ? '' : n; };
    r.tipe_uji = String(isi(sel(cu[0] - 1, k + 1))); r.customer = String(isi(sel(cu[0], k + 1))); r.tgl = PL.tanggal(isi(sel(cu[0] + 1, k + 1))) || ''; r.tipe_semen = String(isi(sel(cu[0] + 2, k + 1)));
    var baku = PL.TEMPLATE[tpl].semen.filter(function (x) { return r.tipe_semen && (norma(x) === norma(r.tipe_semen) || norma(x).split(' (')[0] === norma(r.tipe_semen)); })[0]; if (baku) r.tipe_semen = baku;
    for (i = cu[0]; i < jd[0]; i++) { h = String(sel(i, k)).match(/^\s*sample-?\s*(\d)/i); if (h) r['s' + h[1]] = String(isi(sel(i, k + 1))); }
    if (ko) { PL.KOMPOSISI.concat([null], PL.FISIK).forEach(function (x, j) { if (x) o.komposisi[x[0]] = num(sel(ko[0] + 1 + j, ko[1] + 2)); }); if (!PL.totalKomposisi(o.komposisi)) PL.KOMPOSISI.forEach(function (x) { o.komposisi[x[0]] = ''; }); PL.FISIK.forEach(function (x) { if (!o.komposisi[x[0]]) o.komposisi[x[0]] = ''; }); }
    if (re) { var ct = []; for (i = re[0] + 1; i <= re[0] + 10; i++) if (String(sel(i, re[1])).trim()) ct.push(String(sel(i, re[1])).trim()); r.catatan = ct.join('\n'); }
    hari.forEach(function (x) { if (!o.tekan.s1[x[0]]) return; PL.SAMPEL.forEach(function (s, n) { var b = []; for (var q = 0; q < 6 && /^sp/i.test(sel(x[1] + q, k + 1)); q++) b.push({ g: num(sel(x[1] + q, k + 2 + n * 3)), kn: num(sel(x[1] + q, k + 3 + n * 3)) }); while (b.length > PL.TEMPLATE[tpl].umur.filter(function (u) { return u[0] === x[0]; })[0][1] && !ada(b[b.length - 1].g) && !ada(b[b.length - 1].kn)) b.pop(); b.forEach(function (y, q) { o.tekan[s][x[0]][q] = y; }); }); });
    PL.SAMPEL.forEach(function (s, n) { var m = {}; PL.MORTAR.forEach(function (x, j) { var v = sel(mo[0] + 1 + j, mo[1] + 2 + n * 2); m[x[0]] = PL.MORTAR_TEKS[x[0]] ? String(isi(v)) : num(v); }); if (ada(m.flow_cm) && ada(m.flow) && Math.abs(m.flow - PL.flowPersen(m.flow_cm)) < 0.01) m.flow = ''; o.mortar[s] = m; });
    var tk = cari(/^nama teknisi$/i); if (tk) r.teknisi = String(isi(sel(tk[0] - 1, tk[1]))); if (!rapi(r.s1)) r.s1 = 'Blanko';
    return { r: r, isi: o };
  };

  /* ---------- 5. Validasi dan penyiapan data per modul ---------- */
  PL.kolom = function (tabel) { return PL.TABEL[tabel].kolom; };
  PL.bersihkan = function (tabel, d, longgar) {
    var out = {}, salah = {};
    PL.kolom(tabel).forEach(function (c) {
      if (d[c.k] === undefined) return;
      var v = d[c.k], label = c.label || c.h;
      if (c.t === 'rumus') return;
      if (c.t === 'angka') { v = PL.angkaKolom(c.k, v, c.ribuan); if (v !== '' && (isNaN(v) || v < 0)) { if (longgar) v = ''; else salah[c.k] = label + ' harus berupa angka.'; } }
      else if (c.t === 'tanggal') { v = PL.tanggal(v); if (v === null) { if (longgar) v = ''; else salah[c.k] = label + ' bukan tanggal yang valid.'; } }
      else if (c.t === 'yatidak') { var n = norma(v); v = n === '' ? '' : /^(ya|y|yes|v|√|✓|x|1|true|ada)$/.test(n) ? 'Ya' : 'Tidak'; }
      else if (c.t === 'panjang') v = String(v === null ? '' : v).trim().slice(0, 4000);
      else if (c.t === 'json') { var jj = c.json === 'param' ? PL.rapikanParam(v) : c.json === 'format' ? PL.rapikanFormat(v) : PL.rapikanHasil(v); if (jj.salah && !longgar) salah[c.k] = jj.salah; v = jj.v; }
      else if (c.suhu) v = PL.rapikanSuhu(v);
      else if (c.t === 'teks') { v = rapi(v).slice(0, 300); if (c.pilihan && v) { var p = c.pilihan.filter(function (x) { return norma(x) === norma(v); })[0]; if (p) v = p; else if (!longgar) salah[c.k] = label + ' tidak ada di pilihan.'; } }
      out[c.k] = v;
    });
    return { data: out, salah: salah };
  };
  PL.periksaWajib = function (tabel, d, salah) { PL.kolom(tabel).forEach(function (c) { if (c.wajib && !ada(d[c.k]) && !salah[c.k]) salah[c.k] = (c.label || c.h) + ' wajib diisi.'; }); return salah; };

  /* Hitung kolom turunan. `x` = { spekP, spekM, fg } ; dipakai server (kebenaran) dan frontend (tampilan seketika) */
  /* Satu CoA (satu batch eksternal) bisa berisi beberapa batch internal: disimpan "B1, B2" dan fg_id "FG1, FG2" */
  PL.MAKS_BATCH_COA = 20;
  PL.pisahDaftar = function (v) { var o = [], lihat = {}; String(ada(v) ? v : '').split(/[,;\/\n]+/).forEach(function (s) { s = rapi(s); var k = norma(s); if (s && !lihat[k]) { lihat[k] = 1; o.push(s); } }); return o; };
  PL.fgCoa = function (r, fg) {
    fg = fg || []; var ids = PL.pisahDaftar(r.fg_id), bs = PL.pisahDaftar(r.batch), ada2 = [], hilang = [], pakai = {};
    var taruh = function (f, nama) { if (!f) hilang.push(nama); else if (!pakai[f.id]) { pakai[f.id] = 1; ada2.push(f); } };
    if (ids.length && (!bs.length || ids.length === bs.length)) ids.forEach(function (id, i) { taruh(fg.filter(function (y) { return y.id === id; })[0], bs[i] || id); });
    else bs.forEach(function (b) { var c = fg.filter(function (y) { return norma(y.batch) === norma(b); }); taruh((r.kode ? c.filter(function (y) { return norma(y.kode) === norma(r.kode); })[0] : null) || c[0], b); });
    return { ada: ada2, hilang: hilang };
  };
  PL.gabungFG = function (a) {
    if (!a || !a.length) return null;
    var satu = a.length === 1, bulat = function (v, dd) { var p = Math.pow(10, dd); return Math.round(v * p) / p; };
    var rata = function (k, dd) { if (satu) return a[0][k]; var n = a.map(function (x) { return ada(x[k]) ? +x[k] : NaN; }).filter(function (v) { return isFinite(v); }); return n.length ? bulat(n.reduce(function (s, v) { return s + v; }, 0) / n.length, dd) : ''; };
    var ap = [], lihat = {}; a.forEach(function (x) { var k = norma(x.appearance); if (k && !lihat[k]) { lihat[k] = 1; ap.push(rapi(x.appearance)); } });
    var sat = a[0].satuan || 'KG', samaSat = a.every(function (x) { return (x.satuan || 'KG') === sat; }), q = a.map(function (x) { return ada(x.qty) ? +x.qty : NaN; });
    return { n: a.length, fg_id: a.map(function (x) { return x.id; }).join(', '), batch: a.map(function (x) { return x.batch; }).join(', '), kode: a[0].kode, kategori: a[0].kategori, appearance: ap.join(' / '),
      ph: rata('ph', 2), sg: rata('sg', 3), tgl_produksi: a.map(function (x) { return x.tgl_produksi; }).filter(Boolean).sort()[0] || '', satuan: sat,
      qty: samaSat && q.every(function (v) { return isFinite(v); }) ? bulat(q.reduce(function (s, v) { return s + v; }, 0), 3) : '',
      kodeBeda: a.some(function (x) { return norma(x.kode) !== norma(a[0].kode) || (ada(x.spek_id) && ada(a[0].spek_id) && norma(x.spek_id) !== norma(a[0].spek_id)); }), gagal: a.filter(function (x) { return x.status === 'Gagal'; }).map(function (x) { return x.batch; }) };
  };
  PL.turunan = function (modul, r, x) {
    var s;
    if (modul === 'fg') {
      s = PL.spekRancu(x.spekP, r) ? null : PL.spekBaris(x.spekP, r); r.spek_id = s ? s.id : '';
      if (s) { r.kode = s.nama; if (!r.kategori) r.kategori = s.kategori; }
      if (r.adj2 === 'Ya') r.adj = 'Ya';
      if (!r.tgl_retest && r.tgl_produksi) r.tgl_retest = PL.tambahHari(r.tgl_produksi, PL.HARI_RETEST_BAKU);
      r.status = PL.statusUji(s, r);
    } else if (modul === 'rm') {
      s = PL.cariSpek(x.spekM || [], r.kode); if (s) r.kode = s.nama;
      if (!r.tgl_retest && r.tgl_terima) r.tgl_retest = PL.tambahHari(r.tgl_terima, PL.HARI_RETEST_BAKU);
      r.status = PL.statusUji(s, r);
    } else if (modul === 'coa') {
      var g = PL.fgCoa(r, x.fg), j = PL.gabungFG(g.ada);
      if (j) { r.fg_id = j.fg_id; ['kategori', 'kode', 'appearance', 'ph', 'sg', 'tgl_produksi'].forEach(function (k) { r[k] = j[k]; }); if (!g.hilang.length) r.batch = j.batch; if (!r.satuan) r.satuan = j.satuan; }
    } else if (modul === 'alat') {
      if (r.tgl_kal && r.periode && !r.tgl_next) r.tgl_next = PL.tambahPeriode(r.tgl_kal, r.periode, PL.satuanPeriode(r));
    }
    return r;
  };

  /* ---------- Format CoA per produk (v2.0) ----------
     Baris yang tercetak di sertifikat: { k: asal hasil, n: nama tercetak, s: teks spesifikasi, h: teks hasil }.
     k = appearance | ph | sg | ts | cl | ftir | 'x:<parameter tambahan>' | '' (teks tetap). s dan h kosong = diisi otomatis. */
  PL.LABEL_COA = { appearance: 'Appearance', ph: 'pH', sg: 'Specific Gravity', ts: 'Water Content', cl: 'Chloride Content', ftir: 'FTIR Correlation' };
  var CA = { k: 'appearance', n: 'Appearance' }, CP = { k: 'ph', n: 'pH' }, CS = { k: 'sg', n: 'Specific Gravity' }, CW = { k: 'ts', n: 'Water Content' }, CO = { k: '', n: 'Odor', s: 'Specific odor', h: 'Specific odor' }, CF = { k: '', n: 'Finger Print', s: '-', h: 'Please find attachment' };
  PL.FORMAT_COA = [
    { id: 'umum', nama: 'Umum', cocok: null, b: [CA, CP, CS] },
    { id: 'cement1', nama: 'Additive Cement 1 (PENTA-309)', cocok: /^penta309/, b: [CA, CP, CS, CO, CW, { k: '', n: 'Non Flammable', s: 'Yes', h: 'Yes' }, { k: '', n: 'Water Soluble', s: 'Yes', h: 'Yes' }, CF] },
    { id: 'cement2', nama: 'Additive Cement 2 (PENTA-212)', cocok: /^penta212/, b: [CA, CP, CS, CO, CW, CF] },
    { id: 'pentaclean', nama: 'PentaCLEAN', cocok: /^pentaclean/, b: [CA, CS] },
    { id: 'pentacoal', nama: 'PentaCOAL', cocok: /^pentacoal/, b: [CA, CP, CS] },
    { id: 'pentacon', nama: 'PentaCON', cocok: /^pentacon/, b: [CA, CP, CS] },
    { id: 'pentadry', nama: 'PentaDRY, PentaSilica, PentaBREAKER', cocok: /^penta(dry|silica|breaker)/, b: [CA] },
    { id: 'pentafladd', nama: 'PentaFLADD', cocok: /^pentafladd/, b: [CA, { k: 'x:viscosity', n: 'Viscosity' }, CS] }
  ];
  PL.formatOtomatis = function (nama) { var n = norma(nama).replace(/[^a-z0-9]/g, ''); return PL.FORMAT_COA.filter(function (f) { return f.cocok && f.cocok.test(n); })[0] || PL.FORMAT_COA[0]; };
  PL.formatCoa = function (spek) { var a = uraiJSON(spek && spek.format_coa, null); if (Array.isArray(a) && a.length) return { sendiri: true, b: a }; var f = PL.formatOtomatis(spek && spek.nama); return { sendiri: false, id: f.id, nama: f.nama, b: f.b }; };
  PL.rapikanFormat = function (v) {
    var a = uraiJSON(v, null), out = [], salah = ''; if (v === '' || v === null || v === undefined) return { v: '' }; if (!Array.isArray(a)) return { v: '', salah: 'Format CoA tidak dikenali.' };
    a.slice(0, 30).forEach(function (x, i) {
      x = x || {}; var k = String(x.k || ''), n = rapi(x.n).slice(0, 80), t = function (q) { return String(q === undefined || q === null ? '' : q).split('\n').map(rapi).join('\n').trim().slice(0, 300); }, s = t(x.s), h = t(x.h), o;
      k = PL.LABEL_COA[k] ? k : /^x:/.test(k) && rapi(k.slice(2)) ? PL.kunciLain(k.slice(2)).slice(0, 82) : '';
      if (!n) n = PL.LABEL_COA[k] || ''; if (!n) { if (k || s || h) salah = salah || 'Nama parameter CoA baris ' + (i + 1) + ' wajib diisi.'; return; }
      o = { k: k, n: n }; if (s) o.s = s; if (h) o.h = h; out.push(o);
    });
    return { v: out.length ? JSON.stringify(out) : '', salah: salah };
  };
  /* Isi tabel Parameters | Specifications | Results. Angka memakai titik desimal seperti sertifikat rujukan */
  PL.barisCoa = function (spek, r, fg) {
    var f = PL.formatCoa(spek), a = PL.fgCoa(r, fg).ada, tetap = function (d) { return function (v) { return (+v).toFixed(d); }; }, lentur = function (d) { return function (v) { return String(+(+v).toFixed(d)); }; };
    var gabung = function (ambil, d) { var v = a.map(ambil).filter(ada), n = v.map(function (q) { return PL.angka(q); }); if (!v.length) return ''; if (n.every(function (q) { return typeof q === 'number' && !isNaN(q); })) return n.length === 1 ? n[0] : +(n.reduce(function (x, y) { return x + y; }, 0) / n.length).toFixed(d); return v.map(rapi).filter(function (q, i, w) { return w.indexOf(q) === i; }).join(' / '); };
    var batas = function (mn, mx, fn, u) { return ada(mn) && ada(mx) ? fn(mn) + ' - ' + fn(mx) + u : ada(mx) ? 'Max. ' + fn(mx) + u : ada(mn) ? 'Min. ' + fn(mn) + u : ''; };
    var dua2 = function (v) { var t = (+v).toFixed(2); return t.length < 5 ? '0' + t : t; }, out = [];
    f.b.forEach(function (x) {
      var s = '', h = '', p, S = spek || {}, q;
      if (x.k === 'appearance') { s = S.appearance; h = r.appearance; }
      else if (x.k === 'ph') { s = batas(S.ph_min, S.ph_maks, dua2, ''); h = ada(r.ph) ? tetap(2)(r.ph) : ''; }
      else if (x.k === 'sg') { s = batas(S.sg_min, S.sg_maks, tetap(3), ''); h = ada(r.sg) ? tetap(3)(r.sg) : ''; }
      else if (x.k === 'ts') { s = batas(S.wc_min, S.wc_maks, lentur(2), '%'); q = gabung(function (y) { return y.ts; }, 2); h = ada(q) ? tetap(2)(q) + '%' : ''; }
      else if (x.k === 'cl') { s = batas(S.cl_min, S.cl_maks, lentur(3), '%'); q = gabung(function (y) { return y.cl; }, 3); h = ada(q) ? lentur(3)(q) + '%' : ''; }
      else if (x.k === 'ftir') { s = batas(S.ftir_min, +S.ftir_maks === 1 ? '' : S.ftir_maks, tetap(4), ''); q = gabung(function (y) { return y.ftir; }, 4); h = ada(q) ? tetap(4)(q) : ''; }
      else if (x.k) {
        p = PL.paramLain(S).filter(function (y) { return PL.kunciLain(y.n) === x.k; })[0]; var u = p && p.s ? (p.s === '%' ? '%' : ' ' + p.s) : '';
        if (p) s = batas(p.min, p.maks, lentur(4), u); q = gabung(function (y) { var o = PL.hasilLain(y), kk = Object.keys(o).filter(function (z) { return PL.kunciLain(z) === x.k; })[0]; return kk === undefined ? '' : o[kk]; }, 4); h = typeof q === 'number' ? lentur(4)(q) + u : q;
      }
      if (!f.sendiri && x.k && !ada(s) && !ada(h)) return;                  // format otomatis: baris tanpa batas dan tanpa hasil tidak ikut tercetak
      out.push({ k: x.k, n: x.n, s: x.s || s || '-', h: x.h || h || '-', kosong: !!x.k && !x.h && !ada(h) });
    });
    return out;
  };
  var BULAN_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  PL.fmtTglEN = function (iso) { var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? BULAN_EN[+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1] : ''; };

  /* ---------- Konfirmasi pengiriman: batasnya 2 hari sebelum Tanggal Kirim. Persen = yang melewati batas itu (H-1, H, H+1, dst.) dari semua pengiriman ---------- */
  PL.HARI_KONFIRMASI = 2;
  PL.selisihKonfirmasi = function (r) { return r.tgl_kirim && r.tgl_konfirmasi ? PL.selisih(r.tgl_konfirmasi, r.tgl_kirim) : NaN; };
  PL.hitungKonfirmasi = function (rows) {
    var o = { total: 0, tepat: 0, lambat: 0, belum: 0, tanpaKirim: 0, persen: 0 };
    rows.forEach(function (r) { if (!r.tgl_kirim) { o.tanpaKirim++; return; } o.total++; var s = PL.selisihKonfirmasi(r); if (isNaN(s)) o.belum++; else if (s >= PL.HARI_KONFIRMASI) o.tepat++; else o.lambat++; });
    o.persen = o.total ? Math.round(o.lambat / o.total * 1000) / 10 : 0; return o;
  };

  /* ---------- MSDS berlaku 5 tahun sejak tanggal revisi terakhir ---------- */
  PL.TAHUN_MSDS = 5; PL.JENIS_DOKUMEN = { msds: 'MSDS', pds: 'PDS' };
  PL.berlakuMsds = function (r) { return r && r.tgl_msds ? PL.tambahBulan(r.tgl_msds, PL.TAHUN_MSDS * 12) : ''; };
  PL.statusMsds = function (r, hariIni, ambang) { var t = PL.berlakuMsds(r); if (!t) return ''; var s = PL.selisih(hariIni, t); return s < 0 ? 'Terlambat' : s <= (ambang || 90) ? 'Mendekati' : 'Layak'; };

  /* ---------- 6. Notifikasi dan dashboard (dihitung, tidak disimpan) ---------- */
  PL.HARI_SELESAI = 2;
  PL.notifikasi = function (x, hariIni, cfg) {
    var out = [], hR = +cfg.HARI_RETEST || 30, hK = +cfg.HARI_KALIBRASI || 30, hM = +cfg.HARI_MSDS || 90;
    var tambah = function (o, jatuh, ambang) { var s = PL.selisih(hariIni, jatuh); if (isNaN(s) || s > ambang) return; o.jatuh = jatuh; o.sisa = s; o.status = s < 0 ? 'Overdue' : 'Due'; out.push(o); };
    x.fg.forEach(function (r) { if (r.tutup !== 'Ya' && r.tgl_retest) tambah({ jenis: 'retest', modul: 'fg', ref: r.id, judul: 'Re-test Batch ' + r.kode + ' (' + r.batch + ')', kategori: 'Inspeksi FG' }, r.tgl_retest, hR); });
    x.rm.forEach(function (r) {
      if (r.tutup === 'Ya') return;
      if (r.tgl_exp && r.tgl_exp < hariIni) tambah({ jenis: 'retest', modul: 'rm', ref: r.id, judul: 'Material ' + r.kode + ' (' + r.batch + ') sudah kadaluarsa', kategori: 'Inspeksi RM' }, r.tgl_exp, hR);
      else { var t = PL.tglPengingat(r); if (t) tambah({ jenis: 'retest', modul: 'rm', ref: r.id, judul: (t === r.tgl_exp && t !== r.tgl_retest ? 'Expiry Material ' : 'Re-test Material ') + r.kode + ' (' + r.batch + ')', kategori: 'Inspeksi RM' }, t, hR); }
    });
    x.alat.forEach(function (r) { if (r.tgl_next) tambah({ jenis: 'kalibrasi', modul: 'alat', ref: r.id, judul: 'Kalibrasi ' + r.nama + ' (' + r.id + ')', kategori: 'Alat & Kalibrasi', batas: PL.batasAlat(r) || undefined }, r.tgl_next, hK >= 9999 ? hK : PL.ambangAlat(r, hK)); });   // 99999 = halaman Pengingat meminta semua jadwal
    (x.trialmix || []).forEach(function (r) {
      var t = PL.TEMPLATE[r.template]; if (!t || isNaN(hariKe(r.tgl)) || r.tutup === 'Ya') return;
      var isi = String(r.terisi || '').split(/[,\s]+/).map(Number);
      t.umur.forEach(function (u) { if (isi.indexOf(u[0]) < 0) tambah({ jenis: 'trialmix', modul: 'trialmix', ref: r.id, judul: 'Uji tekan umur ' + u[0] + ' hari, ' + r.id + ' (' + r.customer + ')', kategori: 'Trialmix Semen' }, PL.tambahHari(r.tgl, u[0]), 1); });
    });
    [['spek_produk', 'produk'], ['spek_material', 'material']].forEach(function (q) { (x[q[0]] || []).forEach(function (r) { var t = PL.berlakuMsds(r); if (t) tambah({ jenis: 'msds', modul: q[0], ref: r.id, judul: 'Masa berlaku MSDS ' + r.nama + ' (' + r.id + ')', kategori: 'Master Spesifikasi' }, t, hM); }); });
    /* Yang sudah ditutup atau selesai hanya tampil 2 hari (hari itu dan besoknya), satu baris per uraian. Riwayat lengkap tetap ada di detail data */
    var tampil = {}; (x.tindak || []).slice().reverse().forEach(function (r) { var catat = String(r.dibuat || '').slice(0, 10) || r.tgl, umur = PL.selisih(catat, hariIni), kk = r.modul + '|' + norma(r.judul); if (!r.tgl || isNaN(umur) || umur >= PL.HARI_SELESAI || tampil[kk]) return; tampil[kk] = 1; out.push({ jenis: 'selesai', modul: r.modul, ref: r.ref, judul: r.judul, kategori: r.modul === 'alat' ? 'Alat & Kalibrasi' : r.modul === 'rm' ? 'Inspeksi RM' : r.modul === 'fg' ? 'Inspeksi FG' : 'Trialmix Semen', jatuh: r.tgl, sisa: 0, status: 'Selesai' }); });
    var urut = { Overdue: 0, Due: 1, Selesai: 2 };
    return out.sort(function (a, b) { return urut[a.status] - urut[b.status] || (a.status === 'Selesai' ? (a.jatuh < b.jatuh ? 1 : -1) : a.status === 'Overdue' ? b.sisa - a.sisa : a.sisa - b.sisa); });
  };
  PL.batchRetest = function (x, hariIni) {
    var out = [];
    x.fg.forEach(function (r) { if (r.tutup !== 'Ya' && r.tgl_retest) out.push({ modul: 'fg', id: r.id, kode: r.kode, batch: r.batch, ket: r.kategori, tgl: r.tgl_retest }); });
    x.rm.forEach(function (r) { var t = PL.tglPengingat(r); if (r.tutup !== 'Ya' && t) out.push({ modul: 'rm', id: r.id, kode: r.kode, batch: r.batch, ket: r.supplier, tgl: t }); });
    out.forEach(function (o) { o.sisa = PL.selisih(hariIni, o.tgl); }); out = out.filter(function (o) { return !isNaN(o.sisa); });
    return out.sort(function (a, b) { var la = a.sisa < 0 ? 1 : 0, lb = b.sisa < 0 ? 1 : 0; return lb - la || (la ? b.sisa - a.sisa : a.sisa - b.sisa); });
  };
  /* Periode dashboard: 'YYYY-MM' (satu bulan) atau 'YYYY' (setahun penuh) */
  PL.periodeSah = function (v, baku) { return /^\d{4}(-(0[1-9]|1[0-2]))?$/.test(String(v || '')) ? String(v) : baku; };
  PL.periodeTeks = function (v) { v = String(v || ''); return v.length === 7 ? BLN[+v.slice(5) - 1] + ' ' + v.slice(0, 4) : v; };
  PL.rentangPeriode = function (v) { v = String(v || ''); if (v.length === 4) return [v + '-01-01', v + '-12-31']; var a = v + '-01'; return [a, PL.tambahHari(PL.tambahBulan(a, 1), -1)]; };
  /* Awalan nomor PO: "26/XII/001; 26/XII/002" -> "PCI-PO 26/XII/001; PCI-PO 26/XII/002" */
  PL.pakaiAwalanPO = function (v, awal) { awal = rapi(awal); var s = rapi(v); if (!awal || !s) return s; return s.split(/\s*;\s*/).filter(Boolean).map(function (x) { return norma(x).indexOf(norma(awal)) === 0 ? x : awal + (/[\s\-\/]$/.test(awal) ? '' : ' ') + x; }).join('; '); };
  PL.lepasAwalanPO = function (v, awal) { awal = rapi(awal); var s = rapi(v); if (!awal || !s) return s; return s.split(/\s*;\s*/).filter(Boolean).map(function (x) { return norma(x).indexOf(norma(awal)) === 0 ? rapi(x.slice(awal.length)).replace(/^[\-\/]\s*/, '') : x; }).join('; '); };
  PL.adaAwalanPO = function (v, awal) { awal = norma(awal); var s = rapi(v); return !!awal && (!s || s.split(/\s*;\s*/).filter(Boolean).every(function (x) { return norma(x).indexOf(awal) === 0; })); };
  PL.tglCoa = function (r) { return r.tgl_kirim || r.tgl_issue || ''; };
  /* Skala sumbu yang rapi: n selang, batas bawah/atas kelipatan langkah */
  PL.skalaSumbu = function (mn, mx, n) {
    n = n || 4; if (!isFinite(mn) || !isFinite(mx)) { mn = 0; mx = 1; } if (mx - mn < 1e-9) { var g = Math.abs(mx) * 0.05 || 0.5; mn -= g; mx += g; }
    var raw = (mx - mn) / n, p = Math.pow(10, Math.floor(Math.log10(raw))), L = [1, 2, 2.5, 5, 10], i = 0, langkah, bawah;
    for (; ; i++) { langkah = (L[i % 5] * Math.pow(10, Math.floor(i / 5))) * p; bawah = Math.floor(mn / langkah + 1e-9) * langkah; if (bawah + langkah * n >= mx - 1e-9) break; }
    return { min: +bawah.toFixed(6), max: +(bawah + langkah * n).toFixed(6), langkah: +langkah.toFixed(6) };
  };
  PL.hitungDashboard = function (x, hariIni, cfg, f) {
    f = f || {}; var bln = hariIni.slice(0, 7), thn = hariIni.slice(0, 4);
    var pFG = PL.periodeSah(f.fg, bln), pRM = PL.periodeSah(f.rm, bln), pCoa = PL.periodeSah(f.coa, bln);
    var di = function (a, fn, p) { return a.filter(function (r) { return String(fn(r) || '').slice(0, p.length) === p; }); };
    var fgP = di(x.fg, function (r) { return r.tgl_produksi; }, pFG), rmP = di(x.rm, function (r) { return r.tgl_terima; }, pRM), coaP = di(x.coa, PL.tglCoa, pCoa);
    var adj = fgP.filter(function (r) { return r.adj2 === 'Ya'; }), dp = {};
    var kec = (Array.isArray(f.ak) ? f.ak : []).map(norma).filter(Boolean), fgT = kec.length ? fgP.filter(function (r) { return kec.indexOf(norma(r.kode)) < 0; }) : null, adjT = fgT ? fgT.filter(function (r) { return r.adj2 === 'Ya'; }) : null, pa = {};
    fgP.forEach(function (r) { var k = norma(r.kode); if (!k) return; (pa[k] = pa[k] || { kode: r.kode, n: 0, adj: 0 }).n++; if (r.adj2 === 'Ya') pa[k].adj++; });
    adj.forEach(function (r) { var k = norma(r.kode); (dp[k] = dp[k] || { kode: r.kode, kategori: r.kategori || '', n: 0 }).n++; if (!dp[k].kategori && r.kategori) dp[k].kategori = r.kategori; });
    var detail = Object.keys(dp).map(function (k) { return dp[k]; }).sort(function (a, b) { return b.n - a.n || String(a.kode).localeCompare(String(b.kode)); });
    var kt = {}; coaP.forEach(function (r) { var k = rapi(r.kategori) || 'Tanpa Kategori'; kt[k] = (kt[k] || 0) + 1; });
    var kategori = Object.keys(kt).map(function (k) { return { nama: k, n: kt[k] }; }).sort(function (a, b) { return b.n - a.n || a.nama.localeCompare(b.nama); });
    var th = {}; th[thn] = 1;
    x.fg.forEach(function (r) { var t = String(r.tgl_produksi || '').slice(0, 4); if (/^\d{4}$/.test(t)) th[t] = 1; });
    x.rm.forEach(function (r) { var t = String(r.tgl_terima || '').slice(0, 4); if (/^\d{4}$/.test(t)) th[t] = 1; });
    x.coa.forEach(function (r) { var t = PL.tglCoa(r).slice(0, 4); if (/^\d{4}$/.test(t)) th[t] = 1; });
    /* Tren pH & SG: rata-rata per bulan (atau per hari bila satu bulan dipilih) */
    var tP = rapi(f.produk), tM = tP ? '' : rapi(f.material), tT = /^\d{4}$/.test(String(f.tahun || '')) ? String(f.tahun) : thn, tB = /^(0[1-9]|1[0-2])$/.test(String(f.bulan || '')) ? String(f.bulan) : '';
    var kumpul = {}, masuk = function (tgl, r) { tgl = String(tgl || ''); if (tgl.slice(0, 4) !== tT || (tB && tgl.slice(5, 7) !== tB)) return; var k = tB ? tgl.slice(0, 10) : tgl.slice(0, 7), o = kumpul[k] = kumpul[k] || { ph: 0, np: 0, sg: 0, ns: 0, n: 0 }; o.n++; if (ada(r.ph) && !isNaN(r.ph)) { o.ph += +r.ph; o.np++; } if (ada(r.sg) && !isNaN(r.sg)) { o.sg += +r.sg; o.ns++; } };
    if (!tM) x.fg.forEach(function (r) { if (!tP || norma(r.kode) === norma(tP)) masuk(r.tgl_produksi, r); });
    if (!tP) x.rm.forEach(function (r) { if (!tM || norma(r.kode) === norma(tM)) masuk(r.tgl_terima, r); });
    var titik = [], rata = function (o, k) { return o && o['n' + (k === 'ph' ? 'p' : 's')] ? Math.round(o[k] / o['n' + (k === 'ph' ? 'p' : 's')] * 1000) / 1000 : ''; };
    if (tB) Object.keys(kumpul).sort().forEach(function (k) { var o = kumpul[k]; titik.push({ k: k, b: String(+k.slice(8, 10)), ph: rata(o, 'ph'), sg: rata(o, 'sg'), n: o.n }); });
    else for (var m = 1; m <= (tT === thn ? +bln.slice(5) : 12); m++) { var k = tT + '-' + dua(m), o = kumpul[k]; titik.push({ k: k, b: BLN[m - 1], ph: rata(o, 'ph'), sg: rata(o, 'sg'), n: o ? o.n : 0 }); }
    var unikKode = function (a) { var o = {}; a.forEach(function (r) { if (rapi(r.kode)) o[norma(r.kode)] = rapi(r.kode); }); return Object.keys(o).map(function (k) { return o[k]; }).sort(function (a, b) { return a.localeCompare(b); }); };
    var al = { total: x.alat.length, Layak: 0, Mendekati: 0, Terlambat: 0, 'Tidak Layak': 0, 'Belum Dicek': 0 };
    x.alat.forEach(function (r) { al[PL.statusAlat(r, hariIni, +cfg.HARI_KALIBRASI || 30)]++; });
    var notif = PL.notifikasi(x, hariIni, cfg);
    return {
      tahun: thn, tahunAda: Object.keys(th).sort().reverse(), periode: { fg: pFG, rm: pRM, coa: pCoa },
      kpi: { fg: fgP.length, rm: rmP.length, coa: coaP.length, adj2: adj.length, adj2Persen: fgP.length ? Math.round(adj.length / fgP.length * 1000) / 10 : 0,
        adj2Tanpa: fgT ? { adj2: adjT.length, fg: fgT.length, persen: fgT.length ? Math.round(adjT.length / fgT.length * 1000) / 10 : 0, kecuali: f.ak.slice(0, 60) } : null },
      produkAdj: Object.keys(pa).map(function (k) { return pa[k]; }).sort(function (a, b) { return b.adj - a.adj || b.n - a.n || String(a.kode).localeCompare(String(b.kode)); }),
      detailAdj: detail.slice(0, 60), kategori: kategori,
      tren: { titik: titik, produk: tP, material: tM, tahun: tT, bulan: tB }, produkOpsi: unikKode(x.fg), materialOpsi: unikKode(x.rm),
      alat: al, notif: notif.slice(0, 60), jumlah: { due: notif.filter(function (n) { return n.status === 'Due'; }).length, overdue: notif.filter(function (n) { return n.status === 'Overdue'; }).length }
    };
  };

  /* ---------- 7. Laporan gabungan (tabel, tanpa grafik) ---------- */
  PL.JENIS = { fg: 'Inspeksi Finish Product (FG)', rm: 'Inspeksi Incoming Material (RM)', coa: 'Pengiriman CoA', trialmix: 'Trialmix Semen', sampel: 'Penerimaan Sampel', kirim: 'Pengiriman Sampel', alat: 'Alat dan Kalibrasi' };
  PL.laporan = function (x, hariIni, cfg) {
    var out = [], cust = {}, nm = {};
    (x.coa || []).forEach(function (r) { var ks = PL.pisahDaftar(r.fg_id); if (!ks.length) ks = PL.pisahDaftar(r.batch).map(norma); ks.forEach(function (k) { (cust[k] = cust[k] || []).indexOf(r.customer) < 0 && cust[k].push(r.customer); }); });
    (x.spek_produk || []).forEach(function (s) { nm[norma(s.nama)] = s; });
    (x.fg || []).forEach(function (r) { out.push({ jenis: 'fg', id: r.id, tgl: r.tgl_produksi, batch: r.batch, kode: r.kode, nama: r.kategori, customer: (cust[r.id] || cust[norma(r.batch)] || []).join(', '), status: r.status }); });
    (x.rm || []).forEach(function (r) { out.push({ jenis: 'rm', id: r.id, tgl: r.tgl_terima, batch: r.batch, kode: r.kode, nama: 'Material', customer: r.supplier, status: PL.statusRM(r, hariIni, +cfg.HARI_RETEST || 30) }); });
    (x.coa || []).forEach(function (r) { out.push({ jenis: 'coa', id: r.id, tgl: r.tgl_kirim || r.tgl_issue, batch: r.batch, kode: r.kode, nama: r.kategori, customer: r.customer, status: r.tgl_kirim ? 'Terkirim' : 'Menunggu' }); });
    (x.trialmix || []).forEach(function (r) { out.push({ jenis: 'trialmix', id: r.id, tgl: r.tgl, batch: r.id, kode: (PL.TEMPLATE[r.template] || {}).standar || r.template, nama: r.tipe_semen, customer: r.customer, status: r.status }); });
    (x.sampel || []).forEach(function (r) { out.push({ jenis: 'sampel', id: r.id, tgl: r.tgl_terima, batch: r.id, kode: r.kode, nama: r.kategori, customer: r.asal, status: r.status }); });
    (x.kirim || []).forEach(function (r) { out.push({ jenis: 'kirim', id: r.id, tgl: r.tgl_kirim, batch: r.nomor, kode: r.nama, nama: 'Sampel', customer: r.penerima, status: 'Terkirim' }); });
    (x.alat || []).forEach(function (r) { out.push({ jenis: 'alat', id: r.id, tgl: r.tgl_kal, batch: r.id, kode: r.id, nama: r.nama, customer: r.lembaga, status: PL.statusAlat(r, hariIni, +cfg.HARI_KALIBRASI || 30) }); });
    return out.sort(function (a, b) { return a.tgl < b.tgl ? 1 : a.tgl > b.tgl ? -1 : a.id < b.id ? 1 : -1; });
  };

  /* ---------- 8. Import: pencocokan kolom ---------- */
  function kunciHeader(s) { return norma(s).replace(/[._:*-]/g, ' ').replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ').trim(); }
  /* Jumlah huruf yang berbeda: menoleransi salah ketik judul kolom (KATERGORI, APPEREANCE, ADJUSMENT, LEBAGA) */
  function jarakTeks(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j; for (i = 1; i <= a.length; i++) { var k = [i]; for (j = 1; j <= b.length; j++) k[j] = Math.min(p[j] + 1, k[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = k; } return p[b.length]; }
  PL.MODUL_IMPOR = ['spek_produk', 'spek_material', 'fg', 'rm', 'coa', 'sampel', 'kirim', 'alat'];
  PL.cocokkanHeader = function (tabel, header) {
    var peta = {}, pakai = {}, nama = function (c) { return [c.h].concat(c.alias || [], c.lama || []).map(kunciHeader); };
    var coba = function (uji) { header.forEach(function (h, i) { if (peta[i] || !kunciHeader(h)) return; PL.kolom(tabel).some(function (c) { if (pakai[c.k] || /^(dibuat|diubah|dihapus|status|tutup)/.test(c.k) && tabel !== 'sampel' && tabel !== 'alat') return false; if (uji(c, kunciHeader(h))) { peta[i] = c.k; pakai[c.k] = 1; return true; } return false; }); }); };
    coba(function (c, h) { return kunciHeader(c.h) === h; });
    coba(function (c, h) { return nama(c).indexOf(h) > -1; });
    coba(function (c, h) { return h.length > 5 && nama(c).some(function (a) { return a.length > 5 && jarakTeks(a, h) <= (h.length > 7 ? 2 : 1); }); });
    /* Berkas RM punya dua kolom batch: yang kedua dipakai bila yang pertama kosong, dicatat di Lain-lain bila berbeda */
    if (tabel === 'rm') header.some(function (h, i) { if (peta[i] || !/^(no|nomor) (batch|lot)/.test(kunciHeader(h))) return false; peta[i] = 'batch_2'; return true; });
    /* Spesifikasi lama memakai satu kolom rentang: "pH" berisi "10,00 - 13,00" */
    if (/^spek/.test(tabel)) header.forEach(function (h, i) { if (peta[i]) return; var n = kunciHeader(h); [['ph', /^ph\b/], ['sg', /^(sg|specific gravity)\b/], ['wc', /^(water content|kadar air|ts\/mc|mc|ts)\b/], ['cl', /^(cl|chloride)\b/], ['ftir', /ftir/]].some(function (x) { if (x[1].test(n) && !pakai[x[0] + '_min'] && !pakai[x[0] + '_r']) { peta[i] = x[0] + '_r'; pakai[x[0] + '_r'] = 1; return true; } return false; }); });
    return peta;
  };
  PL.uraiRentang = function (v) {
    var s = rapi(v).toLowerCase(); if (!s) return {};
    var n = (s.match(/\d+(?:[.,]\d+)?/g) || []).map(function (x) { return PL.angka(x); });
    if (n.length >= 2) return { min: Math.min(n[0], n[1]), maks: Math.max(n[0], n[1]) };
    if (n.length === 1) return /min|≥|>/.test(s) ? { min: n[0] } : /ma(ks|x)|≤|</.test(s) ? { maks: n[0] } : { min: n[0], maks: n[0] };
    return {};
  };
  /* "WEEKLY" / "1 MINGGU" / "MINGGUAN" → { n: 1, s: 'Minggu' }; selain itu bulan seperti uraiPeriode */
  PL.uraiPeriodeAlat = function (v) {
    var s = norma(v), n = s.match(/\d+/);
    if (/minggu|week|pekan/.test(s)) return { n: n ? +n[0] : 1, s: 'Minggu' };
    var b = PL.uraiPeriode(v); return b === '' || isNaN(b) ? null : { n: b, s: 'Bulan' };
  };
  /* "YEARLY" → 12, "6 BULAN" → 6, "2 TAHUN" → 24 */
  PL.uraiPeriode = function (v) {
    if (typeof v === 'number') return v; var s = norma(v), n = s.match(/\d+/); if (!s) return '';
    if (n) return /tahun|thn|year|yr/.test(s) ? +n[0] * 12 : +n[0];
    return /year|annual|tahun/.test(s) ? 12 : /semes|half/.test(s) ? 6 : /quarter|triwulan|kuartal/.test(s) ? 3 : /month|bulan/.test(s) ? 1 : NaN;
  };
  /* Petunjuk pilihan yang tertinggal di sel, mis. "LAYAK/TIDAK LAYAK" atau "YA/TIDAK" */
  function petunjuk(c, v, kategori) { if (typeof v !== 'string' || v.indexOf('/') < 0) return false; var p = c.t === 'yatidak' ? YT.pilihan : c.pilihan || (c.k === 'kategori' ? kategori : null); return !!p && v.split('/').every(function (x) { return p.some(function (y) { return norma(y) === norma(x); }); }); }
  /* Judul kolom bisa satu baris, atau dua baris seperti berkas Master Spesifikasi (baris kedua mengisi/mengganti baris pertama) */
  PL.cariHeader = function (m, baris) {
    var baik = { n: -1, header: 0, peta: {}, kepala: baris[0] || [] };
    for (var i = 0; i < Math.min(10, baris.length); i++) [baris[i] || [], baris[i + 1] && baris[i] ? (function (a, b) { var o = []; for (var j = 0; j < Math.max(a.length, b.length); j++) o[j] = typeof b[j] === 'string' && rapi(b[j]) ? b[j] : ada(a[j]) ? a[j] : ''; return o; })(baris[i], baris[i + 1]) : null].forEach(function (h, dua) { if (!h) return; var p = PL.cocokkanHeader(m, h), n = Object.keys(p).length; if (n > baik.n + (dua ? 1 : 0)) baik = { n: n, header: i + dua, peta: p, kepala: h }; });
    return baik;
  };
  /* Modul yang paling cocok dengan sebuah tab */
  PL.tebakModul = function (baris) {
    var baik = { skor: 0 };
    PL.MODUL_IMPOR.forEach(function (m) {
      var c = PL.cariHeader(m, baris), k = Object.keys(c.peta).map(function (x) { return c.peta[x]; }), w = PL.kolom(m).filter(function (y) { return y.wajib; }), kena = w.filter(function (y) { return k.indexOf(y.k) > -1; }).length;
      var skor = k.length + kena * 2 - (w.length - kena) * 1.5; if (k.length >= 3 && skor > baik.skor) baik = { skor: skor, modul: m, header: c.header, peta: c.peta, kepala: c.kepala };
    });
    return baik.modul ? baik : null;
  };
  var KUNCI_ALAMI = {
    fg: ['kode', 'batch'], rm: ['kode', 'batch', 'po'], coa: ['batch', 'batch_eks', 'customer'], sampel: ['kode', 'tgl_terima', 'asal'], kirim: ['nomor', 'nama', 'penerima'], alat: ['id'], spek_produk: ['id'], spek_material: ['id']
  };
  PL.kunciAlami = function (m, r) { return KUNCI_ALAMI[m].map(function (k) { return norma(r[k]); }).join('|'); };

  /* ---------- 9. Aksi API ---------- */
  var SEMUA = null, MANAGER = PL.PERAN_KEBAL;
  function db() { return PL.env.db; }
  function hidup(t) { return db().all(t).filter(function (r) { return !r.dihapus; }); }
  PL.hidup = hidup;
  PL.setelan = function () { var o = {}; PL.PENGATURAN.forEach(function (p) { o[p.id] = p.baku; }); db().all('pengaturan').forEach(function (r) { var p = PL.PENGATURAN.filter(function (y) { return y.id === r.id; })[0]; if (p && (ada(r.nilai) || p.kosong) && (String(r.nilai) !== p.bakuLama || (p.sadar && r.ket === p.ket))) o[r.id] = ada(r.nilai) ? String(r.nilai) : ''; }); return o; };
  function idBaru(t) {
    var a = PL.TABEL[t].awalan, n = +PL.env.urut(t) || 0;
    db().all(t).forEach(function (r) { var m = String(r.id).match(/(\d+)$/); if (m && String(r.id).indexOf(a) === 0) n = Math.max(n, +m[1]); });
    n++; PL.env.setUrut(t, n); return a + ('0000' + n).slice(-Math.max(4, String(n).length));
  }
  PL.idBaru = idBaru;
  PL.catat = function (ctx, aksi, modul, ref, detail) { db().insert('audit', [{ waktu: PL.env.waktu(), oleh: ctx.u ? ctx.u.nama : 'Sistem', aksi: aksi, modul: modul || '', ref: ref || '', detail: String(detail || '').slice(0, 900) }]); };
  function konteksSpek(m) { return m === 'fg' ? { spekP: hidup('spek_produk') } : m === 'rm' ? { spekM: hidup('spek_material') } : m === 'coa' ? { fg: hidup('fg') } : {}; }
  function beda(t, lama, baru) {
    var o = []; PL.kolom(t).forEach(function (c) { if (baru[c.k] === undefined || c.t === 'rumus' || /^(dibuat|diubah|data|lembar)/.test(c.k)) return; if (String(ada(lama[c.k]) ? lama[c.k] : '') !== String(ada(baru[c.k]) ? baru[c.k] : '')) o.push(c.json === 'format' ? c.h + ' diubah' : c.h + ': ' + (ada(lama[c.k]) ? lama[c.k] : 'kosong') + ' → ' + (ada(baru[c.k]) ? baru[c.k] : 'kosong')); });
    return o.join('; ');
  }

  PL.MODUL = ['fg', 'rm', 'coa', 'sampel', 'kirim', 'alat', 'spek_produk', 'spek_material', 'trialmix'];
  PL.kunciDaftar = function (m) { return PL.kolom(m).map(function (c) { return c.k; }).filter(function (k) { return k !== 'dihapus' && k !== 'data' && k !== 'life'; }); };
  var MAKS_DAFTAR = 3000;

  PL.MODUL.forEach(function (m) {
    PL.A[m + '.list'] = { peran: SEMUA, cache: 2, fn: function (ctx, p) {
      var r = hidup(m), total = r.length;
      if (!p.semua && total > MAKS_DAFTAR) r = r.slice(-MAKS_DAFTAR);
      var o = PL.padat(r, PL.kunciDaftar(m)); o.total = total; return o;
    } };
    PL.A[m + '.hapus'] = { peran: SEMUA, tulis: 1, fn: function (ctx, p) {
      var r = db().get(m, p.id); if (!r || r.dihapus) throw galat('NOT_FOUND', 'Data tidak ditemukan. Mungkin sudah dihapus pengguna lain.');
      if (m === 'fg' && hidup('coa').some(function (c) { return PL.pisahDaftar(c.fg_id).indexOf(r.id) > -1; })) throw galat('VALIDATION', 'Inspeksi ini sudah dipakai di CoA. Hapus CoA-nya dulu.');
      db().update(m, p.id, { dihapus: PL.env.waktu(), diubah_oleh: ctx.u.nama });
      PL.catat(ctx, 'Hapus', PL.TABEL[m].tab, p.id, r.kode || r.nama || r.customer || ''); return { id: p.id };
    } };
  });

  /* Simpan (tambah/ubah) untuk semua modul selain trialmix */
  PL.siapkanBaris = function (m, d, lama, longgar) {
    var h = PL.bersihkan(m, d, longgar), salah = h.salah, r = {}, x = konteksSpek(m);
    PL.kolom(m).forEach(function (c) { r[c.k] = h.data[c.k] !== undefined ? h.data[c.k] : lama ? lama[c.k] : ada(c.baku) ? c.baku : ''; if (!ada(r[c.k]) && c.baku) r[c.k] = c.baku; });
    PL.turunan(m, r, x);
    PL.periksaWajib(m, r, salah);
    return { r: r, salah: salah, x: x };
  };
  PL.MODUL.filter(function (m) { return m !== 'trialmix'; }).forEach(function (m) {
    PL.A[m + '.simpan'] = { peran: SEMUA, tulis: 1, fn: function (ctx, p) {
      var d = p.data || {}, lama = p.id ? db().get(m, p.id) : null, T = PL.TABEL[m], spek = /^spek/.test(m);
      if (p.id && (!lama || lama.dihapus)) throw galat('NOT_FOUND', 'Data tidak ditemukan. Mungkin sudah dihapus pengguna lain.');
      if (lama && p.versi !== undefined && String(p.versi || '') !== String(lama.diubah || '')) throw galat('KONFLIK', 'Data ini baru saja diubah oleh ' + (lama.diubah_oleh || 'pengguna lain') + '. Muat ulang lalu ulangi perubahan Anda.');
      ['dibuat', 'dibuat_oleh', 'diubah', 'diubah_oleh', 'dihapus', 'status_hitung', 'tutup'].forEach(function (k) { delete d[k]; });
      if (m === 'fg' || m === 'rm') delete d.status;
      if (lama || T.awalan) delete d.id;
      var s = PL.siapkanBaris(m, d, lama), r = s.r, salah = s.salah;
      if (m === 'rm' && ada(r.po) && (!lama || norma(r.po) !== norma(lama.po))) r.po = PL.pakaiAwalanPO(r.po, PL.setelan().AWALAN_PO);
      if (m === 'fg' && r.kode && PL.spekRancu(s.x.spekP, r)) salah.kode = 'Nama ini dipakai ID ' + PL.spekKembar(s.x.spekP, r.kode).map(function (y) { return y.id; }).join(' dan ') + '. Pilih produknya dari daftar.';
      else if (m === 'fg' && r.kode && !PL.spekBaris(s.x.spekP, r)) salah.kode = 'Kode produk belum ada di Master Spesifikasi.';
      if (m === 'rm' && r.kode && !PL.cariSpek(s.x.spekM, r.kode)) salah.kode = 'Kode material belum ada di Master Spesifikasi.';
      if (m === 'coa' && !salah.batch) { var g = PL.fgCoa(r, s.x.fg), j = PL.gabungFG(g.ada); if (g.hilang.length) salah.batch = 'Batch ' + g.hilang.join(', ') + ' belum ada di Inspeksi FG.'; else if (!j) salah.batch = 'Batch ini belum ada di Inspeksi FG.'; else if (j.gagal.length) salah.batch = 'Batch ' + j.gagal.join(', ') + ' berstatus Gagal, CoA tidak bisa dibuat.'; else if (j.kodeBeda) salah.batch = 'Semua batch internal dalam satu CoA harus produk yang sama.'; else if (j.n > PL.MAKS_BATCH_COA) salah.batch = 'Maksimal ' + PL.MAKS_BATCH_COA + ' batch internal dalam satu CoA.'; else if (!ada(r.qty) && ada(j.qty)) { r.qty = j.qty; delete salah.qty; } }
      if (m === 'fg' || m === 'rm') { var dup = hidup(m).filter(function (y) { return y.id !== p.id && PL.kunciAlami(m, y) === PL.kunciAlami(m, r) && !(m === 'fg' && ada(y.spek_id) && ada(r.spek_id) && norma(y.spek_id) !== norma(r.spek_id)); })[0]; if (dup && !salah.batch) salah.batch = 'Batch ini sudah tercatat di ' + dup.id + '.'; }
      if (spek) { var kem = hidup(m).filter(function (y) { return y.id !== (p.id || null) && norma(y.nama) === norma(r.nama); })[0]; if (kem && m === 'spek_material') salah.nama = 'Nama ini sudah dipakai ID ' + kem.id + '.'; PL.PARAM.forEach(function (q) { if (q.min && ada(r[q.min]) && ada(r[q.maks]) && +r[q.min] > +r[q.maks]) salah[q.maks] = 'Batas maksimum lebih kecil dari minimum.'; }); }
      if (m === 'rm' && r.tgl_buat && r.tgl_exp && r.tgl_exp < r.tgl_buat) salah.tgl_exp = 'Expiry Date lebih awal dari Manufacture Date.';
      if (m === 'coa' && r.tgl_kirim && r.tgl_issue && r.tgl_kirim < r.tgl_issue) salah.tgl_kirim = 'Tanggal Kirim lebih awal dari Tanggal Issue.';
      var mati = null;
      if (!lama && !T.awalan && r.id) { var sama = db().get(m, r.id); if (sama && !sama.dihapus) salah.id = 'Kode ini sudah dipakai.'; else if (sama) mati = sama; }
      if (Object.keys(salah).length) throw galat('VALIDATION', salah[Object.keys(salah)[0]], salah);
      if (m === 'kirim' && !r.nomor) { var aw = PL.rapi(PL.setelan().AWALAN_SJ) + ' ' + r.tgl_kirim.replace(/-/g, ''), n = 1, ada3 = {}; hidup('kirim').forEach(function (y) { ada3[norma(y.nomor)] = 1; }); r.nomor = PL.rapi(aw); while (ada3[norma(r.nomor)]) { n++; r.nomor = PL.rapi(aw) + '-' + n; } }
      var kini = PL.env.waktu();
      r.diubah = kini; r.diubah_oleh = ctx.u.nama;
      /* Hasil uji tidak disentuh → status lama dipertahankan (termasuk Gagal dari re-test) */
      if (lama && (m === 'fg' || m === 'rm') && lama.status && lama.status !== 'Menunggu' && ['kode', 'appearance', 'ph', 'sg', 'ts', 'cl', 'ftir', 'hasil_lain'].every(function (k) { return String(ada(lama[k]) ? lama[k] : '') === String(ada(r[k]) ? r[k] : ''); })) r.status = lama.status;
      if (lama) {
        if ((m === 'fg' || m === 'rm') && String(lama.tgl_retest) !== String(r.tgl_retest)) r.tutup = '';
        var ub = beda(m, lama, r); db().update(m, p.id, r); if (ub) PL.catat(ctx, 'Ubah', T.tab, p.id, ub);
      } else {
        r.dibuat = kini; r.dibuat_oleh = ctx.u.nama; r.dihapus = '';
        if (T.awalan) r.id = idBaru(m);
        if (mati) db().update(m, r.id, r); else db().insert(m, [r]);
        PL.catat(ctx, 'Tambah', T.tab, r.id, r.kode || r.nama || '');
      }
      /* Nama produk kini dipakai dua ID: inspeksi lama diikat ke spesifikasi yang sudah ada lebih dulu */
      if (m === 'spek_produk' && kem) hidup('fg').forEach(function (y) { if (!ada(y.spek_id) && norma(y.kode) === norma(r.nama)) db().update('fg', y.id, { spek_id: kem.id }, true); });
      /* Batas spesifikasi berubah → status Lulus/Gagal yang lama TIDAK ikut berubah. Hanya yang masih Menunggu dinilai ulang. */
      if (spek) { var mm = m === 'spek_produk' ? 'fg' : 'rm', sl = hidup(m); hidup(mm).forEach(function (y) { if (y.status !== 'Menunggu' || (norma(y.kode) !== norma(r.nama) && norma(y.kode) !== norma(r.id))) return; if (mm === 'fg' && (PL.spekRancu(sl, y) || PL.spekBaris(sl, y).id !== r.id)) return; var st = PL.statusUji(r, y); if (st !== 'Menunggu') db().update(mm, y.id, { status: st }, true); }); }
      return { id: r.id, baris: r };
    } };
  });

  /* Trialmix */
  PL.siapkanTrialmix = function (d, data) {
    var h = PL.bersihkan('trialmix', d), r = h.data, salah = PL.periksaWajib('trialmix', r, h.salah), t = PL.TEMPLATE[r.template], bersih = { komposisi: {}, tekan: {}, mortar: {} }; data = PL.normalTrial(data);
    if (!t) salah.template = 'Pilih template pengujian.';
    var num = function (v, kolom, nama, ribuan) { var n = PL.angka(v, ribuan); if (n !== '' && (isNaN(n) || n < 0)) { salah[kolom] = nama + ' harus berupa angka.'; return ''; } return n; };
    if (t) PL.KOMPOSISI.concat(PL.FISIK).forEach(function (x) { var v = num(data.komposisi[x[0]], 'komposisi.' + x[0], 'Komposisi semen, ' + x[1], PL.RIBUAN_TRIAL[x[0]]); if (v !== '') bersih.komposisi[x[0]] = v; });
    if (t) PL.SAMPEL.forEach(function (s) {
      var m = (data.mortar || {})[s] || {}, q = (data.tekan || {})[s] || {}, N = 'Sample-' + s.slice(1) + ', ';
      bersih.mortar[s] = {}; bersih.tekan[s] = {};
      PL.MORTAR.forEach(function (x) { if (PL.MORTAR_TEKS[x[0]]) { if (rapi(m[x[0]])) bersih.mortar[s][x[0]] = rapi(m[x[0]]).slice(0, 60); return; } var v = num(m[x[0]], 'mortar.' + s + '.' + x[0], N + x[1], PL.RIBUAN_TRIAL[x[0]]); if (v !== '') bersih.mortar[s][x[0]] = v; });
      t.umur.forEach(function (u) { var b = (q[u[0]] || []).slice(0, 6); while (b.length < u[1]) b.push({}); bersih.tekan[s][u[0]] = b.map(function (y, i) { return { g: num(y.g, 'tekan.' + s + '.' + u[0] + '.' + i + '.g', N + 'berat umur ' + u[0] + ' hari'), kn: num(y.kn, 'tekan.' + s + '.' + u[0] + '.' + i + '.kn', N + 'beban umur ' + u[0] + ' hari') }; }); });
    });
    if (t) { var isi = PL.umurTerisi(r, bersih); r.terisi = isi.join(', '); r.status = isi.length === t.umur.length ? 'Selesai' : 'Menunggu'; }
    return { r: r, data: bersih, salah: salah };
  };
  PL.A['trialmix.ambil'] = { peran: SEMUA, cache: 2, fn: function (ctx, p) { var r = db().get('trialmix', p.id); if (!r || r.dihapus) throw galat('NOT_FOUND', 'Trialmix tidak ditemukan.'); var o = {}; PL.kunciDaftar('trialmix').forEach(function (k) { o[k] = r[k]; }); o.data = typeof r.data === 'string' ? JSON.parse(r.data || '{}') : r.data; return o; } };
  PL.A['trialmix.simpan'] = { peran: SEMUA, tulis: 1, fn: function (ctx, p) {
    var lama = p.id ? db().get('trialmix', p.id) : null;
    if (p.id && (!lama || lama.dihapus)) throw galat('NOT_FOUND', 'Trialmix tidak ditemukan.');
    if (lama && p.versi !== undefined && String(p.versi || '') !== String(lama.diubah || '')) throw galat('KONFLIK', 'Trialmix ini baru saja diubah oleh ' + (lama.diubah_oleh || 'pengguna lain') + '. Muat ulang lalu ulangi perubahan Anda.');
    var s = PL.siapkanTrialmix(p.data || {}, p.isi || {}), r = s.r, kini = PL.env.waktu();
    if (Object.keys(s.salah).length) throw galat('VALIDATION', s.salah[Object.keys(s.salah)[0]], s.salah);
    ['dibuat', 'dibuat_oleh', 'dihapus', 'lembar', 'tutup', 'id'].forEach(function (k) { delete r[k]; });
    r.data = JSON.stringify(s.data); r.diubah = kini; r.diubah_oleh = ctx.u.nama;
    if (r.data.length > 48000) throw galat('VALIDATION', 'Data formulir terlalu besar untuk satu sel Google Sheets.');
    if (lama) { var ub = beda('trialmix', lama, r); db().update('trialmix', p.id, r); r.id = p.id; PL.catat(ctx, 'Ubah', 'Trialmix', p.id, ub || 'Data uji diperbarui'); }
    else { r.id = idBaru('trialmix'); r.dibuat = kini; r.dibuat_oleh = ctx.u.nama; r.dihapus = ''; r.tutup = ''; r.lembar = ''; db().insert('trialmix', [r]); PL.catat(ctx, 'Tambah', 'Trialmix', r.id, r.customer); }
    PL.env.antre('lembar_trialmix', r.id);
    var br = {}, sumber = db().get('trialmix', r.id); PL.kunciDaftar('trialmix').forEach(function (k) { br[k] = sumber[k]; });
    return { id: r.id, diubah: kini, baris: br };
  } };

  /* Tindak lanjut: re-test selesai, kalibrasi selesai, atau tutup pengingat */
  PL.A['tindak.list'] = { peran: SEMUA, cache: 2, fn: function () { return PL.padat(hidup('tindak').slice(-1500), PL.kunciDaftar('tindak')); } };
  PL.A['tindak.simpan'] = { peran: SEMUA, tulis: 1, fn: function (ctx, p) {
    var m = p.modul, r = ['fg', 'rm', 'alat', 'trialmix'].indexOf(m) > -1 ? db().get(m, p.ref) : null; if (!r || r.dihapus) throw galat('NOT_FOUND', 'Data tidak ditemukan.');
    var h = PL.bersihkan('tindak', { tgl: p.tgl || PL.env.hariIni(), berikut: p.berikut, hasil: p.hasil, lembaga: p.lembaga, catatan: p.catatan }), d = h.data, salah = h.salah, kini = PL.env.waktu(), ubah = { diubah: kini, diubah_oleh: ctx.u.nama }, jenis, jatuh;
    if (d.tgl && d.tgl > PL.env.hariIni()) salah.tgl = 'Tanggal selesai tidak boleh di masa depan.';
    if (p.tutup) {
      if (m === 'alat') throw galat('VALIDATION', 'Pengingat kalibrasi tidak bisa ditutup. Catat hasil kalibrasinya.');
      if (r.tutup === 'Ya') { var sdh = {}; PL.kunciDaftar(m).forEach(function (k) { sdh[k] = r[k]; }); return { ref: p.ref, modul: m, baris: sdh }; }   // sudah ditutup: tidak dicatat dua kali
      jenis = 'Pengingat ditutup'; d.hasil = d.hasil || 'Ditutup'; d.berikut = ''; jatuh = m === 'trialmix' ? '' : PL.tglPengingat(r); ubah.tutup = 'Ya';
    } else if (m === 'alat') {
      jenis = 'Kalibrasi'; jatuh = r.tgl_next; if (['Layak', 'Tidak Layak'].indexOf(d.hasil) < 0) salah.hasil = 'Pilih hasil kalibrasi.';
      if (d.tgl && !d.berikut && r.periode) d.berikut = PL.tambahPeriode(d.tgl, r.periode, PL.satuanPeriode(r)); if (!d.berikut) salah.berikut = 'Jadwal berikutnya wajib diisi.';
      ubah.tgl_kal = d.tgl; ubah.tgl_next = d.berikut; ubah.status = d.hasil; if (d.lembaga) ubah.lembaga = d.lembaga;
    } else if (m === 'trialmix') throw galat('VALIDATION', 'Isi beban uji di formulir trialmix.');
    else {
      jenis = 'Re-test'; jatuh = PL.tglPengingat(r); if (['Lulus', 'Gagal'].indexOf(d.hasil) < 0) salah.hasil = 'Pilih hasil re-test.';
      if (d.hasil === 'Lulus' && !d.berikut) salah.berikut = 'Jadwal re-test berikutnya wajib diisi.';
      if (d.hasil === 'Gagal') { ubah.status = 'Gagal'; ubah.tutup = 'Ya'; d.berikut = ''; } else { ubah.tgl_retest = d.berikut; ubah.tutup = ''; if (m === 'rm' && r.tgl_exp && d.berikut > r.tgl_exp) salah.berikut = 'Melewati Expiry Date material (' + PL.fmtTgl(r.tgl_exp) + ').'; }
    }
    if (d.berikut && d.tgl && d.berikut <= d.tgl) salah.berikut = 'Jadwal berikutnya harus setelah tanggal selesai.';
    if (Object.keys(salah).length) throw galat('VALIDATION', salah[Object.keys(salah)[0]], salah);
    db().update(m, p.ref, ubah);
    var judul = jenis + ' ' + (m === 'alat' ? r.nama + ' (' + r.id + ')' : m === 'trialmix' ? r.id : r.kode + ' (' + r.batch + ')');
    db().insert('tindak', [{ id: idBaru('tindak'), jenis: jenis, modul: m, ref: p.ref, judul: judul, jatuh: jatuh || '', tgl: d.tgl, hasil: d.hasil || '', berikut: d.berikut || '', lembaga: d.lembaga || '', catatan: d.catatan || '', dibuat: kini, dibuat_oleh: ctx.u.nama, diubah: '', diubah_oleh: '', dihapus: '' }]);
    PL.catat(ctx, jenis, PL.TABEL[m].tab, p.ref, judul + ', hasil ' + (d.hasil || '-'));
    var br = {}, sumber = db().get(m, p.ref); PL.kunciDaftar(m).forEach(function (k) { br[k] = sumber[k]; });
    return { ref: p.ref, modul: m, baris: br };
  } };

  /* Dokumen MSDS/PDS di Master Spesifikasi: dipanggil setelah berkas tersimpan (server dan mode demo) */
  PL.siapDokumen = function (p) {
    var m = String(p.modul), j = String(p.jenis); if (!/^spek_(produk|material)$/.test(m) || !PL.JENIS_DOKUMEN[j]) throw galat('VALIDATION', 'Dokumen spesifikasi hanya MSDS atau PDS.');
    var t = PL.tanggal(p.tgl_revisi); if (!t) throw galat('VALIDATION', 'Tanggal revisi wajib diisi.', { tgl_revisi: 'Tanggal revisi wajib diisi.' }); if (t > PL.env.hariIni()) throw galat('VALIDATION', 'Tanggal revisi tidak boleh di masa depan.', { tgl_revisi: 'Tidak boleh di masa depan.' });
    return { kolom: 'tgl_' + j, tgl: t, nama: PL.JENIS_DOKUMEN[j] };
  };
  PL.catatDokumen = function (ctx, p) {
    var d = PL.siapDokumen(p), r = db().get(p.modul, p.ref), ubah = { diubah: PL.env.waktu(), diubah_oleh: ctx.u.nama }, br = {}; if (!r || r.dihapus) throw galat('NOT_FOUND', 'Spesifikasi tidak ditemukan.');
    ubah[d.kolom] = d.tgl; db().update(p.modul, p.ref, ubah, true); PL.catat(ctx, 'Unggah ' + d.nama, PL.TABEL[p.modul].tab, p.ref, r.nama + ', revisi ' + PL.fmtTgl(d.tgl));
    r = db().get(p.modul, p.ref); PL.kunciDaftar(p.modul).forEach(function (k) { br[k] = r[k]; }); return br;
  };
  /* Unduhan dari pratinjau dicatat di Audit Log, menggantikan keterangan cetak di kertas */
  PL.A['unduh.catat'] = { peran: SEMUA, tulis: 1, fn: function (ctx, p) {
    var F = { pdf: 'PDF', png: 'PNG' }, m = String(p.modul), lap = m === 'laporan', r = lap ? null : PL.TABEL[m] && PL.MODUL.indexOf(m) > -1 ? db().get(m, p.ref) : null; if (!lap && (!r || r.dihapus)) throw galat('NOT_FOUND', 'Data tidak ditemukan. Mungkin sudah dihapus pengguna lain.');
    PL.catat(ctx, 'Unduh ' + (F[p.format] || 'berkas'), lap ? 'Laporan' : PL.TABEL[m].tab, lap ? '' : r.id, lap ? '' : r.kode || r.customer || ''); return {};
  } };
  PL.A['dash.data'] = { peran: SEMUA, cache: 2, fn: function (ctx, p) {
    return PL.hitungDashboard({ fg: hidup('fg'), rm: hidup('rm'), coa: hidup('coa'), alat: hidup('alat'), trialmix: hidup('trialmix'), tindak: hidup('tindak'), spek_produk: hidup('spek_produk'), spek_material: hidup('spek_material') }, PL.env.hariIni(), PL.setelan(), p || {});
  } };

  /* ---------- Hak akses per peran (v1.6): Manager Lab mengatur Lihat/Ubah per fitur untuk tiap peran ---------- */
  function daftarPeran() { var r = db().get('pengaturan', PL.KUNCI_PERAN); return PL.uraiPeran(r && r.nilai); }
  PL.daftarNamaPeran = function () { return PL.PERAN_KEBAL.concat(daftarPeran().map(function (p) { return p.nama; })); };
  PL.aksesPengguna = function (u) { return PL.aksesUntuk(daftarPeran(), u && u.peran); };
  /* Dipakai Kode.gs sebelum cache dan sebelum kunci tulis, juga oleh PL.tangani (mode demo) */
  PL.tolakAksi = function (a, aksi, u, p) {
    if (!a || a.publik || !u) return null;
    if (a.peran && a.peran.indexOf(u.peran) < 0) return { ok: false, error: { code: 'FORBIDDEN', message: 'Fitur ini hanya untuk ' + a.peran.join(', ') + '.' } };
    if (PL.PERAN_KEBAL.indexOf(u.peran) > -1) return null;
    var cari = function (id) { return db().get('lampiran', id); }, s = PL.syaratAksi(aksi, p, cari);
    if (!s || PL.bolehAksi(PL.aksesPengguna(u), aksi, p, cari)) return null;
    var f = PL.FITUR.filter(function (x) { return x.id === s.fitur[0]; })[0];
    return { ok: false, error: { code: 'FORBIDDEN', akses: 1, message: 'Peran ' + u.peran + ' tidak diberi akses ' + (s.mode === 'baca' ? 'melihat' : 'mengubah') + ' ' + (f ? f.label : 'data ini') + '. Hubungi Manager Lab.' } };
  };
  function infoPeran() {
    var d = daftarPeran(), jml = {}; hidup('pengguna').forEach(function (u) { jml[u.peran] = (jml[u.peran] || 0) + 1; });
    return { fitur: PL.FITUR.map(function (f) { return { id: f.id, label: f.label, ikon: f.ikon, ubah: f.ubah }; }),
      peran: PL.PERAN_KEBAL.map(function (n) { return { nama: n, kebal: 1, ket: 'Akses penuh, termasuk Pengaturan, Pengguna, dan Import Data', akses: PL.aksesPenuh(), jumlah: jml[n] || 0 }; })
        .concat(d.map(function (p) { return { nama: p.nama, ket: p.ket, baku: p.nama === PL.PERAN_STAF ? 1 : 0, khusus: p.akses ? 1 : 0, akses: p.akses || PL.aksesPenuh(), jumlah: jml[p.nama] || 0 }; })) };
  }
  function tulisPeran(d) {
    var v = JSON.stringify({ v: 1, peran: d.map(function (p) { return { nama: p.nama, ket: p.ket || '', akses: p.akses || null }; }) });
    if (db().get('pengaturan', PL.KUNCI_PERAN)) db().update('pengaturan', PL.KUNCI_PERAN, { nilai: v }); else db().insert('pengaturan', [{ id: PL.KUNCI_PERAN, nilai: v, ket: 'Peran dan hak akses per fitur. Diatur dari Pengaturan > Peran & Hak Akses di aplikasi.' }]);
  }
  function ringkasAkses(a) { return a ? PL.FITUR.map(function (f) { return f.label + ': ' + { crud: 'lihat & ubah', baca: 'lihat', tidak: 'tidak' }[a[f.id]]; }).join(', ') : 'hak bawaan (semua fitur)'; }
  PL.A['peran.list'] = { peran: MANAGER, fn: function () { return infoPeran(); } };
  PL.A['peran.simpan'] = { peran: MANAGER, tulis: 1, fn: function (ctx, p) {
    var d = daftarPeran(), lama = rapi(p.lama), nama = rapi(p.nama).slice(0, 40), salah = {}, i = -1;
    d.forEach(function (x, j) { if (lama && x.nama === lama) i = j; });
    if (lama && i < 0) throw galat('NOT_FOUND', 'Peran ' + lama + ' tidak ditemukan. Muat ulang halaman.');
    if (!nama) salah.nama = 'Nama peran wajib diisi.';
    else if (PL.PERAN_KEBAL.concat(d.map(function (x) { return x.nama; })).some(function (n) { return norma(n) === norma(nama) && !(i > -1 && n === lama); })) salah.nama = 'Nama peran ini sudah ada.';
    else if (i > -1 && lama === PL.PERAN_STAF && nama !== PL.PERAN_STAF) salah.nama = 'Nama peran bawaan tidak bisa diubah.';
    if (Object.keys(salah).length) throw galat('VALIDATION', salah.nama, salah);
    var akses = p.akses ? PL.rapikanAkses(p.akses) : nama === PL.PERAN_STAF ? null : PL.aksesPenuh(), baru = { nama: nama, ket: rapi(p.ket).slice(0, 120), akses: akses };
    if (i > -1) {
      d[i] = baru;
      if (lama !== nama) hidup('pengguna').forEach(function (u) { if (u.peran === lama) db().update('pengguna', u.id, { peran: nama, diubah: PL.env.waktu(), diubah_oleh: ctx.u.nama }); });
      PL.catat(ctx, 'Ubah', 'Peran', nama, (lama !== nama ? 'Nama: ' + lama + ' → ' + nama + '. ' : '') + ringkasAkses(akses));
    } else { d.push(baru); PL.catat(ctx, 'Tambah', 'Peran', nama, ringkasAkses(akses)); }
    tulisPeran(d); return infoPeran();
  } };
  PL.A['peran.hapus'] = { peran: MANAGER, tulis: 1, fn: function (ctx, p) {
    var d = daftarPeran(), nama = rapi(p.nama), n = hidup('pengguna').filter(function (u) { return u.peran === nama; }).length;
    if (nama === PL.PERAN_STAF || PL.PERAN_KEBAL.indexOf(nama) > -1) throw galat('VALIDATION', 'Peran bawaan tidak bisa dihapus.');
    if (!d.some(function (x) { return x.nama === nama; })) throw galat('NOT_FOUND', 'Peran tidak ditemukan.');
    if (n) throw galat('VALIDATION', 'Peran ' + nama + ' masih dipakai ' + n + ' pengguna. Pindahkan mereka ke peran lain dulu.');
    tulisPeran(d.filter(function (x) { return x.nama !== nama; })); PL.catat(ctx, 'Hapus', 'Peran', nama, ''); return infoPeran();
  } };

  /* Akun */
  function profil(u) { return { id: u.id, nama: u.nama, username: u.username, email: u.email, peran: u.peran, ganti: u.ganti, akses: PL.PERAN_KEBAL.indexOf(u.peran) > -1 ? null : PL.aksesPengguna(u) }; }
  PL.tampilanMentah = function () { var r = db().get('pengaturan', PL.KUNCI_TAMPILAN), d = null; try { d = JSON.parse(r && r.nilai || '{}'); } catch (e) { } return d && typeof d === 'object' ? d : {}; };
  PL.tampilan = function () { return PL.rapikanTampilan(PL.tampilanMentah()); };              // tanpa ID berkas Drive: isi ini terbuka untuk umum
  PL.A['auth.config'] = { publik: 1, fn: function () { return { googleClientId: PL.env.prop('GOOGLE_CLIENT_ID') || '', perusahaan: PL.setelan().PERUSAHAAN, versi: PL.VERSI, tampilan: PL.tampilan() }; } };
  PL.A['auth.masuk'] = { publik: 1, rahasia: 1, fn: function (ctx, p) {
    var nama = norma(p.username), kunci = 'gagal_' + nama, n = +PL.env.hitungGagal(kunci) || 0;
    if (!nama || !p.sandi) throw galat('VALIDATION', 'Isi username dan kata sandi.');
    if (n >= 5) throw galat('LOCKED', 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.');
    var u = hidup('pengguna').filter(function (x) { return norma(x.username) === nama || (x.email && norma(x.email) === nama); })[0];
    if (!u || u.aktif !== 'Ya' || !PL.env.cekSandi(u.id, String(p.sandi))) {
      PL.env.tambahGagal(kunci); PL.catat({}, 'Login gagal', 'Keamanan', '', 'Username: ' + nama.slice(0, 60) + ', percobaan ke-' + (n + 1));
      throw galat('AUTH_FAILED', 'Username atau kata sandi salah.' + (n >= 2 ? ' Sisa percobaan: ' + Math.max(0, 4 - n) + '.' : ''));
    }
    PL.env.hapusGagal(kunci); PL.catat({ u: u }, 'Login', 'Keamanan', u.id, 'Username dan kata sandi');
    return { token: PL.env.buatToken(u.id), me: profil(u) };
  } };
  PL.A['auth.google'] = { publik: 1, rahasia: 1, fn: function (ctx, p) {
    var g = PL.env.verifikasiGoogle(p.idToken), u = hidup('pengguna').filter(function (x) { return x.email && norma(x.email) === norma(g.email); })[0];
    if (!u || u.aktif !== 'Ya') { PL.catat({}, 'Login ditolak', 'Keamanan', '', 'Email belum terdaftar: ' + g.email); throw galat('AUTH_FAILED', 'Email ' + g.email + ' belum terdaftar. Minta Manager Lab mendaftarkannya.'); }
    PL.catat({ u: u }, 'Login', 'Keamanan', u.id, 'Akun Google');
    return { token: PL.env.buatToken(u.id), me: profil(u) };
  } };
  PL.A['auth.boot'] = { peran: SEMUA, cache: 1, fn: function (ctx) { return { me: profil(ctx.u), setelan: PL.setelan(), hariIni: PL.env.hariIni(), versi: PL.VERSI }; } };
  function cekKuat(s) { if (String(s || '').length < 8 || !/[A-Za-z]/.test(s) || !/\d/.test(s)) throw galat('VALIDATION', 'Kata sandi minimal 8 karakter, berisi huruf dan angka.', { baru: 'Minimal 8 karakter, berisi huruf dan angka.' }); }
  PL.A['auth.gantiSandi'] = { peran: SEMUA, tulis: 1, rahasia: 1, fn: function (ctx, p) {
    if (!PL.env.cekSandi(ctx.u.id, String(p.lama || ''))) throw galat('VALIDATION', 'Kata sandi lama salah.', { lama: 'Kata sandi lama salah.' });
    cekKuat(p.baru); PL.env.setSandi(ctx.u.id, String(p.baru)); PL.env.cabutSesi(ctx.u.id);
    db().update('pengguna', ctx.u.id, { ganti: 'Tidak' }); PL.catat(ctx, 'Ganti kata sandi', 'Keamanan', ctx.u.id, '');
    return { token: PL.env.buatToken(ctx.u.id) };
  } };
  PL.A['auth.keluarSemua'] = { peran: SEMUA, tulis: 1, fn: function (ctx) { PL.env.cabutSesi(ctx.u.id); PL.catat(ctx, 'Keluar dari semua perangkat', 'Keamanan', ctx.u.id, ''); return {}; } };

  /* Pengguna, pengaturan, rahasia, audit: khusus peran kebal (Manager Lab dan Superadmin) */
  PL.A['pengguna.list'] = { peran: MANAGER, cache: 1, fn: function () { return PL.padat(hidup('pengguna'), ['id', 'nama', 'username', 'email', 'peran', 'aktif', 'ganti', 'diubah']); } };
  PL.A['pengguna.simpan'] = { peran: MANAGER, tulis: 1, rahasia: 1, fn: function (ctx, p) {
    var lama = p.id ? db().get('pengguna', p.id) : null, d = p.data || {}, h = PL.bersihkan('pengguna', { nama: d.nama, username: d.username, email: d.email, peran: d.peran, aktif: d.aktif }), r = h.data, salah = h.salah, kini = PL.env.waktu();
    if (p.id && !lama) throw galat('NOT_FOUND', 'Pengguna tidak ditemukan.');
    if (lama) PL.kolom('pengguna').forEach(function (c) { if (r[c.k] === undefined) r[c.k] = lama[c.k]; });
    PL.periksaWajib('pengguna', r, salah);
    if (r.peran) { var pn = PL.daftarNamaPeran().filter(function (n) { return norma(n) === norma(r.peran); })[0]; if (pn) r.peran = pn; else salah.peran = 'Peran ' + r.peran + ' belum ada. Tambahkan dulu lewat tombol Tambah Peran.'; }
    r.username = norma(r.username); r.email = norma(r.email);
    if (r.username && !/^[a-z0-9._-]{3,40}$/.test(r.username)) salah.username = 'Username 3–40 karakter: huruf, angka, titik, garis bawah, atau strip.';
    if (r.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(r.email)) salah.email = 'Email tidak valid.';
    hidup('pengguna').forEach(function (x) { if (x.id === p.id) return; if (norma(x.username) === r.username) salah.username = 'Username sudah dipakai.'; if (r.email && norma(x.email) === r.email) salah.email = 'Email sudah dipakai ' + x.nama + '.'; });
    if (lama && lama.id === ctx.u.id && (r.aktif !== 'Ya' || PL.PERAN_KEBAL.indexOf(r.peran) < 0)) salah.peran = 'Anda tidak bisa menonaktifkan atau menurunkan akun sendiri.';
    if (!lama && !d.sandi && !r.email) salah.sandi = 'Isi kata sandi awal, atau isi email agar masuk dengan Google.';
    if (Object.keys(salah).length) throw galat('VALIDATION', salah[Object.keys(salah)[0]], salah);
    if (d.sandi) { try { cekKuat(d.sandi); } catch (e) { throw galat('VALIDATION', e.message, { sandi: e.message }); } r.ganti = 'Ya'; }
    r.diubah = kini; r.diubah_oleh = ctx.u.nama;
    if (lama) { var ub = beda('pengguna', lama, r); db().update('pengguna', p.id, r); PL.catat(ctx, 'Ubah', 'Pengguna', p.id, ub || (d.sandi ? 'Kata sandi diatur ulang' : '')); }
    else { r.id = idBaru('pengguna'); r.aktif = r.aktif || 'Ya'; r.ganti = d.sandi ? 'Ya' : 'Tidak'; r.dibuat = kini; r.dibuat_oleh = ctx.u.nama; r.dihapus = ''; db().insert('pengguna', [r]); PL.catat(ctx, 'Tambah', 'Pengguna', r.id, r.nama + ' (' + r.peran + ')'); }
    if (d.sandi) { PL.env.setSandi(r.id, String(d.sandi)); if (lama && lama.id !== ctx.u.id) PL.env.cabutSesi(r.id); }
    if (lama && r.aktif !== 'Ya') PL.env.cabutSesi(r.id);
    return { id: r.id };
  } };
  PL.A['pengaturan.simpan'] = { peran: MANAGER, tulis: 1, fn: function (ctx, p) {
    var d = p.data || {}, lama = PL.setelan(), ub = [];
    PL.PENGATURAN.forEach(function (c) {
      if (d[c.id] === undefined) return; var v = rapi(d[c.id]).slice(0, 1000);
      if (c.angka) { v = PL.angka(v); if (v === '' || isNaN(v) || v < 0 || v > 400) throw galat('VALIDATION', c.ket + ' harus angka 0–400.', (function () { var o = {}; o[c.id] = 'Isi angka 0–400.'; return o; })()); v = String(v); }
      if (v === lama[c.id]) return; ub.push(c.id + ': ' + lama[c.id] + ' → ' + v);
      if (db().get('pengaturan', c.id)) db().update('pengaturan', c.id, c.sadar ? { nilai: v, ket: c.ket } : { nilai: v }); else db().insert('pengaturan', [{ id: c.id, nilai: v, ket: c.ket }]);
    });
    if (ub.length) PL.catat(ctx, 'Ubah', 'Pengaturan', '', ub.join('; ')); return PL.setelan();
  } };
  PL.A['tampilan.get'] = { peran: MANAGER, fn: function () { return PL.tampilan(); } };
  PL.A['tampilan.simpan'] = { peran: MANAGER, tulis: 1, fn: function (ctx, p) {               // p._f diisi server setelah gambar tersimpan di Drive
    var d = PL.tampilanMentah(), lama = PL.tampilan(), k = PL.rapikanKutipan(p.kutipan), j = Math.round(+p.jeda), ub = [], buang = '';
    if (!k.length) throw galat('VALIDATION', 'Isi minimal satu kalimat.', { k0: 'Isi minimal satu kalimat.' });
    if (!(j >= 3 && j <= 60)) throw galat('VALIDATION', 'Jeda geser harus 3 sampai 60 detik.', { jeda: 'Isi 3 sampai 60 detik.' });
    if (p._f || p.gambar === 'bawaan') { buang = d.berkas || ''; d.berkas = p._f ? p._f.file_id : ''; d.mime = p._f ? p._f.mime : ''; d.gambar = p._f ? PL.env.waktu().replace(/\D/g, '') : ''; if (p._f || lama.gambar) ub.push(p._f ? 'gambar latar diganti' : 'gambar latar kembali ke bawaan'); }
    if (JSON.stringify(k) !== JSON.stringify(lama.kutipan)) ub.push(k.length + ' kalimat: ' + k.map(function (q) { return q.teks; }).join(' | '));
    if (j !== lama.jeda) ub.push('jeda ' + lama.jeda + ' → ' + j + ' detik');
    d.v = 1; d.kutipan = k; d.jeda = j; var v = JSON.stringify(d);
    if (ub.length) {
      if (db().get('pengaturan', PL.KUNCI_TAMPILAN)) db().update('pengaturan', PL.KUNCI_TAMPILAN, { nilai: v }); else db().insert('pengaturan', [{ id: PL.KUNCI_TAMPILAN, nilai: v, ket: 'Gambar latar dan kalimat halaman masuk. Diatur dari Pengaturan > Halaman Masuk di aplikasi.' }]);
      if (buang) PL.env.antre('buang_berkas', buang); PL.catat(ctx, 'Ubah', 'Halaman Masuk', '', ub.join('; ').slice(0, 900));
    }
    return PL.tampilan();
  } };
  PL.RAHASIA = { GOOGLE_CLIENT_ID: { pola: /^[\w-]+\.apps\.googleusercontent\.com$/, pesan: 'Client ID harus berakhiran .apps.googleusercontent.com' } };
  PL.A['rahasia.simpan'] = { peran: MANAGER, tulis: 1, rahasia: 1, fn: function (ctx, p) {
    var a = Object.prototype.hasOwnProperty.call(PL.RAHASIA, String(p.kunci)) ? PL.RAHASIA[p.kunci] : null, v = rapi(p.nilai); if (!a) throw galat('VALIDATION', 'Kunci tidak diizinkan.');
    if (p.nilai === '__HAPUS__') PL.env.setProp(p.kunci, ''); else { if (!a.pola.test(v)) throw galat('VALIDATION', a.pesan, { nilai: a.pesan }); PL.env.setProp(p.kunci, v); }
    PL.catat(ctx, p.nilai === '__HAPUS__' ? 'Hapus' : 'Perbarui', 'Keamanan', p.kunci, ''); return { ada: p.nilai !== '__HAPUS__' };
  } };
  PL.A['audit.list'] = { peran: MANAGER, fn: function () { return PL.padat(db().akhir('audit', 400).reverse(), ['waktu', 'oleh', 'aksi', 'modul', 'ref', 'detail']); } };
  PL.A['lampiran.list'] = { peran: SEMUA, cache: 2, fn: function () { return PL.padat(hidup('lampiran'), ['id', 'modul', 'ref', 'batch', 'jenis', 'nama', 'mime', 'ukuran', 'dibuat', 'dibuat_oleh']); } };

  /* Import baris (dari Excel di browser atau Google Sheets lama). Aman diulang: kunci alami, dry-run, tidak menimpa kecuali diminta */
  PL.A['impor.baris'] = { peran: MANAGER, tulis: 1, fn: function (ctx, p) {
    var m = p.modul, uji = !!p.uji; if (PL.MODUL_IMPOR.indexOf(m) < 0) throw galat('VALIDATION', 'Modul tidak dikenal.');
    var ada2 = {}, idPakai = {}, dalam = {}, out = { sumber: 0, tambah: 0, perbarui: 0, lewati: 0, catatan: [] }, baru = [], kini = PL.env.waktu(), hari = PL.env.hariIni(), T = PL.TABEL[m], urut = null, x = konteksSpek(m);
    var kembar = {}, kunciX = function (r) { return PL.kunciAlami(m, r) + (kembar[norma(r.kode)] > 1 && ada(r.spek_id) ? '|' + norma(r.spek_id) : ''); }; (x.spekP || []).forEach(function (q) { kembar[norma(q.nama)] = (kembar[norma(q.nama)] || 0) + 1; });
    db().all(m).forEach(function (r) { idPakai[norma(r.id)] = r; if (!r.dihapus) ada2[kunciX(r)] = r; });
    var kat = PL.setelan().KATEGORI_PRODUK.split(';').map(rapi).filter(Boolean), beri = function () { if (urut === null) { var id = idBaru(m); urut = +id.match(/(\d+)$/)[1]; return id; } do { urut++; } while (idPakai[norma(T.awalan + ('0000' + urut).slice(-Math.max(4, String(urut).length)))]); return T.awalan + ('0000' + urut).slice(-Math.max(4, String(urut).length)); };
    var catat = function (no, s) { if (out.catatan.length < 40) out.catatan.push('Baris ' + no + ': ' + s); };
    (p.baris || []).slice(0, 1000).forEach(function (src, i) {
      var no = (p.mulai || 1) + i, d = {}; out.sumber++;
      Object.keys(src).forEach(function (k) { var q = k.match(/^(ph|sg|wc|cl|ftir)_r$/); if (q) { var g = PL.uraiRentang(src[k]); if (g.min !== undefined) d[q[1] + '_min'] = g.min; if (g.maks !== undefined) d[q[1] + '_maks'] = g.maks; } else d[k] = src[k]; });
      if (Object.keys(d).some(function (k) { return /\(contoh\)/i.test(d[k]); })) { out.lewati++; catat(no, 'baris contoh, dilewati.'); return; }
      var tanya = [];
      PL.kolom(m).forEach(function (c) {
        var v = d[c.k]; if (!ada(v)) return;
        if (petunjuk(c, v, kat)) { tanya.push(c.label || c.h); d[c.k] = ''; return; }
        if (c.k === 'kategori' && m !== 'sampel') { var kk2 = kat.filter(function (y) { return norma(y) === norma(v); })[0]; if (kk2) d.kategori = kk2; return; }
        if (c.t === 'tanggal' && PL.tanggal(v) === null) { if ((typeof v === 'number' && v < 20000) || /^1[89]\d\d-/.test(v)) d[c.k] = ''; else catat(no, c.h + ' "' + String(v).slice(0, 30) + '" tidak terbaca, dikosongkan.'); return; }   // rumus "+365" atas sel kosong → tahun 1900
        if (m === 'alat' && c.k === 'periode') { var pr = PL.uraiPeriodeAlat(v); if (pr) { d.periode = pr.n; if (pr.s === 'Minggu' || !ada(d.periode_satuan)) d.periode_satuan = pr.s; return; } }
        if (c.t === 'angka' && isNaN(PL.angka(v, c.ribuan))) {
          if (c.k === 'qty') { var u = String(v).match(/^([\d.,]+)\s*([A-Za-z]+)/); if (u) { d.qty = u[1]; if (!d.satuan) d.satuan = /^l/i.test(u[2]) ? 'Liter' : 'KG'; return; } }
          catat(no, c.h + ' "' + String(v).slice(0, 30) + '" bukan angka, dikosongkan.');
        }
      });
      if (m === 'rm' && rapi(d.batch_2)) { if (!rapi(d.batch)) d.batch = d.batch_2; else if (norma(d.batch) !== norma(d.batch_2)) d.lain = [rapi(d.lain), 'No Batch/Lot kedua: ' + rapi(d.batch_2)].filter(Boolean).join('. '); }
      var h = PL.bersihkan(m, d, true), r = {}; PL.kolom(m).forEach(function (c) { r[c.k] = h.data[c.k] !== undefined ? h.data[c.k] : ''; if (!ada(r[c.k]) && c.baku) r[c.k] = c.baku; });
      if (m === 'coa') { var simpan = { appearance: r.appearance, ph: r.ph, sg: r.sg, tgl_produksi: r.tgl_produksi, kategori: r.kategori, kode: r.kode }; PL.turunan(m, r, x); Object.keys(simpan).forEach(function (k) { if (ada(simpan[k])) r[k] = simpan[k]; }); var hl = PL.fgCoa(r, x.fg).hilang; if (hl.length && r.batch) catat(no, 'batch ' + hl.join(', ') + ' belum ada di Inspeksi FG.'); } else PL.turunan(m, r, x);
      var kurang = KUNCI_ALAMI[m].filter(function (k) { return !ada(r[k]); });
      if (kurang.length && (tanya.length || !PL.kolom(m).some(function (c) { return c.k !== 'id' && c.k !== 'satuan' && c.t !== 'rumus' && ada(h.data[c.k]); }))) { out.lewati++; catat(no, 'baris contoh, dilewati.'); return; }
      if (tanya.length) catat(no, tanya.join(' dan ') + ' masih berisi petunjuk pilihan, dikosongkan. Lengkapi di aplikasi.');
      if (kurang.length && !(m === 'kirim' && r.nama)) { out.lewati++; catat(no, 'dilewati, kolom ' + kurang.map(function (k) { return PL.kolom(m).filter(function (c) { return c.k === k; })[0].h; }).join(' dan ') + ' kosong.'); return; }
      if (m === 'fg' && PL.spekRancu(x.spekP, r)) catat(no, r.kode + ' dipakai beberapa ID di Master Spesifikasi, status Menunggu. Isi kolom ID Spesifikasi atau pilih produknya di aplikasi.');
      else if ((m === 'fg' || m === 'rm') && !(m === 'fg' ? PL.spekBaris(x.spekP, r) : PL.cariSpek(x.spekM, r.kode))) catat(no, r.kode + ' belum ada di Master Spesifikasi, status Menunggu.');
      var kk = kunciX(r); if (dalam[kk]) { out.lewati++; catat(no, 'dilewati, kembar dengan baris ' + dalam[kk] + '.'); return; } dalam[kk] = no;
      if (p.tutupLama && (m === 'fg' || m === 'rm')) { var t = r.tgl_retest || r.tgl_exp; if (t && t < hari) r.tutup = 'Ya'; }
      var lama = ada2[kk];
      if (lama) {
        if (!p.timpa) { out.lewati++; return; }
        var ubah = {}, n = 0; PL.kolom(m).forEach(function (c) { if (h.data[c.k] !== undefined && ada(h.data[c.k]) && c.k !== 'id' && String(lama[c.k]) !== String(r[c.k])) { ubah[c.k] = r[c.k]; n++; } });
        if (!n) { out.lewati++; return; } ubah.diubah = kini; ubah.diubah_oleh = ctx.u.nama; if ((m === 'fg' || m === 'rm')) ubah.status = r.status; out.perbarui++; if (!uji) db().update(m, lama.id, ubah); return;
      }
      if (T.awalan && (!r.id || idPakai[norma(r.id)] || String(r.id).indexOf(T.awalan) !== 0)) r.id = uji ? '(baru)' : beri();
      else if (!T.awalan && idPakai[norma(r.id)]) { out.lewati++; catat(no, 'dilewati, kode ' + r.id + ' pernah dihapus di aplikasi.'); return; }
      if (!uji) idPakai[norma(r.id)] = r;
      r.dibuat = r.dibuat || kini; r.dibuat_oleh = r.dibuat_oleh || 'Import oleh ' + ctx.u.nama; r.diubah = kini; r.diubah_oleh = ctx.u.nama; r.dihapus = ''; baru.push(r); out.tambah++;
    });
    if (!uji) { if (baru.length) db().insert(m, baru); if (urut !== null) PL.env.setUrut(m, urut); PL.catat(ctx, 'Import', T.tab, '', out.tambah + ' ditambah, ' + out.perbarui + ' diperbarui, ' + out.lewati + ' dilewati'); }
    return out;
  } };

  /* ---------- 10. Pintu tunggal: token → peran → aksi ---------- */
  PL.tangani = function (req, sesi) {
    try {
      var a = Object.prototype.hasOwnProperty.call(PL.A, String(req.action)) ? PL.A[req.action] : null, ctx = {};
      if (!a) return { ok: false, error: { code: 'NOT_FOUND', message: 'Aksi tidak dikenal.' } };
      sesi = sesi || {};
      if (!a.publik) {
        ctx.u = PL.pengguna(req.token, sesi);
        if (!ctx.u) return { ok: false, error: { code: 'AUTH_REQUIRED', message: 'Sesi berakhir. Silakan masuk kembali.' } };
        var tolak = PL.tolakAksi(a, req.action, ctx.u, req.payload || {}); if (tolak) return tolak;
      }
      var res = { ok: true, data: a.fn(ctx, req.payload || {}) }; if (sesi.tokenBaru) res.tokenBaru = sesi.tokenBaru; return res;
    } catch (e) {
      if (e && e.kode) return { ok: false, error: { code: e.kode, message: e.message, fields: e.kolom } };
      if (PL.env.galat) PL.env.galat(req.action, e);
      return { ok: false, error: { code: 'SERVER', message: 'Terjadi kesalahan di server: ' + (e && e.message || e) } };
    }
  };
  PL.pengguna = function (token, sesi) { var t = PL.env.bacaToken(token, sesi); if (!t) return null; var u = db().get('pengguna', t.u); return u && !u.dihapus && u.aktif === 'Ya' ? u : null; };
  return PL;
}
var PL = buatPL();
if (typeof module !== 'undefined') module.exports = PL;
