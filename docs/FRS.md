# FRS — Aplikasi Absensi Karyawan Outsourcing (Absensi OS)

| Atribut | Keterangan |
|---|---|
| Versi dokumen | 1.1 |
| Tanggal | 7 Desember 2026 |
| Acuan | `prd.md` v1.1, `srs.md` v1.1 |

### Riwayat Revisi

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 7 Des 2026 | Draft awal (FR-01 – FR-10) |
| 1.1 | 7 Des 2026 | Disesuaikan dengan referensi R1–R3: halaman Data Karyawan, filter rentang tanggal, rekap per karyawan, zona waktu, ekspor CSV. Validasi wajib tidak berubah. |

Dokumen ini merinci setiap kebutuhan fungsional: pemicu, input, proses, output, aturan, dan kriteria penerimaan. Model data dan struktur folder mengikuti `srs.md` bagian 6 dan 7. Kode referensi (R1–R4) sama seperti di `srs.md` bagian 1.4.

---

## 1. Daftar Kebutuhan Fungsional

| ID | Nama | Halaman | Prioritas | Sumber |
|---|---|---|---|---|
| FR-01 | Menampilkan data karyawan | Absen, Data Karyawan | Wajib | Spesifikasi, R2, R3 |
| FR-02 | Memilih karyawan | Absen | Wajib | Spesifikasi |
| FR-03 | Absen masuk | Absen | Wajib | Spesifikasi, R2 |
| FR-04 | Absen pulang | Absen | Wajib | Spesifikasi, R2 |
| FR-05 | Validasi absensi | Absen | Wajib | Spesifikasi |
| FR-06 | Menampilkan riwayat absensi | Rekap | Wajib | Spesifikasi |
| FR-07 | Filter rentang tanggal | Rekap | Wajib | Spesifikasi, R1 |
| FR-08 | Filter site | Rekap, Data Karyawan | Wajib | Spesifikasi, R1 |
| FR-09 | Rekap per karyawan & ringkasan | Rekap | Wajib (bagian dari "rekap") | R2, R3 |
| FR-10 | Jam berjalan, zona waktu & status hari ini | Absen | Tambahan | R1 |
| FR-11 | Ekspor CSV | Rekap | Tambahan | R3 |
| FR-12 | Tampilan responsif | Semua | Wajib | Spesifikasi, R1 |

---

## 2. Rincian Kebutuhan

### FR-01 — Menampilkan Data Karyawan

Sumber: fitur wajib 1; menu "data pegawai/karyawan" pada R2; data dummy lewat seeder pada R3.

| Bagian | Isi |
|---|---|
| Deskripsi | Sistem memuat data karyawan dari `data.js` dan menampilkannya di dua tempat: dropdown di halaman Absen dan tabel di halaman Data Karyawan. |
| Pemicu | Halaman Absen atau Data Karyawan dimuat. |
| Input | Konstanta `SITES` dan `KARYAWAN` (minimal 5 karyawan, 2 site). |
| Proses (Absen) | Untuk setiap site, buat `<optgroup label="{nama site}">`. Untuk setiap karyawan di site itu, buat `<option>` dengan `value = id` dan teks `"{id} - {nama}"`. |
| Proses (Data Karyawan) | Tampilkan tabel kolom **No, ID Karyawan, Nama Lengkap, Site, Zona Waktu**, urut berdasarkan site lalu ID. Sediakan dropdown filter site ("Semua Site" + daftar site). Tampilkan "Jumlah karyawan: {n}". |
| Output | Dropdown dengan opsi awal "-- Pilih Karyawan --" yang dikelompokkan per site; tabel data karyawan yang dapat difilter per site. |
| Aturan | Teks ditulis lewat `textContent`. |

### FR-02 — Memilih Karyawan

| Bagian | Isi |
|---|---|
| Deskripsi | Pengguna memilih satu karyawan sebelum melakukan absen. Metode ini dipilih sebagai pengganti QR (R3) dan RFID (R1) yang memerlukan perangkat keras. |
| Pemicu | Event `change` pada dropdown karyawan. |
| Input | ID karyawan terpilih. |
| Proses | Cari karyawan dan site-nya, tampilkan ID, nama lengkap, dan site. Jalankan FR-10 untuk status hari ini. |
| Output | Panel info karyawan terisi. Tombol absen aktif sesuai status (lihat FR-10). |
| Aturan | Jika belum memilih karyawan, panel info kosong dan kedua tombol nonaktif. |

### FR-03 — Absen Masuk

Sumber: fitur wajib 2; "absen hadir" pada R2.

| Bagian | Isi |
|---|---|
| Deskripsi | Mencatat jam masuk karyawan terpilih untuk tanggal hari ini. |
| Pemicu | Tombol **Absen Masuk** ditekan. |
| Input | ID karyawan terpilih, waktu perangkat saat tombol ditekan. |
| Proses | 1. Ambil `tanggal` (`YYYY-MM-DD`) dan `jam` (`HH:mm:ss`) dari jam lokal. 2. Jalankan validasi VR-01 dan VR-02. 3. Jika lolos, buat record `{ id: idKaryawan + "_" + tanggal, idKaryawan, tanggal, jamMasuk: jam, jamPulang: null }`. 4. Simpan ke `localStorage`. 5. Perbarui status (FR-10). |
| Output (berhasil) | Pesan S-01. |
| Output (gagal) | Pesan sesuai bagian 3. Tidak ada data yang berubah. |

### FR-04 — Absen Pulang

Sumber: fitur wajib 2; "absen pulang" pada R2.

| Bagian | Isi |
|---|---|
| Deskripsi | Mencatat jam pulang karyawan terpilih untuk tanggal hari ini. |
| Pemicu | Tombol **Absen Pulang** ditekan. |
| Input | ID karyawan terpilih, waktu perangkat saat tombol ditekan. |
| Proses | 1. Ambil `tanggal` dan `jam` lokal. 2. Jalankan validasi VR-01, VR-03, VR-04. 3. Jika lolos, isi `jamPulang` pada record hari ini. 4. Simpan ke `localStorage`. 5. Perbarui status (FR-10). |
| Output (berhasil) | Pesan S-02. |
| Output (gagal) | Pesan sesuai bagian 3. Tidak ada data yang berubah. |

### FR-05 — Validasi Absensi

Sumber: fitur wajib 3. Aturan ini tidak diubah dari versi 1.0.

Validasi dijalankan sebelum data disimpan, berdasarkan record dengan kunci (`idKaryawan`, `tanggal` hari ini).

| Kode | Aturan | Berlaku untuk | Jika dilanggar |
|---|---|---|---|
| VR-01 | Karyawan harus dipilih | Masuk, Pulang | Tolak, pesan E-01 |
| VR-02 | Belum ada `jamMasuk` untuk karyawan ini pada hari ini | Masuk | Tolak, pesan E-02 |
| VR-03 | Sudah ada `jamMasuk` untuk karyawan ini pada hari ini | Pulang | Tolak, pesan E-03 |
| VR-04 | Belum ada `jamPulang` untuk karyawan ini pada hari ini | Pulang | Tolak, pesan E-04 |

Catatan:

- "Hari yang sama" ditentukan oleh tanggal lokal perangkat. Pergantian hari terjadi pukul 00:00 waktu lokal.
- Validasi diperiksa ulang tepat sebelum menyimpan, bukan hanya mengandalkan status tombol, sehingga tetap aman jika halaman terbuka di dua tab.

Tabel keputusan:

| Status record hari ini | Absen Masuk | Absen Pulang |
|---|---|---|
| Belum ada record | ✅ Diizinkan | ❌ E-03 |
| Ada `jamMasuk`, `jamPulang` kosong | ❌ E-02 | ✅ Diizinkan |
| Ada `jamMasuk` dan `jamPulang` | ❌ E-02 | ❌ E-04 |

### FR-06 — Menampilkan Riwayat Absensi

Sumber: fitur wajib 4.

| Bagian | Isi |
|---|---|
| Deskripsi | Menampilkan record absensi sesuai filter dalam tabel riwayat. |
| Pemicu | Halaman Rekap dimuat, atau filter berubah. |
| Input | Record dari `localStorage`, data `KARYAWAN` dan `SITES`, nilai filter. |
| Proses | 1. Baca record. 2. Gabungkan dengan data karyawan dan site untuk mendapatkan nama dan site. 3. Terapkan filter (FR-07, FR-08). 4. Urutkan berdasarkan tanggal terbaru, lalu jam masuk terbaru. |
| Output | Tabel kolom: **No, Nama, Site, Tanggal, Jam Masuk, Jam Pulang**. Jika `jamPulang` kosong, tampilkan **"Belum pulang"** dengan gaya berbeda. Di atas tabel tampil "Menampilkan {n} data". |
| Kondisi kosong | **"Belum ada data absensi."** atau, jika ada filter aktif, **"Tidak ada data untuk filter yang dipilih."** |

### FR-07 — Filter Rentang Tanggal

Sumber: fitur wajib 4 (filter berdasarkan tanggal); "pelaporan dengan rentang waktu" pada R1.

| Bagian | Isi |
|---|---|
| Deskripsi | Menyaring riwayat dan rekap berdasarkan rentang tanggal. Untuk satu tanggal saja, isi **Dari** dan **Sampai** dengan tanggal yang sama atau tekan **Hari Ini**. |
| Pemicu | Event `change` pada input `type="date"` **Dari** / **Sampai**, atau tombol **Hari Ini**. |
| Input | `dari` dan `sampai` (`YYYY-MM-DD`), masing-masing boleh kosong. |
| Proses | Tampilkan record dengan `dari ≤ tanggal ≤ sampai`. Batas yang kosong tidak membatasi. Tombol **Hari Ini** mengisi keduanya dengan tanggal hari ini. Perbandingan string `YYYY-MM-DD` sudah urut secara kronologis. |
| Validasi | Jika `dari` > `sampai`, tampilkan pesan E-06 dan tabel tidak diperbarui sampai rentang diperbaiki. |
| Output | Ringkasan, rekap, dan riwayat diperbarui tanpa memuat ulang halaman. |
| Default | Keduanya kosong (semua tanggal). |

### FR-08 — Filter Site

Sumber: fitur wajib 4 (filter berdasarkan site); "multi cabang/gedung" pada R1.

| Bagian | Isi |
|---|---|
| Deskripsi | Menyaring data berdasarkan site penempatan karyawan. |
| Pemicu | Event `change` pada dropdown site. |
| Input | ID site dari `SITES`, atau "Semua Site". |
| Proses | Jika site dipilih, tampilkan hanya karyawan/record karyawan yang `siteId`-nya sama. |
| Output | Di halaman Rekap: ringkasan, rekap, dan riwayat diperbarui. Di halaman Data Karyawan: tabel karyawan diperbarui. |
| Aturan | Di halaman Rekap, filter tanggal dan site digabung (logika AND). Tombol **Reset Filter** mengosongkan semua filter. |

### FR-09 — Rekap per Karyawan & Ringkasan

Sumber: fitur wajib 4 ("rekap absensi"); "view rekap data" pada R2; "dashboard real-time" pada R3 (disederhanakan).

| Bagian | Isi |
|---|---|
| Deskripsi | Menampilkan angka ringkasan dan tabel rekap jumlah kehadiran per karyawan sesuai filter aktif. |
| Pemicu | Sama dengan FR-06. |
| Input | Record yang sudah difilter (FR-07, FR-08), daftar karyawan sesuai filter site. |
| Proses | Hitung untuk setiap karyawan: **Hadir** = jumlah record dengan `jamMasuk` terisi; **Lengkap** = `jamMasuk` dan `jamPulang` terisi; **Belum Pulang** = `jamMasuk` terisi, `jamPulang` kosong. Karyawan tanpa record tetap tampil dengan nilai 0. |
| Output ringkasan | Kartu: **Total Record**, **Lengkap**, **Belum Pulang**, **Karyawan Hadir** (jumlah karyawan dengan Hadir ≥ 1). |
| Output tabel rekap | Kolom: **No, ID, Nama, Site, Hadir, Lengkap, Belum Pulang**, urut berdasarkan site lalu ID. |
| Aturan | Angka berubah langsung saat filter diganti (tanpa muat ulang). |

### FR-10 — Jam Berjalan, Zona Waktu & Status Hari Ini

Sumber: label zona waktu dari "pembagian zona waktu Indonesia (WIB, WITA, WIT)" pada R1.

| Bagian | Isi |
|---|---|
| Deskripsi | Menampilkan waktu saat ini dan status absen karyawan terpilih. |
| Pemicu | Halaman dimuat (jam diperbarui tiap 1 detik); pemilihan karyawan; absen berhasil. |
| Output jam | Contoh: **"Senin, 07 Desember 2026 — 19:30:15 WIB"**. Label zona waktu diambil dari site karyawan terpilih; jika belum ada yang dipilih, dari site pertama. |
| Output status | Sesuai tabel di bawah |

| Kondisi | Teks status | Tombol Masuk | Tombol Pulang |
|---|---|---|---|
| Belum ada karyawan dipilih | "Pilih karyawan terlebih dahulu" | Nonaktif | Nonaktif |
| Belum absen hari ini | "Belum absen masuk hari ini" | Aktif | Nonaktif |
| Sudah masuk, belum pulang | "Masuk pukul {jamMasuk}, belum absen pulang" | Nonaktif | Aktif |
| Sudah masuk dan pulang | "Masuk {jamMasuk} · Pulang {jamPulang} — absensi hari ini selesai" | Nonaktif | Nonaktif |

### FR-11 — Ekspor CSV

Sumber: "ekspor XLSX" pada R3, disederhanakan menjadi CSV karena tanpa server dan tanpa library.

| Bagian | Isi |
|---|---|
| Deskripsi | Mengunduh data riwayat sesuai filter aktif sebagai file CSV. |
| Pemicu | Tombol **Ekspor CSV** ditekan. |
| Input | Riwayat hasil filter FR-06. |
| Proses | Susun baris header **No;ID Karyawan;Nama;Site;Tanggal;Jam Masuk;Jam Pulang** dan satu baris per record. Pemisah titik koma (`;`) agar terbaca rapi di Excel berpengaturan Indonesia. Setiap nilai diapit tanda kutip ganda dan tanda kutip di dalam nilai digandakan. Tambahkan BOM UTF-8 di awal file. Buat `Blob`, lalu unduh. |
| Nama file | `absensi-os_{dari}_{sampai}.csv`; bagian kosong diganti `semua`. Contoh: `absensi-os_2026-12-01_2026-12-07.csv` |
| Kondisi kosong | Jika tidak ada data, tombol nonaktif atau tampilkan pesan E-07. |

### FR-12 — Tampilan Responsif

Sumber: fitur wajib 5; "web based sehingga aplikasi bisa dibuka dari perangkat apapun" pada R1.

| Bagian | Isi |
|---|---|
| Deskripsi | Semua halaman dapat dipakai di komputer dan ponsel. |
| Ketentuan | `<meta name="viewport" content="width=device-width, initial-scale=1">`. Layout mobile-first dengan breakpoint 768 px. Di < 768 px: navigasi dapat dibungkus ke baris berikutnya, form vertikal, tombol lebar penuh dan tinggi ≥ 44 px, tabel dibungkus kontainer `overflow-x: auto`, kartu ringkasan 2 kolom. Di ≥ 768 px: tombol berdampingan, kartu ringkasan 4 kolom, tabel penuh. |
| Output | Tidak ada elemen terpotong atau tumpang tindih pada lebar 360 px, 768 px, dan 1366 px. |

---

## 3. Daftar Pesan

| Kode | Jenis | Teks |
|---|---|---|
| S-01 | Berhasil | Absen masuk berhasil. {nama} tercatat masuk pukul {jam}. |
| S-02 | Berhasil | Absen pulang berhasil. {nama} tercatat pulang pukul {jam}. |
| E-01 | Gagal | Silakan pilih karyawan terlebih dahulu. |
| E-02 | Gagal | {nama} sudah absen masuk hari ini pukul {jamMasuk}. |
| E-03 | Gagal | {nama} belum absen masuk hari ini. Lakukan absen masuk terlebih dahulu. |
| E-04 | Gagal | {nama} sudah absen pulang hari ini pukul {jamPulang}. |
| E-05 | Gagal | Data tidak dapat disimpan. Pastikan penyimpanan browser aktif. |
| E-06 | Gagal | Tanggal "Dari" tidak boleh setelah tanggal "Sampai". |
| E-07 | Info | Tidak ada data untuk diekspor. |

E-05 muncul jika penulisan ke `localStorage` gagal (misalnya penyimpanan penuh atau diblokir).

---

## 4. Fungsi Utama per File

| File | Fungsi | Keterangan |
|---|---|---|
| `utils.js` | `getTanggalHariIni()` / `getJamSekarang()` | Format `YYYY-MM-DD` / `HH:mm:ss` dari jam lokal |
| | `formatTanggalPanjang(date)` | Contoh "Senin, 07 Desember 2026" |
| | `getKaryawan(id)` / `getSite(id)` | Cari data dari `data.js` |
| | `escapeCsv(nilai)` | Apit kutip dan gandakan kutip di dalam nilai |
| `storage.js` | `getRecords()` | Baca dan parse JSON. Kembalikan `[]` jika kosong atau rusak. |
| | `saveRecords(records)` | Tulis JSON. Lempar error jika gagal (untuk E-05). |
| | `findRecord(idKaryawan, tanggal)` | Cari record hari tertentu |
| `absen.js` | `isiDropdownKaryawan()` | FR-01 (halaman Absen) |
| | `absenMasuk(idKaryawan)` | Validasi VR-01, VR-02, lalu simpan |
| | `absenPulang(idKaryawan)` | Validasi VR-01, VR-03, VR-04, lalu simpan |
| | `renderStatus(idKaryawan)` | FR-10 |
| | `tampilPesan(jenis, teks)` | Tampilkan pesan berhasil/gagal |
| `karyawan.js` | `renderTabelKaryawan(siteId)` | FR-01, FR-08 (halaman Data Karyawan) |
| `rekap.js` | `filterRecords(records, dari, sampai, siteId)` | FR-07, FR-08 (logika AND) |
| | `hitungRekap(rows, siteId)` | FR-09 |
| | `renderRingkasan()` / `renderRekap()` / `renderRiwayat()` | FR-06, FR-09 |
| | `eksporCsv(rows)` | FR-11 |

> Catatan: hindari `new Date().toISOString()` untuk tanggal karena hasilnya UTC. Di WIB (UTC+7), absen antara 00:00–06:59 akan tercatat sebagai tanggal kemarin. Susun tanggal dari `getFullYear()`, `getMonth() + 1`, dan `getDate()`.

---

## 5. Skenario Uji (Kriteria Penerimaan)

Prasyarat: `localStorage` dikosongkan sebelum TC-03.

| ID | Skenario | Langkah | Hasil yang diharapkan |
|---|---|---|---|
| TC-01 | Dropdown karyawan | Buka `index.html`, buka dropdown | ≥ 5 karyawan, terkelompok dalam 2 site, format "ID - Nama" |
| TC-02 | Halaman Data Karyawan | Buka `karyawan.html`, pilih Site A lalu Semua Site | Tabel menampilkan ID, nama, site, zona waktu; filter site berfungsi; jumlah karyawan sesuai |
| TC-03 | Absen masuk berhasil | Pilih OS-001, tekan Absen Masuk | Pesan S-01, status "Masuk pukul …", tombol Masuk nonaktif, Pulang aktif |
| TC-04 | Absen pulang berhasil | Lanjutan TC-03, tekan Absen Pulang | Pesan S-02, status "absensi hari ini selesai", kedua tombol nonaktif |
| TC-05 | Tanpa memilih karyawan | Biarkan dropdown kosong, picu aksi absen | Pesan E-01, tidak ada data tersimpan |
| TC-06 | Masuk dua kali | Pilih OS-002, Absen Masuk, lalu panggil `absenMasuk("OS-002")` lagi (misalnya dari tab kedua) | Pesan E-02, hanya 1 record OS-002 hari ini |
| TC-07 | Pulang sebelum masuk | Pilih OS-004 (belum absen), panggil `absenPulang("OS-004")` | Pesan E-03, tidak ada record OS-004 |
| TC-08 | Pulang dua kali | Lanjutan TC-04, panggil `absenPulang("OS-001")` lagi | Pesan E-04, `jamPulang` tidak berubah |
| TC-09 | Riwayat tampil | Buka `rekap.html` | Tabel berisi Nama, Site, Tanggal, Jam Masuk, Jam Pulang; OS-002 tampil "Belum pulang" |
| TC-10 | Filter satu tanggal | Tekan Hari Ini, lalu ubah ke tanggal lain tanpa data | Data hari ini tampil; tanggal lain menampilkan "Tidak ada data untuk filter yang dipilih." |
| TC-11 | Filter rentang tanggal | Isi Dari dan Sampai mencakup beberapa hari | Hanya record dalam rentang yang tampil |
| TC-12 | Rentang tidak valid | Isi Dari setelah Sampai | Pesan E-06 |
| TC-13 | Filter site & gabungan | Pilih Site B, lalu tambahkan rentang tanggal, lalu Reset Filter | Hanya karyawan Site B dalam rentang; setelah reset semua data tampil |
| TC-14 | Rekap per karyawan | Setelah TC-03 – TC-06, lihat tabel rekap hari ini | OS-001: Hadir 1, Lengkap 1, Belum Pulang 0; OS-002: Hadir 1, Lengkap 0, Belum Pulang 1; karyawan lain 0; kartu ringkasan sesuai |
| TC-15 | Ekspor CSV | Tekan Ekspor CSV, buka file di Excel | File terunduh dengan nama sesuai aturan; kolom terpisah rapi; isi sama dengan tabel riwayat |
| TC-16 | Responsif | Uji di lebar 360 px, 768 px, 1366 px (DevTools atau ponsel asli) | Semua elemen terbaca, tombol mudah ditekan, tidak ada yang terpotong |
| TC-17 | Data bertahan | Muat ulang halaman / tutup lalu buka browser | Riwayat dan status hari ini tetap sama |
