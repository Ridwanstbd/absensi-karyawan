/* karyawan.js — Halaman Data Karyawan (karyawan.html)
   FR-01 tabel data karyawan · FR-08 filter site */

const elFilterSite = document.getElementById("filterSite");
const elTbody = document.getElementById("tbodyKaryawan");
const elJumlah = document.getElementById("jumlahKaryawan");

function renderTabelKaryawan(siteId) {
  const daftar = urutkanKaryawan(KARYAWAN.filter(function (k) {
    return !siteId || k.siteId === siteId;
  }));

  const fragmen = document.createDocumentFragment();
  daftar.forEach(function (k, i) {
    const site = getSite(k.siteId);
    const tr = document.createElement("tr");

    tr.appendChild(buatEl("td", "col-no", String(i + 1)));
    tr.appendChild(buatEl("td", "td-mono", k.id));

    const tdNama = document.createElement("td");
    tdNama.appendChild(buatSelNama(k.nama));
    tr.appendChild(tdNama);

    const tdSite = document.createElement("td");
    tdSite.appendChild(buatEl("span", "td-strong", site ? site.nama : "-"));
    if (site) tdSite.appendChild(buatEl("span", "td-sub", site.kota));
    tr.appendChild(tdSite);

    const tdZona = document.createElement("td");
    tdZona.appendChild(buatEl("span", "badge badge-info", site ? site.zonaWaktu : "-"));
    tr.appendChild(tdZona);

    fragmen.appendChild(tr);
  });

  kosongkan(elTbody);
  elTbody.appendChild(fragmen);
  elJumlah.textContent = String(daftar.length);
}

function initKaryawan() {
  tampilkanTanggalHeader();
  isiDropdownSite(elFilterSite);
  buatSelectKustom(elFilterSite);
  renderTabelKaryawan(elFilterSite.value);
  elFilterSite.addEventListener("change", function () {
    renderTabelKaryawan(elFilterSite.value);
  });
}

initKaryawan();
