# Absensi OS — Aplikasi Absensi Karyawan Outsourcing

Aplikasi web statis untuk mencatat **absen masuk** dan **absen pulang** karyawan outsourcing per site,
lengkap dengan validasi, riwayat, rekap, dan ekspor CSV. Seluruh logika berjalan di browser;
data disimpan di `localStorage`. Tanpa framework, tanpa build tool, tanpa server.

Dokumen acuan: [`docs/PRD.md`](docs/PRD.md), [`docs/SRS.md`](docs/SRS.md), [`docs/FRS.md`](docs/FRS.md).
Gaya visual: [`docs/DESIGN.md`](docs/DESIGN.md) (glassmorphism terang).

## Cara Menjalankan

1. Unduh/klon folder ini.
2. Buka `index.html` langsung di browser (klik dua kali), **atau**
   unggah seluruh folder ke hosting statis (GitHub Pages, Netlify, dsb.).

Tidak perlu instalasi apa pun. Setelah halaman terbuka, aplikasi tidak memerlukan internet
(font Plus Jakarta Sans dan ikon sudah disertakan secara lokal).

## Halaman

| Halaman | File | Isi |
|---|---|---|
| Absen | `index.html` | Jam berjalan + zona waktu, pilih karyawan (per site), info karyawan, status hari ini, tombol **Absen Masuk** / **Absen Pulang** |
| Data Karyawan | `karyawan.html` | Tabel ID, nama, site, zona waktu dengan filter site dan jumlah karyawan |
| Rekap | `rekap.html` | Filter rentang tanggal (**Dari**/**Sampai**/**Hari Ini**) dan site, ringkasan, rekap per karyawan, riwayat, **Ekspor CSV** |

## Aturan Validasi

| Kondisi hari ini | Absen Masuk | Absen Pulang |
|---|---|---|
| Belum ada record | Diizinkan | Ditolak (belum masuk) |
| Sudah masuk, belum pulang | Ditolak (sudah masuk) | Diizinkan |
| Sudah masuk dan pulang | Ditolak | Ditolak (sudah pulang) |

Validasi diperiksa ulang tepat sebelum menyimpan, sehingga tetap aman bila aplikasi terbuka di dua tab.

## Struktur Folder

```
├── index.html          # Halaman Absen
├── karyawan.html       # Halaman Data Karyawan
├── rekap.html          # Halaman Riwayat & Rekap
├── css/
│   ├── style.css       # Design system (DESIGN.md) + media query responsif
│   └── fonts/          # Plus Jakarta Sans (woff2, lokal)
├── js/
│   ├── data.js         # Konstanta SITES dan KARYAWAN (data fiktif)
│   ├── storage.js      # getRecords(), saveRecords(), findRecord()
│   ├── utils.js        # Format tanggal/jam lokal, cari karyawan/site, escape CSV, helper DOM
│   ├── komponen.js     # Dropdown & pemilih tanggal kustom (gaya DESIGN.md)
│   ├── absen.js        # absenMasuk(), absenPulang(), validasi, UI halaman Absen
│   ├── karyawan.js     # Tabel dan filter halaman Data Karyawan
│   └── rekap.js        # Filter, rekap, riwayat, ekspor CSV
└── docs/               # PRD, SRS, FRS, DESIGN
```

Urutan skrip: `data.js` → `utils.js` → `storage.js` → `komponen.js` → skrip halaman
(`karyawan.html` tidak memuat `storage.js`).

## Dropdown & Pemilih Tanggal

`<select>` dan `<input type="date">` bawaan diganti tampilannya oleh `js/komponen.js` agar daftar
pilihan dan kalender ikut gaya kaca DESIGN.md (popup bawaan browser tidak bisa diberi gaya).

- Elemen asli tetap ada (disembunyikan) dan tetap menyimpan nilai serta memicu event `change`,
  jadi kode halaman cukup membaca `el.value`. Mengubah `el.value` lewat kode ikut memperbarui tampilan.
- Keyboard mengikuti WAI-ARIA APG:
  - Dropdown: panah, Home/End, PageUp/PageDown, Enter/Spasi, Esc, Tab (memilih opsi yang disorot), ketik huruf untuk mencari.
  - Kalender: panah (hari/minggu), Home/End (awal/akhir minggu), PageUp/PageDown (bulan), Shift+PageUp/PageDown (tahun), Enter, Esc.
- Minggu dimulai hari Senin; tampilan tanggal `08 Des 2026`, nilai tetap `YYYY-MM-DD`.
- Popover membuka ke atas hanya jika di bawah tidak muat dan di atas tidak tertutup nav/header yang menempel.

## Data

- Karyawan dan site ada di `js/data.js` (6 karyawan fiktif, 2 site). Tambah data cukup dengan menambah objek di array.
- Record absensi disimpan di `localStorage` dengan key `absensi_os_records`.
- Untuk mengosongkan data (misalnya sebelum pengujian), jalankan di konsol browser:
  `localStorage.removeItem("absensi_os_records")`

## Responsif

| Lebar layar | Tampilan |
|---|---|
| < 768 px | Navigasi berupa bar kaca menempel di atas, form vertikal, tombol selebar layar (tinggi ≥ 44 px), teks isi 16 px, kartu ringkasan 2 kolom, tabel dapat digulir horizontal |
| ≥ 768 px | Tombol berdampingan, kartu ringkasan 4 kolom, filter horizontal |
| ≥ 861 px | Sidebar mengambang di kiri + header kaca (sesuai DESIGN.md) |

## Batasan

- Tanggal dan jam diambil dari jam perangkat. Jika jam perangkat diubah, jam absen ikut berubah.
- Data hanya ada di browser perangkat yang dipakai. Menghapus data browser akan menghapus riwayat —
  **ekspor CSV secara berkala** sebagai cadangan.
- Tidak ada login; semua halaman dapat dibuka siapa pun yang memakai perangkat.
- Absen dipilih dari daftar (tanpa QR/GPS/RFID), sehingga absen titipan tidak dapat dicegah.

## Referensi

- R1 — bagussatoto. *Absensi-Bot*. https://github.com/bagussatoto/Absensi-Bot
- R2 — gagaltotal. *Absensi-Karyawan Version 1.0*. https://github.com/gagaltotal/Absensi-Karyawan
- R3 — ikhsan3adi. *absensi-karyawan-gps-barcode*. https://github.com/ikhsan3adi/absensi-karyawan-gps-barcode
- R4 — GitHub Topics: absensi-karyawan. https://github.com/topics/absensi-karyawan

Hanya konsep fitur yang diambil dari referensi; tidak ada kode yang disalin.

## Kredit Aset

- Font **Plus Jakarta Sans** — SIL Open Font License 1.1.
- Ikon **Lucide** — lisensi ISC.
