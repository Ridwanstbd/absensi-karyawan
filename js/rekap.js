/* rekap.js — Halaman Riwayat & Rekap (rekap.html)
   FR-06 riwayat · FR-07 filter rentang tanggal · FR-08 filter site ·
   FR-09 rekap per karyawan & ringkasan · FR-11 ekspor CSV */

const PESAN_REKAP = {
  E06: 'Tanggal "Dari" tidak boleh setelah tanggal "Sampai".',
  E07: "Tidak ada data untuk diekspor.",
  KOSONG: "Belum ada data absensi.",
  KOSONG_FILTER: "Tidak ada data untuk filter yang dipilih."
};

/* ---------- Elemen ---------- */
const elDari = document.getElementById("filterDari");
const elSampai = document.getElementById("filterSampai");
const elSite = document.getElementById("filterSite");
const btnHariIni = document.getElementById("btnHariIni");
const btnReset = document.getElementById("btnReset");
const btnEkspor = document.getElementById("btnEkspor");
const elPesanRekap = document.getElementById("pesanRekap");

const elStatTotal = document.getElementById("statTotal");
const elStatLengkap = document.getElementById("statLengkap");
const elStatBelum = document.getElementById("statBelumPulang");
const elStatHadir = document.getElementById("statHadir");
const elStatHadirMeta = document.getElementById("statHadirMeta");

const elTbodyRekap = document.getElementById("tbodyRekap");
const elRekapInfo = document.getElementById("rekapInfo");

const elTbodyRiwayat = document.getElementById("tbodyRiwayat");
const elRiwayatInfo = document.getElementById("riwayatInfo");
const elRiwayatTabel = document.getElementById("riwayatTabel");
const elRiwayatKosong = document.getElementById("riwayatKosong");
const elRiwayatKosongJudul = document.getElementById("riwayatKosongJudul");
const elRiwayatKosongIkon = document.getElementById("riwayatKosongIkon");
const elRiwayatKosongDesc = document.getElementById("riwayatKosongDesc");
const elPager = document.getElementById("riwayatPager");
const elPagerInfo = document.getElementById("riwayatPagerInfo");
const elHalaman = document.getElementById("riwayatHalaman");
const btnSebelumnya = document.getElementById("btnSebelumnya");
const btnBerikutnya = document.getElementById("btnBerikutnya");

/* Riwayat ditampilkan per halaman agar tetap cepat untuk 10.000 record (NFR-01):
   membangun & me-layout 10.000 baris tabel sekaligus memakan > 1 detik. */
const BARIS_PER_HALAMAN = 50;
let halamanRiwayat = 1;

/** Riwayat hasil filter terakhir yang valid (dipakai paginasi & ekspor CSV). */
let barisTerfilter = [];

/* ---------- Data ---------- */

/** Gabungkan record dengan data karyawan & site (relasi seperti R1–R3). */
function gabungkanData(records) {
  return records.map(function (r) {
    const karyawan = getKaryawan(r.idKaryawan);
    const site = karyawan ? getSite(karyawan.siteId) : null;
    return {
      idKaryawan: r.idKaryawan,
      tanggal: r.tanggal,
      jamMasuk: r.jamMasuk,
      jamPulang: r.jamPulang,
      nama: karyawan ? karyawan.nama : r.idKaryawan,
      siteId: karyawan ? karyawan.siteId : "",
      siteNama: site ? site.nama : "-"
    };
  });
}

/** FR-07 + FR-08 (logika AND). Batas tanggal yang kosong tidak membatasi.
    Perbandingan string "YYYY-MM-DD" sudah urut kronologis. */
function filterRecords(records, dari, sampai, siteId) {
  return records.filter(function (r) {
    if (dari && r.tanggal < dari) return false;
    if (sampai && r.tanggal > sampai) return false;
    if (siteId && r.siteId !== siteId) return false;
    return true;
  });
}

/** Urut tanggal terbaru, lalu jam masuk terbaru (FR-06). */
function urutkanRiwayat(rows) {
  return rows.sort(function (a, b) {
    if (a.tanggal !== b.tanggal) return a.tanggal < b.tanggal ? 1 : -1;
    if (a.jamMasuk !== b.jamMasuk) return a.jamMasuk < b.jamMasuk ? 1 : -1;
    return 0;
  });
}

/** FR-09: hitung Hadir / Lengkap / Belum Pulang per karyawan (karyawan tanpa record tetap 0). */
function hitungRekap(rows, siteId) {
  const daftar = urutkanKaryawan(KARYAWAN.filter(function (k) {
    return !siteId || k.siteId === siteId;
  }));
  const peta = {};
  daftar.forEach(function (k) {
    peta[k.id] = { karyawan: k, hadir: 0, lengkap: 0, belumPulang: 0 };
  });
  rows.forEach(function (r) {
    const item = peta[r.idKaryawan];
    if (!item || !r.jamMasuk) return;
    item.hadir++;
    if (r.jamPulang) item.lengkap++;
    else item.belumPulang++;
  });
  return daftar.map(function (k) { return peta[k.id]; });
}

/* ---------- Render ---------- */

function teksPeriode(dari, sampai) {
  if (dari && sampai) {
    return dari === sampai
      ? formatTanggalPendek(dari)
      : formatTanggalPendek(dari) + " – " + formatTanggalPendek(sampai);
  }
  if (dari) return "Sejak " + formatTanggalPendek(dari);
  if (sampai) return "Sampai " + formatTanggalPendek(sampai);
  return "Semua tanggal";
}

function renderRingkasan(rows, rekap) {
  let lengkap = 0;
  let belumPulang = 0;
  rows.forEach(function (r) {
    if (!r.jamMasuk) return;
    if (r.jamPulang) lengkap++;
    else belumPulang++;
  });
  const karyawanHadir = rekap.filter(function (x) { return x.hadir >= 1; }).length;

  elStatTotal.textContent = formatAngka(rows.length);
  elStatLengkap.textContent = formatAngka(lengkap);
  elStatBelum.textContent = formatAngka(belumPulang);
  elStatHadir.textContent = formatAngka(karyawanHadir);
  elStatHadirMeta.textContent = "dari " + rekap.length + " karyawan";
}

function buatSelAngka(angka, kelasBadge) {
  const td = buatEl("td", "col-num");
  if (angka > 0 && kelasBadge) {
    td.appendChild(buatEl("span", "badge " + kelasBadge, formatAngka(angka)));
  } else {
    td.appendChild(buatEl("span", angka > 0 ? "td-strong" : "num-zero", formatAngka(angka)));
  }
  return td;
}

function renderRekap(rekap, periode) {
  const fragmen = document.createDocumentFragment();
  rekap.forEach(function (item, i) {
    const k = item.karyawan;
    const site = getSite(k.siteId);
    const tr = document.createElement("tr");
    tr.appendChild(buatEl("td", "col-no", String(i + 1)));
    tr.appendChild(buatEl("td", "td-mono", k.id));
    const tdNama = document.createElement("td");
    tdNama.appendChild(buatSelNama(k.nama));
    tr.appendChild(tdNama);
    tr.appendChild(buatEl("td", null, site ? site.nama : "-"));
    tr.appendChild(buatSelAngka(item.hadir, null));
    tr.appendChild(buatSelAngka(item.lengkap, "badge-success"));
    tr.appendChild(buatSelAngka(item.belumPulang, "badge-warn"));
    fragmen.appendChild(tr);
  });
  kosongkan(elTbodyRekap);
  elTbodyRekap.appendChild(fragmen);
  elRekapInfo.textContent = rekap.length + " karyawan · " + periode;
}

function renderRiwayat(rows, adaFilter, adaData) {
  elRiwayatInfo.textContent = "Menampilkan " + formatAngka(rows.length) + " data";

  if (rows.length === 0) {
    elRiwayatTabel.hidden = true;
    elPager.hidden = true;
    elRiwayatKosong.hidden = false;
    const karenaFilter = adaFilter && adaData;
    elRiwayatKosongJudul.textContent = karenaFilter ? PESAN_REKAP.KOSONG_FILTER : PESAN_REKAP.KOSONG;
    elRiwayatKosongDesc.textContent = karenaFilter
      ? "Ubah rentang tanggal atau site, atau tekan Reset Filter."
      : "Data muncul setelah karyawan melakukan absen di halaman Absen.";
    gantiIkon(elRiwayatKosongIkon, karenaFilter ? "search-x" : "inbox");
    kosongkan(elTbodyRiwayat);
    return;
  }

  elRiwayatTabel.hidden = false;
  elRiwayatKosong.hidden = true;
  renderHalamanRiwayat(rows);
}

/** Tampilkan satu halaman riwayat (BARIS_PER_HALAMAN baris) + kontrol halaman. */
function renderHalamanRiwayat(rows) {
  const totalHalaman = Math.max(1, Math.ceil(rows.length / BARIS_PER_HALAMAN));
  halamanRiwayat = Math.min(Math.max(1, halamanRiwayat), totalHalaman);
  const awal = (halamanRiwayat - 1) * BARIS_PER_HALAMAN;
  const potongan = rows.slice(awal, awal + BARIS_PER_HALAMAN);

  const fragmen = document.createDocumentFragment();
  potongan.forEach(function (r, i) {
    const tr = document.createElement("tr");
    tr.appendChild(buatEl("td", "col-no", formatAngka(awal + i + 1)));
    const tdNama = document.createElement("td");
    tdNama.appendChild(buatSelNama(r.nama));
    tr.appendChild(tdNama);
    tr.appendChild(buatEl("td", null, r.siteNama));
    tr.appendChild(buatEl("td", "td-mono", formatTanggalPendek(r.tanggal)));
    tr.appendChild(buatEl("td", "td-mono", r.jamMasuk));
    const tdPulang = document.createElement("td");
    if (r.jamPulang) {
      tdPulang.className = "td-mono";
      tdPulang.textContent = r.jamPulang;
    } else {
      const badge = buatEl("span", "badge badge-warn");
      badge.appendChild(buatIkon("hourglass"));
      badge.appendChild(document.createTextNode("Belum pulang"));
      tdPulang.appendChild(badge);
    }
    tr.appendChild(tdPulang);
    fragmen.appendChild(tr);
  });

  kosongkan(elTbodyRiwayat);
  elTbodyRiwayat.appendChild(fragmen);

  elPager.hidden = totalHalaman <= 1;
  elPagerInfo.textContent = "Baris " + formatAngka(awal + 1) + "–" + formatAngka(awal + potongan.length) +
    " dari " + formatAngka(rows.length);
  elHalaman.textContent = "Halaman " + formatAngka(halamanRiwayat) + " / " + formatAngka(totalHalaman);
  btnSebelumnya.disabled = halamanRiwayat <= 1;
  btnBerikutnya.disabled = halamanRiwayat >= totalHalaman;
}

function pindahHalaman(langkah) {
  halamanRiwayat += langkah;
  renderHalamanRiwayat(barisTerfilter);
}

/* ---------- Alur filter ---------- */

function setRentangTidakValid(tidakValid) {
  [elDari, elSampai].forEach(function (el) {
    if (tidakValid) {
      el.setAttribute("aria-invalid", "true");
      el.setAttribute("aria-describedby", "pesanRekap"); // pesan E-06 dibacakan pembaca layar
    } else {
      el.removeAttribute("aria-invalid");
      el.removeAttribute("aria-describedby");
    }
  });
}

/** resetHalaman: kembali ke halaman 1 riwayat (filter berubah). Hanya berlaku bila rentang
    valid, agar nomor halaman tetap sesuai dengan tabel yang tampil saat E-06. */
function terapkanFilter(resetHalaman) {
  const dari = elDari.value;
  const sampai = elSampai.value;
  const siteId = elSite.value;

  // E-06: tabel tidak diperbarui sampai rentang diperbaiki.
  if (dari && sampai && dari > sampai) {
    setRentangTidakValid(true);
    tampilkanBanner(elPesanRekap, "gagal", PESAN_REKAP.E06);
    btnEkspor.disabled = true;
    return;
  }
  setRentangTidakValid(false);
  kosongkan(elPesanRekap);
  if (resetHalaman) halamanRiwayat = 1;

  const semua = gabungkanData(getRecords());
  const rows = urutkanRiwayat(filterRecords(semua, dari, sampai, siteId));
  const rekap = hitungRekap(rows, siteId);

  renderRingkasan(rows, rekap);
  renderRekap(rekap, teksPeriode(dari, sampai));
  renderRiwayat(rows, Boolean(dari || sampai || siteId), semua.length > 0);

  barisTerfilter = rows;
  btnEkspor.disabled = rows.length === 0;
}

/* ---------- FR-11: ekspor CSV ---------- */
function eksporCsv(rows) {
  if (!rows || rows.length === 0) {
    tampilkanBanner(elPesanRekap, "info", PESAN_REKAP.E07);
    return;
  }

  const header = ["No", "ID Karyawan", "Nama", "Site", "Tanggal", "Jam Masuk", "Jam Pulang"];
  const baris = [header.map(escapeCsv).join(";")];
  rows.forEach(function (r, i) {
    baris.push([
      i + 1,
      r.idKaryawan,
      r.nama,
      r.siteNama,
      formatTanggalPendek(r.tanggal),
      r.jamMasuk,
      r.jamPulang || "Belum pulang"
    ].map(escapeCsv).join(";"));
  });

  // BOM UTF-8 agar Excel membaca karakter dengan benar.
  const isi = String.fromCharCode(0xFEFF) + baris.join("\r\n") + "\r\n";
  const blob = new Blob([isi], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const tautan = document.createElement("a");
  tautan.href = url;
  tautan.download = "absensi-os_" + (elDari.value || "semua") + "_" + (elSampai.value || "semua") + ".csv";
  document.body.appendChild(tautan);
  tautan.click();
  tautan.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}

/* ---------- Inisialisasi ---------- */
function initRekap() {
  tampilkanTanggalHeader();
  isiDropdownSite(elSite);
  buatSelectKustom(elSite);
  buatDatePicker(elDari);
  buatDatePicker(elSampai);

  // Filter berubah -> kembali ke halaman 1 riwayat.
  function gantiFilter() {
    terapkanFilter(true);
  }

  elDari.addEventListener("change", gantiFilter);
  elSampai.addEventListener("change", gantiFilter);
  elSite.addEventListener("change", gantiFilter);

  btnHariIni.addEventListener("click", function () {
    const hariIni = getTanggalHariIni();
    elDari.value = hariIni;
    elSampai.value = hariIni;
    gantiFilter();
  });

  btnReset.addEventListener("click", function () {
    elDari.value = "";
    elSampai.value = "";
    elSite.value = "";
    gantiFilter();
  });

  btnEkspor.addEventListener("click", function () { eksporCsv(barisTerfilter); });
  btnSebelumnya.addEventListener("click", function () { pindahHalaman(-1); });
  btnBerikutnya.addEventListener("click", function () { pindahHalaman(1); });

  // Sinkron bila ada absen baru dari tab lain.
  window.addEventListener("storage", function (e) {
    if (e.key === STORAGE_KEY || e.key === null) terapkanFilter();
  });

  terapkanFilter();
}

initRekap();
