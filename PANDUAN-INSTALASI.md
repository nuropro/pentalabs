# Panduan Instalasi PENTALABS

Waktu pengerjaan sekitar 45 menit. Kerjakan di laptop atau komputer.

Yang diperlukan:

- Akun Google yang akan menjadi pemilik aplikasi. Spreadsheet dan folder Drive dibuat di akun ini.
- Akun GitHub (gratis).
- 7 berkas backend: `appsscript.json`, `Kode.gs`, `Inti.gs`, `Logika.gs`, `Layanan.gs`, `Migrasi.gs`, `Setup.gs`.
- `pentalabs.zip` (frontend).

Sudah memasang versi sebelumnya? Langsung ke bagian [Cara memperbarui](#cara-memperbarui). Data dan kata sandi tidak berubah.

---

## A. Backend (Google Apps Script)

1. Buka <https://script.google.com> dengan akun pemilik, klik **Proyek baru**, beri nama **PENTALABS Backend**.
2. Klik ikon roda gigi **Setelan proyek**, centang **Tampilkan file manifes "appsscript.json" di editor**, lalu kembali ke **Editor**.
3. Tempel isi berkas:
   - `appsscript.json` dan `Kode.gs` sudah ada. Ganti seluruh isinya. Bila berkas bawaan bernama `Code.gs`, ganti namanya menjadi `Kode`.
   - Untuk berkas lain: klik **+** → **Skrip**, ketik namanya tanpa `.gs` (`Inti`, `Logika`, `Layanan`, `Migrasi`, `Setup`), hapus isi bawaannya, tempel, lalu simpan (Ctrl+S).
4. Buka `Setup.gs`, pilih fungsi **setupAppEnvironment**, klik **Jalankan**, lalu izinkan akses. Pada peringatan "Google belum memverifikasi aplikasi ini", pilih **Lanjutan** → **Buka PENTALABS Backend**. Peringatan ini wajar karena aplikasi dibuat oleh Anda sendiri.
5. Tunggu log menulis **Setup selesai**. Catat **kata sandi admin** yang tampil di log. Kata sandi ini hanya tampil sekali.
6. Klik **Deploy** → **Deployment baru** → jenis **Aplikasi web**:
   - Jalankan sebagai: **Saya**
   - Yang memiliki akses: **Siapa saja**
7. Salin URL yang berakhiran `/exec`. Buka URL itu di tab baru. Bila muncul `{"ok":true,...}`, backend sudah berjalan.

"Siapa saja" diperlukan agar halaman GitHub bisa menghubungi server. Data tetap terlindungi karena setiap permintaan harus membawa token login yang sah.

## B. Frontend (GitHub Pages)

1. Ekstrak `pentalabs.zip`. Folder hasilnya langsung berisi `index.html`, `css`, `js`, dan seterusnya.
2. Buka `js/config.js` dengan Notepad, ganti alamatnya dengan URL `/exec` Anda, lalu simpan:

   ```js
   window.APP_CONFIG = { GAS_URL: 'https://script.google.com/macros/s/ID_ANDA/exec' };
   ```

3. Pasang Git dari <https://git-scm.com>, lalu atur identitas sekali saja:

   ```bash
   git config --global user.name "Nama Anda"
   git config --global user.email "email@akun-github.com"
   ```

4. Buat repository di <https://github.com/new> dengan nama `pentalabs`, pilih **Public**, dan jangan centang README.
5. Buka folder hasil ekstrak di File Explorer, ketik `powershell` di kolom alamat, tekan Enter. Ketik `dir` dan pastikan `index.html` terlihat. **Folder inilah tempat `git init` dijalankan.** Jalankan satu per satu:

   ```bash
   git init
   git add .
   git commit -m "PENTALABS v2.0.2"
   git branch -M main
   git remote add origin https://github.com/USERNAME/pentalabs.git
   git push -u origin main
   ```

   Bila diminta password, GitHub memerlukan Personal Access Token: <https://github.com/settings/tokens> → **Generate new token (classic)** → centang **repo**. Layar tidak menampilkan apa pun saat token ditempel. Itu normal.
6. Di repository: **Settings** → **Pages** → Source **Deploy from a branch** → Branch **main**, folder **/ (root)** → **Save**. Tunggu 1–2 menit. Alamat situs: `https://USERNAME.github.io/pentalabs/`.

## C. Login Google (opsional)

Tanpa langkah ini, pengguna masuk dengan username dan kata sandi.

1. Di <https://console.cloud.google.com> buat proyek, lalu isi **Google Auth Platform → Branding** (External) dan klik **Publish app** di menu Audience.
2. **Clients → Create client → Web application**. Pada **Authorized JavaScript origins** isi `https://USERNAME.github.io` (tanpa `/pentalabs`).
3. Salin Client ID. Di aplikasi: menu akun → **Pengaturan** → **Login Google** → tempel → simpan.
4. Email setiap pengguna harus didaftarkan di **Pengaturan → Pengguna**. Email yang tidak terdaftar ditolak.

## D. Setelan awal

1. Masuk dengan username `admin` dan kata sandi dari log, lalu buat kata sandi baru saat diminta.
2. **Pengaturan → Umum**: alamat, nama dan jabatan penanda tangan CoA, dan berapa hari sebelumnya pengingat muncul. Nama perusahaan (PENTACHEM), kategori produk, awalan surat jalan (`PCI-SMF`), dan awalan nomor PO (`PCI-PO`) sudah terisi. Logo PENTACHEM tampil di laporan, lembar hasil uji, dan form trialmix selama nama perusahaan memuat kata itu. CoA dicetak tanpa logo.
3. **Pengaturan → Halaman Masuk** (boleh dilewati): ganti gambar latar halaman masuk, ubah kalimat Standar Mutu PENTALABS, dan pilih setiap berapa detik kalimatnya bergeser.
4. **Master Spesifikasi**: PENTA-212, PENTA-1801A, VIBO, dan GEDI sudah terisi dari berkas `7_Master_Spesifikasi.xlsx`. Tambahkan yang lain. Setiap perubahan tercatat di Riwayat Perubahan. Di formulir yang sama Anda mengisi suhu uji pH dan SG, format CoA, serta berkas MSDS dan PDS.
5. **Pengaturan → Peran & Hak Akses**: bila ada jabatan selain Staf Laboratorium (mis. Supervisor QC, Admin Gudang), klik **Tambah Peran**, beri nama, lalu centang menu yang boleh **Lihat** dan **Ubah**. Peran bisa juga ditambah langsung dari formulir **Tambah Pengguna** lewat tombol **Tambah Peran**.
6. **Pengaturan → Pengguna**: tambahkan staf dan pilih perannya.

**Tentang peran:** Manager Lab dan Superadmin selalu punya akses penuh, termasuk Pengaturan, Pengguna, dan Import Data. Untuk menambah Superadmin, pilih peran **Superadmin** di formulir Pengguna. Staf Laboratorium memakai hak bawaan (semua menu bisa dilihat dan diubah) sampai Anda menyalakan **Diatur khusus**. Menu yang tidak dicentang disembunyikan, dan server juga menolak bila dibuka lewat alamat langsung. Perubahan berlaku saat pengguna membuka menu berikutnya.

**Tentang gambar halaman masuk:** gambar dikecilkan otomatis, lalu disimpan di Google Drive, folder PENTALABS → **Tampilan**. Gambar dan kalimatnya bisa dilihat siapa pun yang membuka halaman masuk, jadi jangan memakai foto yang memuat data rahasia.

## E. Import data dari Excel atau Google Sheets lama

1. Menu akun → **Import data lama**. Pilih berkas `.xlsx`/`.csv` (boleh 10 berkas sekaligus) atau tempel tautan Google Sheets.
2. Aplikasi menebak modul dari judul kolom. Periksa kolom "Kolom diabaikan".
3. Klik **Pindai**. Belum ada yang disimpan. Baca catatan yang muncul.
4. Klik **Jalankan Import**. Aman diulang: data yang sudah ada dilewati.

Urutan terbaik: Master Spesifikasi dulu, lalu FG dan RM, lalu CoA. Bila dipilih bersamaan, aplikasi mengurutkannya sendiri.

Berkas 1 sampai 7 bisa dipakai apa adanya, termasuk judul dua baris. Baris petunjuk seperti "YA/TIDAK" dan "(CONTOH)" dilewati otomatis.

**Form trialmix:** buka menu **Trialmix Semen** → **Isi dari Excel**, pilih satu form, periksa isinya, lalu **Simpan**.

**Pindah dari logbook lama (cutover):** import semua data, cocokkan beberapa baris, lalu tepat sebelum mulai memakai PENTALABS jalankan import sekali lagi untuk mengambil data terakhir.

## F. Menu samping di komputer

Klik **Sembunyikan menu** di bawah menu samping. Menu menyempit menjadi deretan ikon sehingga halaman lebih lebar, lalu terbuka penuh saat kursor diarahkan ke situ. Klik **Tampilkan menu** untuk menampilkannya tetap seperti semula. Pilihan ini tersimpan di masing-masing perangkat. Di HP, menu tetap dibuka lewat tombol ☰.

## G. Pasang di HP

- Android (Chrome): menu ⋮ → **Instal aplikasi**.
- iPhone (Safari): tombol Bagikan → **Tambahkan ke Layar Utama**.

---

## Cara memperbarui

Contoh dari versi 1.9.0 ke 2.0.2. Bila Anda sudah memakai 2.0.0 atau 2.0.1, langkahnya lebih singkat, lihat **Dari 2.0.0 atau 2.0.1 ke 2.0.2** di bawah. **Data yang sudah tersimpan tidak dihapus dan tidak ditimpa.** Pembaruan hanya menambah kolom baru di sebelah kanan kolom yang sudah ada.

1. Buat cadangan dulu: buka spreadsheet **PENTALABS Database** di Google Drive → **File** → **Buat salinan**. Salinan ini hanya untuk berjaga-jaga.
2. Di Apps Script, ganti isi **Inti.gs**, **Logika.gs**, dan **Layanan.gs** dengan yang baru, lalu simpan. Mengganti ketujuh berkas juga aman. Jangan membuat proyek Apps Script baru, karena proyek lama menyimpan alamat database Anda.
3. **setupAppEnvironment** tidak wajib dijalankan. Kolom baru ditambahkan otomatis saat data di tab itu pertama kali disimpan. Bila ingin semuanya langsung terlihat, jalankan fungsi **perbaruiSkema** di `Migrasi.gs` sekali.
4. **Deploy → Kelola deployment → ikon pensil → Versi: Versi baru → Deploy**. URL tetap sama.
5. Ekstrak `pentalabs-v2.0.2-pembaruan.zip`, lalu salin semua isinya ke folder frontend lama dan pilih **Ganti berkas**. ZIP pembaruan sengaja tidak memuat `js/config.js`, jadi alamat server Anda tidak tertimpa. Folder lama menyimpan `.git`, jadi cukup jalankan perintah di bawah. Vercel dan GitHub Pages memperbarui situs sendiri setelah `git push`.

   ```bash
   git add .
   git commit -m "PENTALABS v2.0.2"
   git push
   ```

6. Buka aplikasi, tekan **Ctrl+Shift+R** sekali. Di HP, tutup aplikasinya lalu buka lagi.

Kolom yang ditambahkan sejak versi 2.0.0:

| Tab | Kolom baru |
| :--- | :--- |
| Spesifikasi Produk | Suhu Uji pH, Suhu Uji SG, Format CoA, Tanggal Revisi MSDS, Tanggal Revisi PDS |
| Spesifikasi Material | Suhu Uji pH, Suhu Uji SG, Tanggal Revisi MSDS, Tanggal Revisi PDS |
| FG | ID Spesifikasi |
| COA | Tanggal Konfirmasi |

Jabatan penanda tangan CoA sekarang **Chemist**, mengikuti format CoA rujukan. Bila ingin kembali ke **Manager Lab**, ubah di **Pengaturan → Umum** lalu simpan. Jabatan yang pernah Anda isi sendiri tidak berubah.

Bila mengubah CSS atau JS sendiri, naikkan angka versi di `sw.js` dan `index.html`.

**Riwayat pembaruan sebelumnya:**

- **Dari 2.0.0 atau 2.0.1 ke 2.0.2:** cukup frontend, yaitu langkah 5 dan 6. Isi 2.0.1: CoA tanpa logo dan garis, huruf CoA Calibri. Isi 2.0.2: grafik tren memakai 2 desimal untuk pH dan 3 desimal untuk SG, dan persentase konfirmasi menghitung yang melewati H-2. Database tidak tersentuh. **Logika.gs** boleh ikut diganti supaya nomor versinya sama, tetapi tidak wajib.
- **Dari 1.8.0 atau lebih lama langsung ke 2.0.2:** ganti ketujuh berkas, lalu ikuti langkah di atas.
- **Dari 1.8.0 ke 1.9.0:** ganti **Logika.gs** dan **Layanan.gs**. Isi **Pengaturan → Halaman Masuk** disimpan di baris **TAMPILAN_LOGIN** pada tab Pengaturan.
- **Dari 1.7.0 ke 1.8.0:** ganti **Logika.gs** dan **Migrasi.gs**. Peran **Superadmin** langsung tersedia.
- **Dari 1.6.0 ke 1.7.0:** ganti **Logika.gs**. Kolom **Satuan Periode** di tab Alat dan Kalibrasi ditambahkan otomatis saat data alat pertama kali disimpan, atau dengan menjalankan **setupAppEnvironment** sekali lagi. Alat lama yang kolomnya kosong dianggap **Bulan**, jadi jadwalnya tidak berubah.
- **Dari 1.5.0 ke 1.6.0:** ganti **Kode.gs** dan **Logika.gs**. Peran baru dan hak aksesnya disimpan di baris **HAK_AKSES** pada tab Pengaturan, dibuat otomatis saat Anda menyimpan peran pertama kali.
- **Dari 1.4.0:** ganti ketujuh berkas, lalu jalankan **setupAppEnvironment** sekali agar kolom **Parameter Tambahan** dan **Hasil Parameter Tambahan** dari versi 1.5.0 ditambahkan. Data, kata sandi, dan pengaturan Anda tidak ditimpa.

## Aturan hitung yang dipakai

| Hal | Aturan |
| :--- | :--- |
| ASTM C109, 9 benda uji | 2, 2, 2, 3 benda untuk umur 1, 3, 7, 28 hari |
| ASTM C109, 6 benda uji | 2, 2, 2 benda untuk umur 3, 7, 28 hari |
| EN 197 | 2 benda uji untuk umur 2, 7, 28 hari |
| Kuat tekan | KN × 1000 / 2500 (ASTM) atau / 1600 (EN 197) |
| Perbandingan blanko | rata-rata sampel / rata-rata Sample-1 × 100 |
| TS/MC | Kadar air (%), bukan total solid |
| Korelasi FTIR | Nilai 0 sampai 1. Angka di atas 1 dianggap persen dan dibagi 100 |
| Re-test FG / RM | Tanggal produksi / tanggal terima + 365 hari (bisa diubah manual di formulir) |
| Expiry Date RM | Diisi manual dari label/CoA supplier |
| Life Time Storage | Sisa hari menuju Expiry Date |
| 2nd Adjustment (%) | Jumlah batch FG dengan 2nd Adjustment ÷ total batch FG pada periode kartu Inspeksi FG × 100 |
| 2nd Adjustment tanpa produk tertentu | Rumus sama, tetapi batch produk yang dicentang lewat tombol saring di kartu tidak dihitung di pembilang maupun penyebut. Pilihan produk disimpan di perangkat masing-masing |
| Awalan nomor PO | Cukup ketik `26/XII/001`, aplikasi menyimpan `PCI-PO 26/XII/001`. Beberapa PO dipisah titik koma. Nomor PO lama yang tidak diubah tetap seperti aslinya |
| CoA beberapa batch | pH dan SG = rata-rata batch internal terpilih, Quantity = jumlah, Tanggal Produksi = batch paling awal |
| Konfirmasi melewati H-2 (%) | Jumlah pengiriman yang Tanggal Konfirmasi-nya kurang dari 2 hari sebelum Tanggal Kirim (H-1, hari H, H+1, dan seterusnya) ÷ semua pengiriman yang punya Tanggal Kirim × 100. Pengiriman tanpa Tanggal Konfirmasi ikut dihitung di jumlah semua pengiriman, tetapi tidak dihitung melewati H-2. Angkanya mengikuti saringan di halaman Pengiriman CoA |
| Nama produk yang sama | Boleh, asal ID berbeda. Batch lama tetap memakai spesifikasi ID yang lebih dulu ada. Saat mengisi Inspeksi FG, pilih produknya dari daftar supaya ID-nya ikut tersimpan. Nama material tetap tidak boleh sama |
| Suhu uji pH dan SG | Diisi manual di Master Spesifikasi. Bila kosong dianggap 25–27 °C |
| Format CoA | Otomatis mengikuti nama produk (PENTA-309, PENTA-212, PentaCLEAN, PentaCOAL, PentaCON, PentaDRY, PentaFLADD, lainnya format Umum). Bisa diganti atau diatur sendiri per produk di Master Spesifikasi |
| Masa berlaku MSDS | Tanggal revisi terakhir + 5 tahun. Pengingat muncul 90 hari sebelumnya, bisa diubah di Pengaturan → Umum |
| Pengingat yang ditutup | Tampil di hari ditutup dan hari berikutnya, lalu hilang. Batch yang sudah habis tidak muncul lagi saat re-test tiba |
| Kalibrasi YEARLY | Tanggal kalibrasi + 365 hari |
| Kalibrasi mingguan | Tanggal kalibrasi + 7 hari × jumlah minggu. Status **Mendekati** dan pengingat muncul sekitar seperempat periode sebelumnya (1 minggu = 2 hari sebelum), atau sesuai Pengaturan bila lebih pendek. Saat import, isian seperti `WEEKLY` atau `1 MINGGU` dibaca sebagai mingguan |

## Fungsi bantuan di Apps Script

| Fungsi | Kegunaan |
| :--- | :--- |
| `resetSandiAdmin` | Membuat kata sandi admin baru bila lupa (muncul di log) |
| `rotasiSecretSesi` | Mengeluarkan semua pengguna dari semua perangkat |
| `bersihkanCache` | Memaksa aplikasi membaca ulang Google Sheets |
| `perbaruiSkema` | Menambah kolom yang kurang dan menyesuaikan judul kolom, tanpa menghapus apa pun |

## Keamanan

- Rahasia sesi, hash kata sandi, dan ID spreadsheet dibuat otomatis dan disimpan di **Script Properties**. Tidak ada yang perlu diketik di kode.
- Jangan menambah editor di proyek Apps Script. Siapa pun yang bisa mengedit proyek dapat melihat Script Properties.
- Spreadsheet database cukup dibuka oleh pemilik. Staf bekerja lewat aplikasi.
- Data yang dihapus di aplikasi tetap ada di Google Sheets dengan isi di kolom **Dihapus**. Kosongkan sel itu untuk memulihkan.

## Masalah yang sering muncul

| Yang terlihat | Penyebab dan solusi |
| :--- | :--- |
| Halaman login menulis "Mode demo" | `js/config.js` belum diisi URL `/exec`. Isi, lalu push ulang |
| "Balasan server tidak dikenali" | URL bukan `/exec`, atau akses deployment bukan **Siapa saja** |
| 404 di GitHub Pages | `index.html` tidak berada di root repository. Jalankan `git init` di folder yang berisi `index.html` |
| Kode backend diubah tetapi aplikasi tidak berubah | Buat **Versi baru** di Kelola deployment |
| Tampilan masih versi lama | Ctrl+Shift+R, atau tutup lalu buka lagi aplikasinya |
| Status inspeksi "Menunggu" | Appearance, pH, atau SG belum diisi, atau kode belum ada di Master Spesifikasi |
| Gambar halaman masuk masih yang lama | Muat ulang halaman masuk sekali. Bila masih sama, pastikan **Layanan.gs** dan **Logika.gs** sudah versi 1.9.0 dan **Versi baru** sudah di-deploy |
| "Nama ini dipakai ID … dan …" saat mengisi Inspeksi FG | Nama produk itu dipakai beberapa ID. Ketik namanya, lalu pilih ID yang benar dari daftar |
| Pratinjau tidak terbuka setelah pembaruan | Pastikan berkas `js/pratinjau-export.js` dan `js/huruf-coa.js` ikut di-push, lalu tekan Ctrl+Shift+R |
| "Email belum terdaftar" saat login Google | Daftarkan email itu di Pengaturan → Pengguna |
| "Peran … tidak diberi akses …" | Peran pengguna itu belum dicentang untuk menu tersebut. Manager Lab mengaturnya di Pengaturan → Peran & Hak Akses |
| "Terlalu banyak percobaan" | Tunggu 15 menit, atau jalankan `resetSandiAdmin` untuk akun admin |

## Batas yang perlu diketahui

- Akun Google gratis memiliki kuota pemicu otomatis sekitar 90 menit per hari. PENTALABS memakai pemicu tiap 5 menit, masing-masing beberapa detik.
- Daftar memuat 3.000 data terbaru per modul. Tombol **Muat semua** mengambil sisanya.
- Berkas bukti, MSDS, dan PDS maksimal 8 MB per berkas. MSDS dan PDS lama tetap tersimpan di Google Drive, aplikasi menampilkan revisi terakhir.
- PDF memakai huruf Latin. Emoji atau huruf Arab tercetak sebagai tanda tanya, dan pratinjau memberi tahu bila itu terjadi.
