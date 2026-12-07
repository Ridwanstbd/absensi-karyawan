# PRD — Aplikasi Absensi Karyawan Outsourcing (Absensi OS)

| Atribut | Keterangan |
|---|---|
| Nama produk | Absensi OS |
| Versi dokumen | 1.1 |
| Tanggal | 7 Desember 2026 |
| Status | Draft (revisi berdasarkan referensi) |
| Teknologi | HTML, CSS, JavaScript murni tanpa framework, penyimpanan `localStorage` |

### Riwayat Revisi

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 7 Des 2026 | Draft awal dari spesifikasi tugas |
| 1.1 | 7 Des 2026 | Disesuaikan dengan referensi (bagian 3). Menambah halaman Data Karyawan, filter rentang tanggal, rekap per karyawan, label zona waktu, dan ekspor CSV. Seluruh fitur wajib tetap dipertahankan. |

---

## 1. Latar Belakang

Perusahaan penyedia tenaga kerja outsourcing (OS) menempatkan karyawannya di beberapa lokasi klien (site). Pencatatan kehadiran sering masih manual (buku absen atau spreadsheet per site), sehingga:

- jam masuk dan pulang mudah salah tulis atau dititipkan,
- satu karyawan bisa tercatat absen lebih dari sekali dalam sehari,
- rekap per site dan per tanggal memakan waktu karena data tersebar.

Sistem absensi yang ada di referensi (bagian 3) umumnya sudah memecahkan masalah ini, tetapi membutuhkan server, database, dan instalasi (XAMPP, Composer, Docker). Absensi OS mengambil pola fitur yang sama dalam bentuk paling sederhana: aplikasi web statis yang langsung jalan di browser.

## 2. Tujuan Produk

1. Mencatat absen masuk dan pulang dengan tanggal dan jam otomatis dari sistem.
2. Mencegah data absensi yang tidak valid (dobel atau pulang sebelum masuk).
3. Menyediakan riwayat dan rekap yang dapat difilter per tanggal dan per site.
4. Dapat dipakai dengan nyaman dari komputer maupun ponsel.
5. Mudah dipelajari dan dikembangkan karena tanpa framework (mengikuti pendekatan Absensi-Bot).

## 3. Referensi dan Adopsi

### 3.1 Daftar Referensi

| Kode | Referensi | Teknologi | Cara ditinjau |
|---|---|---|---|
| R1 | bagussatoto/Absensi-Bot | PHP tanpa framework, MySQL, RFID | README dibaca lengkap |
| R2 | gagaltotal/Absensi-Karyawan | CodeIgniter 3, MySQL | README dibaca lengkap |
| R3 | ikhsan3adi/absensi-karyawan-gps-barcode | Laravel 11/12, MySQL, QR, GPS | README dan deskripsi repo dibaca |
| R4 | GitHub Topics "absensi-karyawan" | — | Daftar repo dibaca |

Repo Bangkah/ABSENSI-KARYAWAN yang muncul di pencarian tidak lagi dapat diakses (halaman 404 per 7 Desember 2026), sehingga tidak dipakai sebagai referensi.

Hanya konsep fitur yang diambil dari referensi. Tidak ada kode yang disalin. Catatan: R1 berlisensi non-komersial dengan kewajiban berbagi serupa, jadi kodenya tidak boleh dipakai ulang untuk kepentingan komersial.

### 3.2 Pemetaan Adopsi

| Pola di referensi | Sumber | Keputusan di Absensi OS |
|---|---|---|
| Multi cabang/gedung | R1 | **Diadopsi** sebagai entitas *site* (lokasi penempatan karyawan OS) |
| Pembagian zona waktu Indonesia (WIB, WITA, WIT) | R1 | **Disederhanakan**: setiap site punya label zona waktu yang ditampilkan. Kedua site contoh berada di WIB. Multi-zona penuh masuk rencana v2.0. |
| Web based, bisa dibuka dari perangkat apapun | R1 | **Diadopsi** sebagai fitur wajib Tampilan Responsif |
| Pelaporan dengan rentang waktu | R1 | **Diadopsi**: filter tanggal berupa rentang (dari–sampai). Satu tanggal tetap bisa dipilih. |
| Tanpa framework, mudah dipelajari pemula | R1 | **Diadopsi**: HTML/CSS/JS murni |
| Sanitasi output (anti-XSS) | R1 | **Diadopsi**: semua data ditulis ke halaman sebagai teks, bukan HTML |
| Menu terpisah: data pegawai, absensi, rekap | R2 | **Diadopsi** sebagai 3 halaman: Absen, Data Karyawan, Rekap |
| Peran Admin / HRD / Karyawan | R2 | **Disederhanakan** menjadi 2 persona (Karyawan, Koordinator) tanpa login |
| Absen hadir dan absen pulang | R2 | **Diadopsi** (sesuai fitur wajib) |
| View rekap data | R2 | **Diadopsi**: tabel rekap per karyawan (jumlah hadir, lengkap, belum pulang) |
| Data dummy karyawan lewat seeder | R3 | **Diadopsi**: data karyawan fiktif ditanam di `js/data.js` |
| Dashboard real-time | R3 | **Disederhanakan**: ringkasan angka di halaman Rekap yang langsung berubah saat filter diganti |
| Ekspor XLSX dan laporan PDF | R3 | **Disederhanakan**: ekspor CSV (bisa dibuka di Excel). PDF masuk rencana v2.0. |
| QR Code, GPS, RFID | R1, R3 | **Ditunda** ke v2.0. Versi ini memakai pilihan manual dari daftar. |
| Shift, keterlambatan, istirahat | R1, R3 | **Di luar lingkup** v1 |
| Izin, sakit, cuti dengan approval | R2, R3 | **Di luar lingkup** v1 |
| Login dan pembatasan perangkat | R2, R3 | **Di luar lingkup** v1 |

## 4. Pengguna

| Persona | Padanan di referensi | Kebutuhan utama |
|---|---|---|
| Karyawan OS | Karyawan (R2) | Absen masuk/pulang dengan cepat, tahu status absennya hari ini |
| Koordinator / Admin site | Admin dan HRD (R2) | Melihat data karyawan, memantau siapa yang sudah/belum absen, merekap kehadiran per site dan tanggal, mengekspor rekap |

> Versi ini tidak memakai login. Semua pengguna memakai halaman yang sama di satu perangkat (misalnya perangkat absensi bersama di pos site).

## 5. Ruang Lingkup

### 5.1 Termasuk (In Scope)

- Data karyawan fiktif: minimal 5 karyawan pada 2 site, beserta halaman Data Karyawan.
- Absen masuk dan absen pulang.
- Validasi absensi.
- Riwayat dan rekap absensi dengan filter tanggal dan site.
- Tampilan responsif.
- Jam berjalan, status hari ini, dan ekspor CSV (tambahan).

### 5.2 Tidak Termasuk (Out of Scope)

- Login, hak akses, manajemen pengguna, pembatasan perangkat.
- Tambah, ubah, atau hapus data karyawan melalui antarmuka.
- Server, database, atau sinkronisasi antarperangkat.
- QR Code, GPS, RFID, foto selfie, sidik jari.
- Shift, istirahat, keterlambatan, izin, sakit, cuti, lembur.
- Laporan PDF dan ekspor XLSX.

## 6. Fitur

Fitur F1–F5 adalah fitur **wajib** dari spesifikasi dan tidak boleh dikurangi. Penyesuaian dari referensi hanya memperluas cara fitur wajib dipenuhi.

| No | Fitur | Prioritas | Ringkasan | Sumber |
|---|---|---|---|---|
| F1 | Data karyawan | Wajib | ID karyawan, nama lengkap, dan site. Minimal 5 karyawan fiktif pada 2 site. Ditampilkan di dropdown absen dan di halaman **Data Karyawan** dengan filter site. | Spesifikasi; R2 (menu data pegawai), R3 (seeder) |
| F2 | Absen masuk & pulang | Wajib | Pilih karyawan dari daftar, tekan **Absen Masuk** atau **Absen Pulang**. Tanggal dan jam tercatat otomatis. | Spesifikasi; R2 |
| F3 | Validasi absensi | Wajib | Tolak absen masuk/pulang kedua kali di hari yang sama dan tolak absen pulang sebelum absen masuk. | Spesifikasi |
| F4 | Riwayat & rekap | Wajib | Tabel riwayat (nama, site, tanggal, jam masuk, jam pulang) dan tabel rekap per karyawan. Filter rentang tanggal dan site. | Spesifikasi; R1 (rentang waktu), R2 (rekap data), R3 (dashboard) |
| F5 | Tampilan responsif | Wajib | Nyaman dipakai di komputer dan ponsel, tombol besar dan pesan jelas. | Spesifikasi; R1 |
| F6 | Jam berjalan & status hari ini | Tambahan | Tanggal-jam saat ini beserta label zona waktu site, dan status absen karyawan terpilih. | R1 (zona waktu) |
| F7 | Ekspor CSV | Tambahan | Mengunduh data riwayat sesuai filter dalam format CSV yang bisa dibuka di Excel. | R3 (ekspor XLSX) |

## 7. User Story

| ID | Sebagai… | Saya ingin… | Agar… |
|---|---|---|---|
| US-01 | Karyawan | memilih nama saya dari daftar | tidak perlu mengetik dan tidak salah identitas |
| US-02 | Karyawan | menekan tombol "Absen Masuk" | jam kedatangan saya tercatat otomatis |
| US-03 | Karyawan | menekan tombol "Absen Pulang" | jam kepulangan saya tercatat otomatis |
| US-04 | Karyawan | mendapat pesan jelas jika sudah absen | tahu bahwa absen saya sudah tersimpan |
| US-05 | Karyawan | dicegah absen pulang sebelum absen masuk | data saya tidak salah |
| US-06 | Koordinator | melihat daftar karyawan per site | tahu siapa saja yang ditempatkan di tiap lokasi |
| US-07 | Koordinator | melihat riwayat absensi semua karyawan | memantau kehadiran |
| US-08 | Koordinator | memfilter riwayat berdasarkan rentang tanggal | merekap kehadiran harian, mingguan, atau bulanan |
| US-09 | Koordinator | memfilter riwayat berdasarkan site | merekap kehadiran per lokasi klien |
| US-10 | Koordinator | melihat jumlah hari hadir tiap karyawan | menyiapkan laporan ke klien atau payroll |
| US-11 | Koordinator | mengunduh rekap sebagai CSV | mengolahnya lebih lanjut di Excel |
| US-12 | Semua pengguna | membuka aplikasi dari ponsel | bisa dipakai tanpa komputer |

## 8. Alur Utama

1. Pengguna membuka halaman **Absen** (`index.html`).
2. Pengguna memilih karyawan dari dropdown yang dikelompokkan per site. ID, nama, site, dan status hari ini tampil.
3. Pengguna menekan **Absen Masuk** atau **Absen Pulang**.
4. Sistem memvalidasi, lalu menyimpan dan menampilkan pesan berhasil, atau menolak dan menampilkan alasannya.
5. Koordinator membuka halaman **Data Karyawan** (`karyawan.html`) untuk melihat daftar karyawan per site.
6. Koordinator membuka halaman **Rekap** (`rekap.html`), memilih rentang tanggal dan/atau site, lalu melihat ringkasan, tabel rekap per karyawan, dan tabel riwayat. Jika perlu, koordinator mengunduh CSV.

## 9. Indikator Keberhasilan

| Indikator | Target |
|---|---|
| Waktu satu kali absen (pilih nama → pesan berhasil) | ≤ 10 detik |
| Data absensi dobel atau pulang tanpa masuk | 0 kasus |
| Seluruh fitur wajib dapat dipakai di layar lebar 360 px | 100% |
| Skenario uji pada FRS lulus | 100% |

Angka target di atas adalah usulan tim, bukan hasil pengukuran dari referensi.

## 10. Asumsi dan Batasan

- Tanggal dan jam diambil dari jam perangkat (zona waktu lokal). Kedua site contoh berada di zona WIB.
- Data hanya tersimpan di browser perangkat yang dipakai. Menghapus data browser akan menghapus riwayat absensi.
- Data karyawan bersifat tetap di `js/data.js` (berperan seperti seeder pada R3).
- Aplikasi dibuka langsung dari file atau hosting statis, tanpa instalasi web server dan database seperti pada R1–R3.

## 11. Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Jam perangkat diubah pengguna | Jam absen tidak akurat | Dicatat sebagai batasan. Versi berikutnya memakai jam server. |
| Data browser terhapus | Riwayat hilang | Ekspor CSV secara berkala (F7). Dijelaskan di README. |
| Absen dititipkan ke orang lain | Kehadiran tidak valid | Di luar lingkup. Versi berikutnya memakai QR/GPS (R3) atau RFID (R1). |

## 12. Rencana Rilis

| Tahap | Isi |
|---|---|
| v1.0 | F1–F7 sesuai dokumen ini |
| v1.1 (usulan) | Reset data, data contoh absensi untuk demo (seperti FakeDataSeeder di R3) |
| v2.0 (usulan) | Backend + database, login dan peran (R2), jam server, multi zona waktu (R1), QR/GPS (R3), laporan PDF/XLSX (R3) |

## 13. Dokumen Terkait

- `srs.md`: Software Requirements Specification
- `frs.md`: Functional Requirements Specification

## 14. Daftar Pustaka

- R1 — bagussatoto. *Absensi-Bot*. GitHub. https://github.com/bagussatoto/Absensi-Bot (diakses 7 Desember 2026)
- R2 — gagaltotal. *Absensi-Karyawan Version 1.0*. GitHub. https://github.com/gagaltotal/Absensi-Karyawan (diakses 7 Desember 2026)
- R3 — ikhsan3adi. *Aplikasi Web Absensi Karyawan QR Code GPS*. GitHub. https://github.com/ikhsan3adi/absensi-karyawan-gps-barcode (diakses 7 Desember 2026)
- R4 — GitHub. *Topic: absensi-karyawan*. https://github.com/topics/absensi-karyawan (diakses 7 Desember 2026)
