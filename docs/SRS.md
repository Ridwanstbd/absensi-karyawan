# SRS — Aplikasi Absensi Karyawan Outsourcing (Absensi OS)

| Atribut | Keterangan |
|---|---|
| Versi dokumen | 1.1 |
| Tanggal | 7 Desember 2026 |
| Acuan | `prd.md` v1.1 |
| Format | Mengadaptasi struktur IEEE 830 / ISO/IEC/IEEE 29148 |

### Riwayat Revisi

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 7 Des 2026 | Draft awal |
| 1.1 | 7 Des 2026 | Disesuaikan dengan referensi R1–R4: halaman Data Karyawan, filter rentang tanggal, rekap per karyawan, zona waktu site, ekspor CSV, daftar browser, sanitasi output. Fitur wajib tetap. |

---

## 1. Pendahuluan

### 1.1 Tujuan

Dokumen ini menjelaskan kebutuhan perangkat lunak Absensi OS secara menyeluruh: lingkungan operasi, antarmuka, kebutuhan non-fungsional, model data, dan arsitektur. Rincian tiap fungsi dijelaskan di `frs.md`.

### 1.2 Ruang Lingkup

Absensi OS adalah aplikasi web statis (client-side) untuk mencatat absen masuk dan pulang karyawan outsourcing per site, dengan validasi, riwayat, dan rekap. Seluruh logika berjalan di browser dan data disimpan di `localStorage`.

Pola fitur diambil dari sistem absensi open source di referensi (R1–R3), yang semuanya berbasis server (PHP/Laravel + MySQL). Absensi OS menerapkan pola yang sama tanpa server.

### 1.3 Definisi dan Singkatan

| Istilah | Arti |
|---|---|
| OS | Outsourcing |
| Site | Lokasi penempatan karyawan (lokasi klien). Padanan "cabang/gedung" pada R1. |
| Absen masuk | Pencatatan jam kedatangan karyawan pada suatu tanggal |
| Absen pulang | Pencatatan jam kepulangan karyawan pada suatu tanggal |
| Record absensi | Satu catatan untuk satu karyawan pada satu tanggal |
| Riwayat | Daftar record absensi apa adanya |
| Rekap | Ringkasan jumlah kehadiran per karyawan dalam rentang tanggal |
| `localStorage` | Penyimpanan key-value bawaan browser yang bertahan setelah halaman ditutup |
| CSV | Comma/Character Separated Values, format tabel teks yang dapat dibuka di Excel |
| FR / NFR | Functional / Non-Functional Requirement |

### 1.4 Referensi

| Kode | Referensi |
|---|---|
| R1 | bagussatoto. *Absensi-Bot*. https://github.com/bagussatoto/Absensi-Bot |
| R2 | gagaltotal. *Absensi-Karyawan Version 1.0*. https://github.com/gagaltotal/Absensi-Karyawan |
| R3 | ikhsan3adi. *absensi-karyawan-gps-barcode*. https://github.com/ikhsan3adi/absensi-karyawan-gps-barcode |
| R4 | GitHub Topics: absensi-karyawan. https://github.com/topics/absensi-karyawan |
| S1 | IEEE Std 830-1998, *Recommended Practice for Software Requirements Specifications* (digantikan ISO/IEC/IEEE 29148) |
| S2 | W3C, *Web Content Accessibility Guidelines (WCAG) 2.1* |
| D1 | `prd.md` v1.1, `frs.md` v1.1 |

R1–R4 diakses 7 Desember 2026. S1 dan S2 adalah standar umum yang dirujuk dari pengetahuan penyusun dan tidak ditinjau ulang dalam penyusunan dokumen ini.

## 2. Deskripsi Umum

### 2.1 Perspektif Produk

Aplikasi berdiri sendiri, tidak terhubung ke sistem lain, dan tidak memerlukan server. Halaman bisa dibuka langsung (`file://`) atau di-hosting di layanan statis (GitHub Pages, Netlify, dsb.).

Perbandingan dengan referensi:

| Aspek | R1 | R2 | R3 | Absensi OS |
|---|---|---|---|---|
| Backend | PHP tanpa framework | CodeIgniter 3 | Laravel 11/12 | Tidak ada |
| Penyimpanan | MySQL | MySQL | MySQL/MariaDB/SQLite | `localStorage` |
| Instalasi | XAMPP + impor SQL | Web server + MySQL | Composer, npm, migrate / Docker | Tidak ada |
| Metode absen | RFID | Form web | QR Code + GPS | Pilih dari daftar |
| Lokasi | Multi cabang/gedung | — | Multi-shift | Multi site |

### 2.2 Fungsi Utama

1. Menampilkan data karyawan (ID, nama, site).
2. Absen masuk dan absen pulang dengan waktu otomatis.
3. Validasi absensi.
4. Riwayat dan rekap dengan filter rentang tanggal dan site.
5. Tampilan responsif.
6. Jam berjalan, status hari ini, dan ekspor CSV (tambahan).

### 2.3 Kelas Pengguna

| Kelas | Padanan di R2 | Halaman yang dipakai | Frekuensi |
|---|---|---|---|
| Karyawan OS | Karyawan | Absen | 2× per hari kerja |
| Koordinator/Admin | Admin, HRD | Data Karyawan, Rekap | Harian/mingguan |

Tidak ada autentikasi. Kedua kelas pengguna dapat membuka seluruh halaman.

### 2.4 Lingkungan Operasi

| Komponen | Spesifikasi |
|---|---|
| Browser desktop | Chrome, Edge, Firefox, Safari, Opera: dua versi terakhir |
| Browser mobile | Chrome Android, Safari iOS, Samsung Internet: dua versi terakhir |
| Perangkat | Komputer (≥ 1024 px) dan ponsel (≥ 360 px) |
| Koneksi internet | Tidak wajib setelah file dimuat |
| Instalasi | Tidak ada |

Daftar browser mengikuti tabel dukungan browser pada R1, tanpa IE10/IE11.

### 2.5 Batasan Desain dan Implementasi

- Hanya HTML5, CSS3, dan JavaScript (ES6) murni, tanpa framework dan tanpa build tool. Alasan: mudah dipelajari pemula, sejalan dengan pendekatan R1.
- Tidak ada backend atau database. Penyimpanan hanya `localStorage`.
- Data karyawan ditanam di `js/data.js` (berperan seperti seeder pada R3).
- Antarmuka berbahasa Indonesia.

### 2.6 Asumsi dan Ketergantungan

- Jam perangkat sudah benar dan memakai zona waktu lokal site.
- `localStorage` aktif di browser.
- Satu perangkat dipakai sebagai titik absensi. Data tidak dibagi antarperangkat.

## 3. Kebutuhan Antarmuka Eksternal

### 3.1 Antarmuka Pengguna

Pembagian halaman mengikuti pembagian menu pada R2 (data pegawai, absensi, rekap).

| Halaman | File | Komponen utama |
|---|---|---|
| Absen | `index.html` | Header + navigasi, jam berjalan dengan label zona waktu, dropdown karyawan (dikelompokkan per site), panel info karyawan (ID, nama, site), kartu status hari ini, tombol **Absen Masuk** (hijau) dan **Absen Pulang** (biru), area pesan |
| Data Karyawan | `karyawan.html` | Header + navigasi, dropdown filter site, jumlah karyawan, tabel ID / Nama Lengkap / Site / Zona Waktu |
| Rekap | `rekap.html` | Header + navigasi, input tanggal **Dari** dan **Sampai**, tombol **Hari Ini**, dropdown site, tombol **Reset Filter** dan **Ekspor CSV**, kartu ringkasan, tabel rekap per karyawan, tabel riwayat |

Ketentuan umum UI:

- Navigasi antarhalaman selalu terlihat di bagian atas, halaman aktif ditandai.
- Tombol aksi minimal setinggi 44 px agar mudah ditekan dengan jari.
- Pesan berhasil berwarna hijau, pesan gagal berwarna merah, disertai teks yang jelas (bukan hanya warna).
- Di layar sempit (< 768 px), elemen form tersusun vertikal, tombol selebar layar, dan tabel dapat digulir horizontal.
- Format tanggal tampilan: `DD/MM/YYYY` atau `Senin, 07 Desember 2026`. Format jam: `HH:mm:ss` (24 jam).

### 3.2 Antarmuka Perangkat Keras

Tidak ada. Berbeda dengan R1 (mesin RFID) dan R3 (kamera untuk QR, GPS), versi ini hanya memakai layar, keyboard/mouse, atau layar sentuh.

### 3.3 Antarmuka Perangkat Lunak

| Antarmuka | Kegunaan |
|---|---|
| Web Storage API (`localStorage`) | Menyimpan dan membaca record absensi |
| `Date` (JavaScript) | Mengambil tanggal dan jam lokal |
| `Blob` + `URL.createObjectURL` | Membuat file CSV untuk diunduh |

### 3.4 Antarmuka Komunikasi

Tidak ada. Aplikasi tidak melakukan request jaringan.

## 4. Kebutuhan Fungsional (Ringkasan)

Rincian input, proses, output, dan kriteria penerimaan ada di `frs.md`.

| ID | Kebutuhan | Fitur PRD | Sumber |
|---|---|---|---|
| FR-01 | Menampilkan data karyawan (ID, nama, site) | F1 | Spesifikasi, R2, R3 |
| FR-02 | Memilih karyawan dari daftar | F2 | Spesifikasi |
| FR-03 | Absen masuk dengan tanggal dan jam otomatis | F2 | Spesifikasi, R2 |
| FR-04 | Absen pulang dengan jam otomatis | F2 | Spesifikasi, R2 |
| FR-05 | Validasi absensi | F3 | Spesifikasi |
| FR-06 | Menampilkan riwayat absensi | F4 | Spesifikasi |
| FR-07 | Filter rentang tanggal | F4 | Spesifikasi, R1 |
| FR-08 | Filter site | F4 | Spesifikasi, R1 |
| FR-09 | Rekap per karyawan dan ringkasan | F4 | R2, R3 |
| FR-10 | Jam berjalan, zona waktu, dan status hari ini | F6 | R1 |
| FR-11 | Ekspor CSV | F7 | R3 |
| FR-12 | Tampilan responsif | F5 | Spesifikasi, R1 |

## 5. Kebutuhan Non-Fungsional

| ID | Kategori | Kebutuhan | Sumber |
|---|---|---|---|
| NFR-01 | Kinerja | Halaman tampil < 2 detik di koneksi 3G. Aksi absen dan filter memberi hasil < 300 ms untuk ≤ 10.000 record. | Usulan penyusun |
| NFR-02 | Usability | Satu kali absen selesai dalam ≤ 3 interaksi (pilih nama, tekan tombol, lihat pesan). | Usulan penyusun |
| NFR-03 | Responsif | Seluruh fungsi dapat dipakai pada lebar 360 px hingga 1920 px tanpa scroll horizontal di halaman (kecuali di dalam tabel). | Spesifikasi, R1 |
| NFR-04 | Keterbacaan | Ukuran teks minimal 16 px di ponsel. Kontras warna memenuhi WCAG AA. | S2 |
| NFR-05 | Keandalan | Data absensi tetap ada setelah halaman dimuat ulang atau browser ditutup. Data `localStorage` yang rusak tidak membuat aplikasi berhenti (dianggap kosong dan diberi peringatan di konsol). | Usulan penyusun |
| NFR-06 | Kompatibilitas | Berjalan di browser pada bagian 2.4 tanpa error di konsol. | R1 |
| NFR-07 | Maintainability | Tanpa framework. Kode dipisah per tanggung jawab (data, penyimpanan, utilitas, logika per halaman). | R1 |
| NFR-08 | Keamanan | Semua teks yang ditampilkan ke DOM memakai `textContent` (bukan `innerHTML` dengan data). Nilai CSV di-escape. | R1 (sanitasi output / anti-XSS) |
| NFR-09 | Aksesibilitas | Setiap input punya `<label>`. Tombol dapat dioperasikan dengan keyboard. Area pesan memakai `aria-live="polite"`. | S2 |

## 6. Kebutuhan Data

### 6.1 Data Site dan Karyawan (`js/data.js`)

Konsep site diambil dari "multi cabang/gedung" dan label zona waktu dari "pembagian zona waktu Indonesia" pada R1. Data karyawan fiktif ditanam seperti seeder data dummy pada R3.

```js
const SITES = [
  { id: "SITE-A", nama: "Site A - Gedung Mitra Plaza", kota: "Jakarta", zonaWaktu: "WIB" },
  { id: "SITE-B", nama: "Site B - Pabrik Sinar Jaya",  kota: "Bekasi",  zonaWaktu: "WIB" }
];

const KARYAWAN = [
  { id: "OS-001", nama: "Andi Pratama",   siteId: "SITE-A" },
  { id: "OS-002", nama: "Budi Santoso",   siteId: "SITE-A" },
  { id: "OS-003", nama: "Citra Lestari",  siteId: "SITE-A" },
  { id: "OS-004", nama: "Dewi Anggraini", siteId: "SITE-B" },
  { id: "OS-005", nama: "Eko Saputra",    siteId: "SITE-B" },
  { id: "OS-006", nama: "Fajar Nugroho",  siteId: "SITE-B" }
];
```

Seluruh nama dan site di atas bersifat fiktif. Jumlahnya (6 karyawan, 2 site) memenuhi syarat minimal 5 karyawan pada 2 site.

### 6.2 Record Absensi (`localStorage`)

- **Key:** `absensi_os_records`
- **Value:** JSON array berisi objek berikut:

| Field | Tipe | Contoh | Keterangan |
|---|---|---|---|
| `id` | string | `"OS-001_2026-12-07"` | Gabungan ID karyawan dan tanggal. Unik. |
| `idKaryawan` | string | `"OS-001"` | Mengacu ke `KARYAWAN.id` |
| `tanggal` | string | `"2026-12-07"` | Format `YYYY-MM-DD` dari jam lokal |
| `jamMasuk` | string | `"07:58:12"` | Format `HH:mm:ss` |
| `jamPulang` | string \| null | `"17:03:45"` | `null` jika belum absen pulang |

Aturan integritas:

- Maksimal satu record per (`idKaryawan`, `tanggal`). Field `id` menjamin keunikan ini, setara dengan unique key pada tabel absensi di database referensi.
- `jamPulang` hanya boleh terisi jika `jamMasuk` sudah terisi.
- Nama dan site tidak disimpan di record. Keduanya diambil dari `KARYAWAN` dan `SITES` saat ditampilkan (setara relasi tabel karyawan–absensi pada R1–R3).

### 6.3 Data Turunan (tidak disimpan)

| Data | Rumus | Dipakai di |
|---|---|---|
| Jumlah hadir | Jumlah record dengan `jamMasuk` terisi dalam filter | Rekap |
| Lengkap | Jumlah record dengan `jamMasuk` dan `jamPulang` terisi | Rekap |
| Belum pulang | Jumlah record dengan `jamMasuk` terisi dan `jamPulang` kosong | Rekap |

## 7. Arsitektur dan Struktur Folder

```
absensi-os/
├── index.html          # Halaman Absen
├── karyawan.html       # Halaman Data Karyawan
├── rekap.html          # Halaman Riwayat & Rekap
├── css/
│   └── style.css       # Gaya dan media query responsif
├── js/
│   ├── data.js         # Konstanta SITES dan KARYAWAN (data fiktif)
│   ├── storage.js      # getRecords(), saveRecords(), findRecord()
│   ├── utils.js        # Format tanggal/jam lokal, cari karyawan/site, escape CSV
│   ├── absen.js        # absenMasuk(), absenPulang(), validasi, UI halaman Absen
│   ├── karyawan.js     # Tabel dan filter halaman Data Karyawan
│   └── rekap.js        # Filter, rekap, riwayat, ekspor CSV
└── README.md           # Cara menjalankan, batasan, dan daftar referensi
```

Urutan pemuatan script:

- `index.html`: `data.js` → `utils.js` → `storage.js` → `absen.js`
- `karyawan.html`: `data.js` → `utils.js` → `karyawan.js`
- `rekap.html`: `data.js` → `utils.js` → `storage.js` → `rekap.js`

Alur lapisan:

```
UI (HTML/CSS)  →  Logika halaman (absen.js / karyawan.js / rekap.js)  →  storage.js  →  localStorage
                                   ↑
                    data.js (site & karyawan) + utils.js
```

## 8. Keterlacakan (Traceability)

| Fitur PRD | FR | NFR terkait | Uji (FRS) | Referensi |
|---|---|---|---|---|
| F1 Data karyawan | FR-01, FR-02 | NFR-08 | TC-01, TC-02 | R2, R3 |
| F2 Absen masuk & pulang | FR-03, FR-04 | NFR-02, NFR-05 | TC-03, TC-04, TC-17 | R2 |
| F3 Validasi | FR-05 | NFR-05 | TC-05 – TC-08 | — |
| F4 Riwayat & rekap | FR-06 – FR-09 | NFR-01 | TC-09 – TC-14 | R1, R2, R3 |
| F5 Responsif | FR-12 | NFR-03, NFR-04, NFR-06, NFR-09 | TC-16 | R1, S2 |
| F6 Jam & status | FR-10 | NFR-02 | TC-03, TC-04 | R1 |
| F7 Ekspor CSV | FR-11 | NFR-08 | TC-15 | R3 |
