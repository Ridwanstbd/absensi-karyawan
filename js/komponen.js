/* komponen.js — Dropdown (select) dan pemilih tanggal kustom bergaya DESIGN.md.

   Mengapa kustom? <select> dan <input type="date"> bawaan hanya bisa diberi gaya saat
   tertutup; daftar pilihan & kalender yang muncul adalah popup sistem operasi.

   Pola "progressive enhancement": elemen asli tetap ada (disembunyikan) dan tetap menjadi
   sumber nilai + event "change". Jadi absen.js / karyawan.js / rekap.js cukup membaca
   el.value dan mendengarkan "change" seperti biasa. Mengubah el.value lewat kode
   (mis. tombol Reset Filter) otomatis memperbarui tampilan komponen.

   Aksesibilitas mengikuti WAI-ARIA Authoring Practices:
   - "Select-Only Combobox" untuk dropdown
   - "Date Picker Dialog" untuk kalender
   Semua teks ditulis lewat textContent (NFR-08). */

const NAMA_HARI_KALENDER = [
  { pendek: "Sen", panjang: "Senin" },
  { pendek: "Sel", panjang: "Selasa" },
  { pendek: "Rab", panjang: "Rabu" },
  { pendek: "Kam", panjang: "Kamis" },
  { pendek: "Jum", panjang: "Jumat" },
  { pendek: "Sab", panjang: "Sabtu" },
  { pendek: "Min", panjang: "Minggu" }
];

let nomorKomponen = 0;
/** Popover yang sedang terbuka: { wrap, tutup, popover, jangkar, label? }. Hanya satu yang boleh terbuka. */
let popoverAktif = null;

function idUnik(awalan) {
  nomorKomponen++;
  return awalan + "-" + nomorKomponen;
}

/* ---------- Helper umum ---------- */

/** Jalankan setelahUbah() setiap kali el.value diubah lewat kode. */
function pantauNilai(el, setelahUbah) {
  const asli = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value");
  Object.defineProperty(el, "value", {
    configurable: true,
    get: function () { return asli.get.call(this); },
    set: function (nilai) {
      asli.set.call(this, nilai);
      setelahUbah();
    }
  });
}

/** Salin atribut (mis. aria-invalid untuk pesan E-06) dari elemen asli ke pemicu kustom. */
function cerminkanAtribut(asal, tujuan, nama) {
  function salin() {
    const nilai = asal.getAttribute(nama);
    if (nilai === null) tujuan.removeAttribute(nama);
    else tujuan.setAttribute(nama, nilai);
  }
  salin();
  new MutationObserver(salin).observe(asal, { attributes: true, attributeFilter: [nama] });
}

/** Pindahkan <label for> ke pemicu kustom. Elemen non-labelable (div) difokuskan lewat klik. */
function hubungkanLabel(asli, pemicu, bisaDilabeli) {
  const label = asli.id ? document.querySelector('label[for="' + asli.id + '"]') : null;
  if (!label) return null;
  if (!label.id) label.id = asli.id + "-label";
  if (bisaDilabeli) {
    label.htmlFor = pemicu.id;
  } else {
    label.removeAttribute("for");
    label.addEventListener("click", function () { pemicu.focus(); });
  }
  return label;
}

/** Bungkus elemen asli dengan .field-control dan sembunyikan. */
function bungkusAsli(asli) {
  const wrap = buatEl("div", "field-control");
  asli.parentNode.insertBefore(wrap, asli);
  wrap.appendChild(asli);
  asli.hidden = true;
  asli.tabIndex = -1;
  return wrap;
}

/** Tinggi bar yang menempel di atas layar (nav ponsel / header desktop). */
function tinggiPenghalangAtas() {
  let bawah = 0;
  document.querySelectorAll(".sidebar, .topbar").forEach(function (el) {
    if (getComputedStyle(el).position === "sticky") {
      bawah = Math.max(bawah, el.getBoundingClientRect().bottom);
    }
  });
  return bawah;
}

/** Buka ke atas HANYA jika di bawah tidak muat dan di atas muat penuh (tidak boleh
    tertutup nav/header sticky). Jika tidak muat di keduanya, buka ke bawah lalu gulir
    halaman. Rata kanan jika keluar layar. */
function posisikanPopover(popover, jangkar, gulir) {
  popover.classList.remove("is-up", "is-right");
  const a = jangkar.getBoundingClientRect();
  const p = popover.getBoundingClientRect();
  const muatBawah = window.innerHeight - a.bottom >= p.height + 16;
  const muatAtas = a.top - tinggiPenghalangAtas() >= p.height + 16;
  if (!muatBawah && muatAtas) popover.classList.add("is-up");
  if (p.right > document.documentElement.clientWidth - 8) popover.classList.add("is-right");
  if (gulir !== false) popover.scrollIntoView({ block: "nearest" });
}

function tampilkanPopover(popover, jangkar, entri) {
  if (popoverAktif && popoverAktif.wrap !== entri.wrap) popoverAktif.tutup(false);
  popoverAktif = entri;
  // Kartu kaca membentuk stacking context sendiri; naikkan agar popover tidak tertutup kartu berikutnya.
  const kartu = jangkar.closest(".glass-card");
  if (kartu) kartu.classList.add("has-popover");
  popover.hidden = false;
  // Ukur & gulir tanpa transform animasi popIn (kalau tidak, ukurannya meleset beberapa px),
  // lalu kembalikan animasi sehingga tetap diputar dari awal.
  popover.style.animation = "none";
  posisikanPopover(popover, jangkar);
  popover.style.animation = "";
}

function sembunyikanPopover(popover, jangkar) {
  popover.hidden = true;
  popover.classList.remove("is-up", "is-right");
  const kartu = jangkar.closest(".glass-card");
  if (kartu && !kartu.querySelector(".popover:not([hidden])")) kartu.classList.remove("has-popover");
  if (popoverAktif && popoverAktif.wrap.contains(jangkar)) popoverAktif = null;
}

// Klik/tap di luar komponen menutup popover. Label milik komponen (entri.label) dianggap
// "di dalam": klik label pemilih tanggal menekan pemicunya, yang sudah membuka/menutup sendiri.
document.addEventListener("pointerdown", function (e) {
  if (!popoverAktif) return;
  const label = popoverAktif.label;
  if (popoverAktif.wrap.contains(e.target) || (label && label.contains(e.target))) return;
  popoverAktif.tutup(false);
}, true);

// Ukuran layar berubah (rotasi ponsel, jendela diperkecil): hitung ulang arah buka tanpa menggulir.
window.addEventListener("resize", function () {
  if (popoverAktif) posisikanPopover(popoverAktif.popover, popoverAktif.jangkar, false);
});

/** Tutup popover saat fokus pindah ke luar komponen (Tab / Shift+Tab).
    Fokus yang pindah ke elemen pembungkus (mis. <main tabindex="-1">) diabaikan: Safari
    memindahkan fokus klik ke sana, bukan ke tombol. Klik di luar sudah ditangani pointerdown. */
function tutupSaatFokusKeluar(wrap, apakahTerbuka, tutup) {
  wrap.addEventListener("focusout", function (e) {
    const rt = e.relatedTarget;
    if (apakahTerbuka() && rt && !wrap.contains(rt) && !rt.contains(wrap)) tutup(false);
  });
}

/* ============================================================
   Dropdown kustom (Select-Only Combobox)
   ============================================================ */

function buatSelectKustom(asli) {
  const wrap = bungkusAsli(asli);

  const pemicu = buatEl("div", asli.className + " select-trigger");
  pemicu.id = idUnik("combobox");
  pemicu.tabIndex = 0;
  pemicu.setAttribute("role", "combobox");
  pemicu.setAttribute("aria-haspopup", "listbox");
  pemicu.setAttribute("aria-expanded", "false");
  const nilaiEl = buatEl("span", "select-value");
  pemicu.appendChild(nilaiEl);
  pemicu.appendChild(buatIkon("chevron-down", "select-chevron"));
  wrap.appendChild(pemicu);

  const daftar = buatEl("div", "popover listbox");
  daftar.id = idUnik("listbox");
  daftar.setAttribute("role", "listbox");
  daftar.tabIndex = -1;
  daftar.hidden = true;
  wrap.appendChild(daftar);
  pemicu.setAttribute("aria-controls", daftar.id);

  const label = hubungkanLabel(asli, pemicu, false);
  if (label) {
    pemicu.setAttribute("aria-labelledby", label.id);
    daftar.setAttribute("aria-labelledby", label.id);
  }

  // Bangun opsi dari <option>/<optgroup> asli. Urutan sama dengan asli.selectedIndex.
  const opsi = [];
  function tambahOpsi(optionAsli, induk) {
    const el = buatEl("div", "listbox-option");
    el.id = idUnik("opsi");
    el.setAttribute("role", "option");
    el.setAttribute("aria-selected", "false");
    el.dataset.indeks = String(opsi.length);
    el.appendChild(buatEl("span", "listbox-text", optionAsli.textContent));
    el.appendChild(buatIkon("check", "listbox-check"));
    if (optionAsli.value === "" && asli.hasAttribute("data-placeholder")) el.classList.add("is-placeholder");
    opsi.push({ el: el, teks: optionAsli.textContent });
    induk.appendChild(el);
  }
  Array.prototype.forEach.call(asli.children, function (anak) {
    if (anak.tagName === "OPTGROUP") {
      const grup = buatEl("div", "listbox-group");
      grup.setAttribute("role", "group");
      const judul = buatEl("div", "listbox-group-label section-label", anak.label);
      judul.id = idUnik("grup");
      judul.setAttribute("role", "presentation");
      grup.setAttribute("aria-labelledby", judul.id);
      grup.appendChild(judul);
      Array.prototype.forEach.call(anak.children, function (o) { tambahOpsi(o, grup); });
      daftar.appendChild(grup);
    } else if (anak.tagName === "OPTION") {
      tambahOpsi(anak, daftar);
    }
  });

  let terbuka = false;
  let indeksAktif = -1;
  let teksKetik = "";
  let timerKetik = null;

  function sinkron() {
    const i = asli.selectedIndex;
    const terpilih = opsi[i];
    nilaiEl.textContent = terpilih ? terpilih.teks : "";
    pemicu.classList.toggle("is-placeholder", Boolean(terpilih) && terpilih.el.classList.contains("is-placeholder"));
    opsi.forEach(function (o, j) { o.el.setAttribute("aria-selected", j === i ? "true" : "false"); });
  }

  function gulirKe(el) {
    const atas = el.offsetTop;
    const bawah = atas + el.offsetHeight;
    if (atas < daftar.scrollTop) daftar.scrollTop = atas - 6;
    else if (bawah > daftar.scrollTop + daftar.clientHeight) daftar.scrollTop = bawah - daftar.clientHeight + 6;
  }

  function aturAktif(i, gulir) {
    if (i < 0 || i >= opsi.length) return;
    if (indeksAktif >= 0) opsi[indeksAktif].el.classList.remove("is-active");
    indeksAktif = i;
    opsi[i].el.classList.add("is-active");
    pemicu.setAttribute("aria-activedescendant", opsi[i].el.id);
    if (gulir !== false) gulirKe(opsi[i].el);
  }

  function buka() {
    if (terbuka) return;
    terbuka = true;
    pemicu.setAttribute("aria-expanded", "true");
    tampilkanPopover(daftar, pemicu, { wrap: wrap, tutup: tutup, popover: daftar, jangkar: pemicu });
    aturAktif(Math.max(0, asli.selectedIndex));
  }

  function tutup(kembalikanFokus) {
    if (!terbuka) return;
    terbuka = false;
    pemicu.setAttribute("aria-expanded", "false");
    pemicu.removeAttribute("aria-activedescendant");
    if (indeksAktif >= 0) opsi[indeksAktif].el.classList.remove("is-active");
    indeksAktif = -1;
    sembunyikanPopover(daftar, pemicu);
    if (kembalikanFokus) pemicu.focus();
  }

  function pilih(i, kembalikanFokus) {
    if (i < 0 || i >= opsi.length) return;
    const berubah = asli.selectedIndex !== i;
    asli.selectedIndex = i;
    sinkron();
    tutup(kembalikanFokus !== false);
    if (berubah) asli.dispatchEvent(new Event("change", { bubbles: true }));
  }

  /** Cocok jika teks atau salah satu katanya diawali teks ketikan ("and" -> "OS-001 - Andi"). */
  function cocokKetik(teks, cari) {
    const t = teks.toLowerCase();
    return t.indexOf(cari) === 0 || t.indexOf(" " + cari) !== -1 || t.indexOf("-" + cari) !== -1;
  }

  function cariKetik(huruf) {
    teksKetik += huruf.toLowerCase();
    clearTimeout(timerKetik);
    timerKetik = setTimeout(function () { teksKetik = ""; }, 700);
    // Huruf yang sama diketik berulang -> berpindah di antara opsi berawalan huruf itu.
    const hurufSama = teksKetik.split("").every(function (c) { return c === teksKetik[0]; });
    const cari = hurufSama ? teksKetik[0] : teksKetik;
    const mulai = cari.length === 1 ? indeksAktif + 1 : Math.max(indeksAktif, 0);
    for (let n = 0; n < opsi.length; n++) {
      const i = (mulai + n) % opsi.length;
      if (cocokKetik(opsi[i].teks, cari)) {
        aturAktif(i);
        return;
      }
    }
  }

  function karakterKetik(e) {
    return e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
  }

  pemicu.addEventListener("click", function () {
    if (terbuka) tutup(true);
    else buka();
  });

  // Keydown di wrap: berlaku baik fokus di pemicu maupun di daftar (setelah klik scrollbar).
  wrap.addEventListener("keydown", function (e) {
    const k = e.key;
    if (!terbuka) {
      if (e.target !== pemicu) return;
      if (k === "ArrowDown" || k === "ArrowUp" || k === "Enter" || k === " ") {
        e.preventDefault();
        buka();
      } else if (k === "Home" || k === "End") {
        e.preventDefault();
        buka();
        aturAktif(k === "Home" ? 0 : opsi.length - 1);
      } else if (karakterKetik(e)) {
        e.preventDefault();
        buka();
        cariKetik(k);
      }
      return;
    }

    switch (k) {
      case "ArrowDown":
        e.preventDefault();
        aturAktif(Math.min(indeksAktif + 1, opsi.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        if (e.altKey) pilih(indeksAktif);
        else aturAktif(Math.max(indeksAktif - 1, 0));
        break;
      case "Home":
        e.preventDefault();
        aturAktif(0);
        break;
      case "End":
        e.preventDefault();
        aturAktif(opsi.length - 1);
        break;
      case "PageDown":
        e.preventDefault();
        aturAktif(Math.min(indeksAktif + 10, opsi.length - 1));
        break;
      case "PageUp":
        e.preventDefault();
        aturAktif(Math.max(indeksAktif - 10, 0));
        break;
      case "Enter":
        e.preventDefault();
        pilih(indeksAktif);
        break;
      case " ":
        e.preventDefault();
        if (teksKetik) cariKetik(" ");
        else pilih(indeksAktif);
        break;
      case "Escape":
        e.preventDefault();
        e.stopPropagation();
        tutup(true);
        break;
      case "Tab":
        // APG: Tab memilih opsi yang sedang disorot lalu fokus berpindah seperti biasa.
        if (indeksAktif >= 0) pilih(indeksAktif, false);
        else tutup(false);
        break;
      default:
        if (karakterKetik(e)) {
          e.preventDefault();
          cariKetik(k);
        }
    }
  });

  daftar.addEventListener("click", function (e) {
    const el = e.target.closest(".listbox-option");
    if (el) pilih(Number(el.dataset.indeks));
  });

  daftar.addEventListener("mousemove", function (e) {
    const el = e.target.closest(".listbox-option");
    if (el && Number(el.dataset.indeks) !== indeksAktif) aturAktif(Number(el.dataset.indeks), false);
  });

  tutupSaatFokusKeluar(wrap, function () { return terbuka; }, tutup);

  pantauNilai(asli, sinkron);
  asli.addEventListener("change", sinkron);
  cerminkanAtribut(asli, pemicu, "aria-invalid");
  sinkron();

  return { buka: buka, tutup: tutup, sinkron: sinkron };
}

/* ============================================================
   Pemilih tanggal kustom (Date Picker Dialog)
   Nilai tetap disimpan di <input type="date"> asli dalam format YYYY-MM-DD.
   ============================================================ */

function tambahHari(d, n) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

/** Geser bulan; tanggal dibatasi ke akhir bulan (31 Jan + 1 bulan -> 28/29 Feb). */
function tambahBulan(d, n) {
  const awalBulan = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const hariTerakhir = new Date(awalBulan.getFullYear(), awalBulan.getMonth() + 1, 0).getDate();
  return new Date(awalBulan.getFullYear(), awalBulan.getMonth(), Math.min(d.getDate(), hariTerakhir));
}

/** Indeks hari dengan Senin = 0 ... Minggu = 6. */
function indeksHariSenin(d) {
  return (d.getDay() + 6) % 7;
}

/** Tahun yang didukung: 4 digit, sesuai format nilai YYYY-MM-DD. */
function tahunDidukung(d) {
  return d.getFullYear() >= 1000 && d.getFullYear() <= 9999;
}

/** <button> dengan tabindex eksplisit. Safari (macOS/iOS) tidak memfokuskan <button> saat
    diklik kecuali tabindex-nya ditulis eksplisit; tanpa ini fokus lari ke luar kalender. */
function buatTombol(kelas, teks) {
  const tombol = buatEl("button", kelas, teks);
  tombol.type = "button";
  tombol.tabIndex = 0;
  return tombol;
}

function buatTombolIkon(ikon, labelAria) {
  const tombol = buatTombol("cal-nav");
  tombol.setAttribute("aria-label", labelAria);
  tombol.appendChild(buatIkon(ikon));
  return tombol;
}

function buatDatePicker(asli) {
  const wrap = bungkusAsli(asli);

  const pemicu = buatTombol("input date-trigger");
  pemicu.id = idUnik("tanggal");
  pemicu.setAttribute("aria-haspopup", "dialog");
  pemicu.setAttribute("aria-expanded", "false");
  const nilaiEl = buatEl("span", "date-value");
  nilaiEl.id = idUnik("nilai-tanggal");
  pemicu.appendChild(nilaiEl);
  pemicu.appendChild(buatIkon("calendar", "date-icon"));
  wrap.appendChild(pemicu);

  const label = hubungkanLabel(asli, pemicu, true);
  if (label) pemicu.setAttribute("aria-labelledby", label.id + " " + nilaiEl.id);

  // --- Dialog kalender ---
  const dialog = buatEl("div", "popover calendar");
  dialog.id = idUnik("kalender");
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-label", "Kalender" + (label ? " " + label.textContent.trim() : ""));
  dialog.hidden = true;
  pemicu.setAttribute("aria-controls", dialog.id);

  const kepala = buatEl("div", "cal-head");
  const tombolSebelum = buatTombolIkon("chevron-left", "Bulan sebelumnya");
  const judul = buatEl("p", "cal-title");
  judul.id = idUnik("judul-kalender");
  judul.setAttribute("aria-live", "polite");
  const tombolSesudah = buatTombolIkon("chevron-right", "Bulan berikutnya");
  kepala.appendChild(tombolSebelum);
  kepala.appendChild(judul);
  kepala.appendChild(tombolSesudah);
  dialog.appendChild(kepala);

  const tabel = buatEl("table", "cal-grid");
  tabel.setAttribute("role", "grid");
  tabel.setAttribute("aria-labelledby", judul.id);
  const thead = document.createElement("thead");
  const barisHari = document.createElement("tr");
  NAMA_HARI_KALENDER.forEach(function (h) {
    const th = buatEl("th", null, h.pendek);
    th.scope = "col";
    th.abbr = h.panjang;
    barisHari.appendChild(th);
  });
  thead.appendChild(barisHari);
  const tbody = document.createElement("tbody");
  tabel.appendChild(thead);
  tabel.appendChild(tbody);
  dialog.appendChild(tabel);

  const kaki = buatEl("div", "cal-foot");
  const tombolHariIni = buatTombol("btn btn-ghost", "Hari ini");
  const tombolHapus = buatTombol("btn btn-ghost", "Hapus");
  kaki.appendChild(tombolHariIni);
  kaki.appendChild(tombolHapus);
  dialog.appendChild(kaki);
  wrap.appendChild(dialog);

  let terbuka = false;
  let tahun = 0;
  let bulan = 0;
  let fokus = new Date(); // tanggal yang memegang tabindex=0 (roving tabindex)

  function render() {
    judul.textContent = NAMA_BULAN[bulan] + " " + tahun;
    const terpilih = asli.value;
    const hariIni = getTanggalHariIni();
    const kunciFokus = getTanggalHariIni(fokus);
    const geser = indeksHariSenin(new Date(tahun, bulan, 1));
    const jumlahHari = new Date(tahun, bulan + 1, 0).getDate();

    const fragmen = document.createDocumentFragment();
    let tgl = 1 - geser;
    for (let baris = 0; baris < 6; baris++) { // selalu 6 baris agar tinggi kalender stabil
      const tr = document.createElement("tr");
      for (let kolom = 0; kolom < 7; kolom++) {
        const td = document.createElement("td");
        if (tgl >= 1 && tgl <= jumlahHari) {
          const d = new Date(tahun, bulan, tgl);
          const kunci = getTanggalHariIni(d);
          const tombol = buatEl("button", "cal-day", String(tgl));
          tombol.type = "button";
          tombol.dataset.tanggal = kunci;
          // Status "terpilih" ditulis di label tombol: aria-selected di <td> tidak dibacakan
          // karena fokus berada di tombol.
          tombol.setAttribute("aria-label", formatTanggalPanjang(d) + (kunci === terpilih ? ", terpilih" : ""));
          tombol.tabIndex = kunci === kunciFokus ? 0 : -1;
          if (kunci === hariIni) {
            tombol.classList.add("is-today");
            tombol.setAttribute("aria-current", "date");
          }
          if (kunci === terpilih) tombol.classList.add("is-selected");
          td.setAttribute("aria-selected", kunci === terpilih ? "true" : "false");
          td.appendChild(tombol);
        }
        tr.appendChild(td);
        tgl++;
      }
      fragmen.appendChild(tr);
    }
    kosongkan(tbody);
    tbody.appendChild(fragmen);
  }

  function fokusHari() {
    const tombol = tbody.querySelector('.cal-day[tabindex="0"]');
    if (tombol) tombol.focus({ preventScroll: true });
  }

  function aturFokus(d, pindahkanFokus) {
    if (!tahunDidukung(d)) return;
    fokus = d;
    tahun = d.getFullYear();
    bulan = d.getMonth();
    render();
    if (pindahkanFokus) fokusHari();
  }

  function sinkron() {
    const d = parseTanggal(asli.value);
    nilaiEl.textContent = d ? formatTanggalSedang(d) : "Pilih tanggal";
    pemicu.classList.toggle("is-placeholder", !d);
    if (terbuka) render();
  }

  function buka() {
    if (terbuka) return;
    terbuka = true;
    const nilai = parseTanggal(asli.value);
    aturFokus(nilai && tahunDidukung(nilai) ? nilai : parseTanggal(getTanggalHariIni()), false);
    pemicu.setAttribute("aria-expanded", "true");
    tampilkanPopover(dialog, pemicu, { wrap: wrap, tutup: tutup, popover: dialog, jangkar: pemicu, label: label });
    fokusHari();
  }

  function tutup(kembalikanFokus) {
    if (!terbuka) return;
    terbuka = false;
    pemicu.setAttribute("aria-expanded", "false");
    sembunyikanPopover(dialog, pemicu);
    if (kembalikanFokus) pemicu.focus();
  }

  function pilih(nilai) {
    const berubah = asli.value !== nilai;
    asli.value = nilai;
    tutup(true);
    if (berubah) asli.dispatchEvent(new Event("change", { bubbles: true }));
  }

  pemicu.addEventListener("click", function () {
    if (terbuka) tutup(true);
    else buka();
  });

  pemicu.addEventListener("keydown", function (e) {
    if (!terbuka && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      buka();
    }
  });

  tombolSebelum.addEventListener("click", function () { aturFokus(tambahBulan(fokus, -1), false); });
  tombolSesudah.addEventListener("click", function () { aturFokus(tambahBulan(fokus, 1), false); });
  tombolHariIni.addEventListener("click", function () { pilih(getTanggalHariIni()); });
  tombolHapus.addEventListener("click", function () { pilih(""); });

  tbody.addEventListener("click", function (e) {
    const tombol = e.target.closest(".cal-day");
    if (tombol) pilih(tombol.dataset.tanggal);
  });

  tbody.addEventListener("keydown", function (e) {
    const tombol = e.target.closest(".cal-day");
    if (!tombol) return;
    const d = parseTanggal(tombol.dataset.tanggal);
    let tujuan;
    switch (e.key) {
      case "ArrowLeft": tujuan = tambahHari(d, -1); break;
      case "ArrowRight": tujuan = tambahHari(d, 1); break;
      case "ArrowUp": tujuan = tambahHari(d, -7); break;
      case "ArrowDown": tujuan = tambahHari(d, 7); break;
      case "Home": tujuan = tambahHari(d, -indeksHariSenin(d)); break;
      case "End": tujuan = tambahHari(d, 6 - indeksHariSenin(d)); break;
      case "PageUp": tujuan = tambahBulan(d, e.shiftKey ? -12 : -1); break;
      case "PageDown": tujuan = tambahBulan(d, e.shiftKey ? 12 : 1); break;
      default: return; // Enter/Spasi ditangani "click" bawaan <button>
    }
    e.preventDefault();
    aturFokus(tujuan, true);
  });

  // Escape di wrap (bukan hanya di dialog): juga berlaku saat fokus kembali ke pemicu lewat Shift+Tab.
  wrap.addEventListener("keydown", function (e) {
    if (terbuka && e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      tutup(true);
    }
  });

  // Klik area kosong kalender jangan sampai memindahkan fokus ke <body>.
  dialog.addEventListener("mousedown", function (e) {
    if (!e.target.closest("button")) e.preventDefault();
  });

  tutupSaatFokusKeluar(wrap, function () { return terbuka; }, tutup);

  pantauNilai(asli, sinkron);
  asli.addEventListener("change", sinkron);
  cerminkanAtribut(asli, pemicu, "aria-invalid");
  cerminkanAtribut(asli, pemicu, "aria-describedby");
  sinkron();

  return { buka: buka, tutup: tutup, sinkron: sinkron };
}
