/* storage.js — Baca/tulis record absensi di localStorage (SRS 6.2).
   Key: "absensi_os_records" · Value: JSON array
   { id, idKaryawan, tanggal: "YYYY-MM-DD", jamMasuk: "HH:mm:ss", jamPulang: "HH:mm:ss" | null } */

const STORAGE_KEY = "absensi_os_records";

/** Rapikan satu record; kembalikan null jika bentuknya tidak valid. */
function normalisasiRecord(r) {
  if (!r || typeof r !== "object") return null;
  if (typeof r.idKaryawan !== "string" || !r.idKaryawan) return null;
  if (typeof r.tanggal !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(r.tanggal)) return null;
  if (typeof r.jamMasuk !== "string" || !r.jamMasuk) return null;
  return {
    id: r.idKaryawan + "_" + r.tanggal,
    idKaryawan: r.idKaryawan,
    tanggal: r.tanggal,
    jamMasuk: r.jamMasuk,
    jamPulang: typeof r.jamPulang === "string" && r.jamPulang ? r.jamPulang : null
  };
}

/** Baca semua record. Data kosong/rusak dianggap [] dan diberi peringatan di konsol (NFR-05). */
function getRecords() {
  let mentah;
  try {
    mentah = localStorage.getItem(STORAGE_KEY);
  } catch (err) {
    console.warn("[Absensi OS] localStorage tidak dapat dibaca:", err);
    return [];
  }
  if (!mentah) return [];

  try {
    const data = JSON.parse(mentah);
    if (!Array.isArray(data)) throw new Error("data bukan array");
    const records = data.map(normalisasiRecord).filter(Boolean);
    if (records.length !== data.length) {
      console.warn("[Absensi OS] " + (data.length - records.length) + " record tidak valid diabaikan.");
    }
    return records;
  } catch (err) {
    console.warn("[Absensi OS] Data absensi di localStorage rusak, dianggap kosong.", err);
    return [];
  }
}

/** Tulis semua record. Melempar error jika gagal (ditangani pemanggil sebagai E-05). */
function saveRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

/** Cari record (idKaryawan, tanggal). Parameter records opsional agar tidak membaca ulang. */
function findRecord(idKaryawan, tanggal, records) {
  const daftar = records || getRecords();
  return daftar.find(function (r) {
    return r.idKaryawan === idKaryawan && r.tanggal === tanggal;
  }) || null;
}
