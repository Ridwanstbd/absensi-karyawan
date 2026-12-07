/* data.js — Data site dan karyawan (SRS 6.1).
   Seluruh nama dan site bersifat FIKTIF. Berperan seperti seeder data dummy pada R3.
   Untuk menambah karyawan/site, cukup tambahkan objek baru di array berikut. */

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
