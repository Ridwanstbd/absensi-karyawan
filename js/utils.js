/* utils.js — Format tanggal/jam lokal, pencarian data karyawan/site, escape CSV,
   dan helper DOM. Dipakai oleh semua halaman.
   Keamanan (NFR-08): semua teks dimasukkan ke DOM lewat textContent, tidak pernah innerHTML. */

const NAMA_HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const NAMA_BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];
const SVG_NS = "http://www.w3.org/2000/svg";

function pad2(angka) {
  return String(angka).padStart(2, "0");
}

/* ---------- Tanggal & jam (selalu dari jam LOKAL perangkat) ----------
   Jangan pakai new Date().toISOString(): hasilnya UTC. Di WIB (UTC+7) absen
   pukul 00:00–06:59 akan tercatat sebagai tanggal kemarin (FRS bagian 4). */

/** "YYYY-MM-DD" dari jam lokal. */
function getTanggalHariIni(date) {
  const d = date || new Date();
  return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
}

/** "HH:mm:ss" (24 jam) dari jam lokal. */
function getJamSekarang(date) {
  const d = date || new Date();
  return pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + ":" + pad2(d.getSeconds());
}

/** Contoh: "Senin, 07 Desember 2026". */
function formatTanggalPanjang(date) {
  const d = date || new Date();
  return NAMA_HARI[d.getDay()] + ", " + pad2(d.getDate()) + " " + NAMA_BULAN[d.getMonth()] + " " + d.getFullYear();
}

const NAMA_BULAN_PENDEK = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** "YYYY-MM-DD" -> Date lokal, atau null jika format/tanggal tidak valid (mis. 2026-02-30). */
function parseTanggal(tanggal) {
  const cocok = /^(\d{4})-(\d{2})-(\d{2})$/.exec(tanggal || "");
  if (!cocok) return null;
  const d = new Date(Number(cocok[1]), Number(cocok[2]) - 1, Number(cocok[3]));
  return d.getMonth() === Number(cocok[2]) - 1 && d.getDate() === Number(cocok[3]) ? d : null;
}

/** Contoh: "08 Des 2026". */
function formatTanggalSedang(date) {
  return pad2(date.getDate()) + " " + NAMA_BULAN_PENDEK[date.getMonth()] + " " + date.getFullYear();
}

/** "YYYY-MM-DD" -> "DD/MM/YYYY". */
function formatTanggalPendek(tanggal) {
  const bagian = String(tanggal).split("-");
  if (bagian.length !== 3) return String(tanggal);
  return bagian[2] + "/" + bagian[1] + "/" + bagian[0];
}

/** Angka dengan pemisah ribuan titik, contoh 10000 -> "10.000". */
function formatAngka(angka) {
  return String(angka).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/* ---------- Data karyawan & site ---------- */

function getKaryawan(id) {
  return KARYAWAN.find(function (k) { return k.id === id; }) || null;
}

function getSite(id) {
  return SITES.find(function (s) { return s.id === id; }) || null;
}

/** Urutkan karyawan berdasarkan urutan site di SITES, lalu ID. Mengembalikan array baru. */
function urutkanKaryawan(daftar) {
  const urutanSite = {};
  SITES.forEach(function (s, i) { urutanSite[s.id] = i; });
  return daftar.slice().sort(function (a, b) {
    const selisihSite = (urutanSite[a.siteId] || 0) - (urutanSite[b.siteId] || 0);
    if (selisihSite !== 0) return selisihSite;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
}

/** Dua huruf inisial untuk avatar, contoh "Andi Pratama" -> "AP". */
function getInisial(nama) {
  return String(nama)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(function (kata) { return kata.charAt(0).toUpperCase(); })
    .join("");
}

/* ---------- CSV ---------- */

/** Apit nilai dengan kutip ganda dan gandakan kutip di dalamnya (FR-11, NFR-08). */
function escapeCsv(nilai) {
  const teks = nilai === null || nilai === undefined ? "" : String(nilai);
  return '"' + teks.replace(/"/g, '""') + '"';
}

/* ---------- Helper DOM ---------- */

/** Buat elemen dengan kelas dan teks (via textContent). */
function buatEl(tag, kelas, teks) {
  const el = document.createElement(tag);
  if (kelas) el.className = kelas;
  if (teks !== undefined && teks !== null) el.textContent = teks;
  return el;
}

/** Ikon dari sprite SVG di halaman, contoh buatIkon("clock"). */
function buatIkon(nama, kelas) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "icon" + (kelas ? " " + kelas : ""));
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", "#i-" + nama);
  svg.appendChild(use);
  return svg;
}

/** Ganti ikon pada <svg class="icon"> yang sudah ada. */
function gantiIkon(svg, nama) {
  const use = svg.querySelector("use");
  if (use) use.setAttribute("href", "#i-" + nama);
}

function kosongkan(el) {
  el.textContent = "";
}

/** Sel nama dengan avatar inisial. */
function buatSelNama(nama) {
  const wrap = buatEl("div", "person-cell");
  const avatar = buatEl("span", "avatar", getInisial(nama));
  avatar.setAttribute("aria-hidden", "true");
  wrap.appendChild(avatar);
  wrap.appendChild(buatEl("span", "td-strong", nama));
  return wrap;
}

/** Isi <select> dengan daftar site (opsi "Semua Site" sudah ada di HTML). */
function isiDropdownSite(select) {
  SITES.forEach(function (site) {
    const opsi = document.createElement("option");
    opsi.value = site.id;
    opsi.textContent = site.nama;
    select.appendChild(opsi);
  });
}

const JENIS_BANNER = {
  berhasil: { kelas: "banner-success", ikon: "check-circle", judul: "Berhasil" },
  gagal: { kelas: "banner-danger", ikon: "x-circle", judul: "Gagal" },
  info: { kelas: "banner-info", ikon: "info", judul: "Info" }
};

/** Banner pesan: ikon + judul + teks, sehingga status tidak hanya dibedakan warna (SRS 3.1). */
function buatBanner(jenis, teks) {
  const cfg = JENIS_BANNER[jenis] || JENIS_BANNER.info;
  const banner = buatEl("div", "banner " + cfg.kelas);
  banner.appendChild(buatIkon(cfg.ikon));
  const isi = buatEl("p");
  isi.appendChild(buatEl("span", "banner-title", cfg.judul + ": "));
  isi.appendChild(document.createTextNode(teks));
  banner.appendChild(isi);
  return banner;
}

/** Tampilkan satu pesan di wadah (menggantikan pesan sebelumnya). */
function tampilkanBanner(wadah, jenis, teks) {
  kosongkan(wadah);
  wadah.appendChild(buatBanner(jenis, teks));
}

/** Isi semua elemen [data-tanggal-hari-ini] di header dengan tanggal lokal. */
function tampilkanTanggalHeader() {
  const teks = formatTanggalPanjang(new Date());
  document.querySelectorAll("[data-tanggal-hari-ini]").forEach(function (el) {
    el.textContent = teks;
  });
}
