# PENTALABS

Aplikasi web dokumentasi dan monitoring QA & R&D laboratorium. Frontend statis (HTML, CSS, JavaScript murni) sebagai PWA di GitHub Pages, dengan backend REST API Google Apps Script dan data di Google Sheets.

**Cara pasang:** buka [PANDUAN-INSTALASI.md](PANDUAN-INSTALASI.md).

| Berkas | Isi |
| :--- | :--- |
| `js/config.js` | Satu-satunya yang perlu diisi: alamat Web App Google Apps Script (`/exec`) |
| `js/logika.js` | Skema tabel, aturan Lulus/Gagal, re-test, trialmix. Sama persis dengan `Logika.gs` di backend |
| `js/inti.js` | Sesi, klien API, cache instan, antrean simpan, router |
| `js/ui.js`, `js/halaman.js`, `js/trialmix.js`, `js/laporan.js` | Tampilan dan halaman |
| `js/ekspor.js` | Pembuat PDF dan Excel, pembaca Excel untuk import |
| `js/pratinjau-export.js` | Jendela pratinjau sebelum unduh PDF atau PNG |
| `js/huruf-coa.js` | Huruf CoA. Bentuk dan lebarnya setara Calibri, dimuat hanya saat CoA dibuat |
| `js/demo.js` | Data contoh, hanya dipakai selama `config.js` belum diisi |
| `sw.js`, `manifest.json` | PWA. API tidak pernah disimpan di cache |

Tidak ada kata sandi, token, atau ID spreadsheet di repository ini. Semua rahasia berada di Script Properties backend.

Lisensi pihak ketiga: font Poppins (SIL OFL 1.1, lihat `fonts/LICENSE-Poppins.txt`), huruf CoA turunan Carlito (SIL OFL 1.1, lihat `fonts/LICENSE-Carlito.txt`), ikon Material Symbols (Apache 2.0). Logo PENTACHEM milik perusahaan pemilik aplikasi.
