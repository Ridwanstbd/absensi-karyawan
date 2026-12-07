/* absen.js — Halaman Absen (index.html)
   FR-01 dropdown karyawan · FR-02 pilih karyawan · FR-03 absen masuk ·
   FR-04 absen pulang · FR-05 validasi · FR-10 jam berjalan & status hari ini */

/* ---------- Teks pesan (FRS bagian 3) ---------- */
const PESAN = {
  S01: function (nama, jam) { return "Absen masuk berhasil. " + nama + " tercatat masuk pukul " + jam + "."; },
  S02: function (nama, jam) { return "Absen pulang berhasil. " + nama + " tercatat pulang pukul " + jam + "."; },
  E01: "Silakan pilih karyawan terlebih dahulu.",
  E02: function (nama, jam) { return nama + " sudah absen masuk hari ini pukul " + jam + "."; },
  E03: function (nama) { return nama + " belum absen masuk hari ini. Lakukan absen masuk terlebih dahulu."; },
  E04: function (nama, jam) { return nama + " sudah absen pulang hari ini pukul " + jam + "."; },
  E05: "Data tidak dapat disimpan. Pastikan penyimpanan browser aktif."
};

/* ---------- Elemen ---------- */
const elSelect = document.getElementById("pilihKaryawan");
const elInfo = document.getElementById("infoKaryawan");
const elJam = document.getElementById("jamBerjalan");
const elTanggal = document.getElementById("tanggalBerjalan");
const elZona = document.getElementById("zonaWaktu");
const elBadgeStatus = document.getElementById("badgeStatus");
const elIkonStatus = document.getElementById("ikonStatus");
const elTeksStatus = document.getElementById("teksStatus");
const elNilaiMasuk = document.getElementById("nilaiMasuk");
const elNilaiPulang = document.getElementById("nilaiPulang");
const btnMasuk = document.getElementById("btnMasuk");
const btnPulang = document.getElementById("btnPulang");
const elPesan = document.getElementById("pesan");

/* ---------- FR-01: dropdown karyawan dikelompokkan per site ---------- */
function isiDropdownKaryawan() {
  SITES.forEach(function (site) {
    const grup = document.createElement("optgroup");
    grup.label = site.nama;
    urutkanKaryawan(KARYAWAN.filter(function (k) { return k.siteId === site.id; }))
      .forEach(function (k) {
        const opsi = document.createElement("option");
        opsi.value = k.id;
        opsi.textContent = k.id + " - " + k.nama;
        grup.appendChild(opsi);
      });
    elSelect.appendChild(grup);
  });
}

/* ---------- Pesan berhasil/gagal ---------- */
function tampilPesan(jenis, teks) {
  tampilkanBanner(elPesan, jenis, teks);
}

function hapusPesan() {
  kosongkan(elPesan);
}

/* ---------- FR-02: panel info karyawan ---------- */
function buatTile(ikon, label, nilai, sub) {
  const tile = buatEl("div", "info-tile");
  const wadahIkon = buatEl("span", "tile-icon");
  wadahIkon.appendChild(buatIkon(ikon));
  tile.appendChild(wadahIkon);
  const teks = buatEl("div");
  teks.appendChild(buatEl("span", "section-label", label));
  teks.appendChild(buatEl("span", "tile-value", nilai));
  if (sub) teks.appendChild(buatEl("span", "tile-sub", sub));
  tile.appendChild(teks);
  return tile;
}

function renderInfoKaryawan(idKaryawan) {
  kosongkan(elInfo);
  const karyawan = getKaryawan(idKaryawan);

  if (!karyawan) {
    const kosong = buatEl("div", "empty-state");
    kosong.appendChild(buatIkon("user"));
    kosong.appendChild(buatEl("p", "empty-title", "Belum ada karyawan dipilih"));
    kosong.appendChild(buatEl("p", "empty-desc", "Pilih nama dari daftar untuk melihat ID, nama lengkap, dan site penempatan."));
    elInfo.appendChild(kosong);
    return;
  }

  const site = getSite(karyawan.siteId);

  const orang = buatEl("div", "person");
  const avatar = buatEl("span", "avatar avatar-lg", getInisial(karyawan.nama));
  avatar.setAttribute("aria-hidden", "true");
  orang.appendChild(avatar);
  const identitas = buatEl("div");
  identitas.appendChild(buatEl("p", "section-label", "Nama Lengkap"));
  identitas.appendChild(buatEl("p", "person-name", karyawan.nama));
  orang.appendChild(identitas);
  elInfo.appendChild(orang);

  const grid = buatEl("div", "info-grid");
  grid.appendChild(buatTile("hash", "ID Karyawan", karyawan.id));
  grid.appendChild(buatTile("building", "Site", site ? site.nama : "-", site ? site.kota + " · " + site.zonaWaktu : null));
  elInfo.appendChild(grid);
}

/* ---------- FR-10: status hari ini & tombol ---------- */
const TAMPILAN_STATUS = {
  kosong:  { badge: "badge-neutral", label: "Belum dipilih", ikon: "user",         warna: "slate" },
  belum:   { badge: "badge-info",    label: "Belum masuk",   ikon: "log-in",       warna: "blue" },
  bekerja: { badge: "badge-warn",    label: "Belum pulang",  ikon: "hourglass",    warna: "amber" },
  selesai: { badge: "badge-success", label: "Selesai",       ikon: "check-circle", warna: "emerald" }
};

function aturJamTile(el, jam) {
  el.textContent = jam || "--:--:--";
  el.classList.toggle("is-empty", !jam);
}

function renderStatus(idKaryawan) {
  const karyawan = getKaryawan(idKaryawan);
  const record = karyawan ? findRecord(karyawan.id, getTanggalHariIni()) : null;

  let kondisi;
  let teks;
  if (!karyawan) {
    kondisi = "kosong";
    teks = "Pilih karyawan terlebih dahulu";
  } else if (!record) {
    kondisi = "belum";
    teks = "Belum absen masuk hari ini";
  } else if (!record.jamPulang) {
    kondisi = "bekerja";
    teks = "Masuk pukul " + record.jamMasuk + ", belum absen pulang";
  } else {
    kondisi = "selesai";
    teks = "Masuk " + record.jamMasuk + " · Pulang " + record.jamPulang + " — absensi hari ini selesai";
  }

  const tampilan = TAMPILAN_STATUS[kondisi];
  elBadgeStatus.className = "badge " + tampilan.badge;
  elBadgeStatus.textContent = tampilan.label;
  elIkonStatus.className = "icon-wrap " + tampilan.warna;
  gantiIkon(elIkonStatus.querySelector("svg"), tampilan.ikon);
  elTeksStatus.textContent = teks;

  aturJamTile(elNilaiMasuk, record ? record.jamMasuk : null);
  aturJamTile(elNilaiPulang, record ? record.jamPulang : null);

  btnMasuk.disabled = kondisi !== "belum";
  btnPulang.disabled = kondisi !== "bekerja";
}

/* ---------- FR-03: absen masuk (VR-01, VR-02) ---------- */
function absenMasuk(idKaryawan) {
  const karyawan = getKaryawan(idKaryawan);
  if (!karyawan) {                                   // VR-01
    tampilPesan("gagal", PESAN.E01);
    return false;
  }

  const sekarang = new Date();
  const tanggal = getTanggalHariIni(sekarang);
  const jam = getJamSekarang(sekarang);

  // Baca ulang tepat sebelum menyimpan (aman bila halaman terbuka di dua tab).
  const records = getRecords();
  const record = findRecord(karyawan.id, tanggal, records);
  if (record) {                                      // VR-02
    tampilPesan("gagal", PESAN.E02(karyawan.nama, record.jamMasuk));
    renderStatus(elSelect.value);
    return false;
  }

  records.push({
    id: karyawan.id + "_" + tanggal,
    idKaryawan: karyawan.id,
    tanggal: tanggal,
    jamMasuk: jam,
    jamPulang: null
  });

  try {
    saveRecords(records);
  } catch (err) {
    console.warn("[Absensi OS] Gagal menyimpan:", err);
    tampilPesan("gagal", PESAN.E05);
    return false;
  }

  tampilPesan("berhasil", PESAN.S01(karyawan.nama, jam));
  renderStatus(elSelect.value);
  return true;
}

/* ---------- FR-04: absen pulang (VR-01, VR-03, VR-04) ---------- */
function absenPulang(idKaryawan) {
  const karyawan = getKaryawan(idKaryawan);
  if (!karyawan) {                                   // VR-01
    tampilPesan("gagal", PESAN.E01);
    return false;
  }

  const sekarang = new Date();
  const tanggal = getTanggalHariIni(sekarang);
  const jam = getJamSekarang(sekarang);

  const records = getRecords();
  const record = findRecord(karyawan.id, tanggal, records);
  if (!record) {                                     // VR-03
    tampilPesan("gagal", PESAN.E03(karyawan.nama));
    renderStatus(elSelect.value);
    return false;
  }
  if (record.jamPulang) {                            // VR-04
    tampilPesan("gagal", PESAN.E04(karyawan.nama, record.jamPulang));
    renderStatus(elSelect.value);
    return false;
  }

  record.jamPulang = jam;

  try {
    saveRecords(records);
  } catch (err) {
    console.warn("[Absensi OS] Gagal menyimpan:", err);
    tampilPesan("gagal", PESAN.E05);
    return false;
  }

  tampilPesan("berhasil", PESAN.S02(karyawan.nama, jam));
  renderStatus(elSelect.value);
  return true;
}

/* ---------- FR-10: jam berjalan + label zona waktu ---------- */
let tanggalTampil = getTanggalHariIni();

function renderZonaWaktu() {
  const karyawan = getKaryawan(elSelect.value);
  const site = karyawan ? getSite(karyawan.siteId) : SITES[0];
  elZona.textContent = site ? site.zonaWaktu : "";
}

function tickJam() {
  const sekarang = new Date();
  elJam.textContent = getJamSekarang(sekarang);
  elTanggal.textContent = formatTanggalPanjang(sekarang);

  // Lewat pukul 00:00: status hari ini berganti ke tanggal baru.
  const hariIni = getTanggalHariIni(sekarang);
  if (hariIni !== tanggalTampil) {
    tanggalTampil = hariIni;
    tampilkanTanggalHeader();
    renderStatus(elSelect.value);
  }
}

/** Jalankan tick tepat di pergantian detik agar jam tidak terlihat melompat. */
function jadwalkanTick() {
  tickJam();
  setTimeout(jadwalkanTick, 1000 - (Date.now() % 1000) + 10);
}

/* ---------- Inisialisasi ---------- */
function initAbsen() {
  isiDropdownKaryawan();
  buatSelectKustom(elSelect);
  tampilkanTanggalHeader();
  renderInfoKaryawan(elSelect.value);
  renderStatus(elSelect.value);
  renderZonaWaktu();
  jadwalkanTick();

  elSelect.addEventListener("change", function () {
    hapusPesan();
    renderInfoKaryawan(elSelect.value);
    renderStatus(elSelect.value);
    renderZonaWaktu();
  });

  btnMasuk.addEventListener("click", function () { absenMasuk(elSelect.value); });
  btnPulang.addEventListener("click", function () { absenPulang(elSelect.value); });

  // Sinkron bila data diubah dari tab lain.
  window.addEventListener("storage", function (e) {
    if (e.key === STORAGE_KEY || e.key === null) renderStatus(elSelect.value);
  });
}

initAbsen();
