/**
 * wilayah.js
 * Sumber data: data.json — riyantowibowo/indonesian-vehicle-license-plate-numbers
 * https://github.com/riyantowibowo/indonesian-vehicle-license-plate-numbers
 *
 * Struktur data.json:
 *   { "<KODE_PREFIX>": ["<Nama Provinsi/Wilayah Gabungan>", { "<HURUF>": "<Nama Sub-Wilayah>" }] }
 *
 * PENTING (sesuai Perpol No. 7 Tahun 2021):
 * Hanya HURUF PERTAMA pada segmen suffix yang menyimpan makna wilayah
 * (kabupaten/kota tempat kendaraan didaftarkan). Huruf ke-2 dan ke-3
 * (jika ada) TIDAK menyimpan informasi lokasi tambahan — itu cuma
 * pembeda urutan registrasi supaya nomor tidak dobel begitu kombinasi
 * angka+huruf pertama sudah penuh terpakai.
 */
import wilayahData from "./data.json";

// Kode prefix yang benar-benar memakai sistem "kode wilayah" seperti ini.
// Plat dinas/diplomatik/militer TIDAK memakai sistem ini, jadi jangan dicek di sini.
const TIPE_PLAT_YANG_PUNYA_KODE_WILAYAH = new Set([
  "publik",
  "pejabat_pemerintah_kabupaten_kota",
]);

export function bisaDicekWilayah(tipePlat) {
  return TIPE_PLAT_YANG_PUNYA_KODE_WILAYAH.has(tipePlat);
}

/**
 * @param {string} prefixCode  Kode wilayah depan, contoh "B", "BK", "AA"
 * @param {string|null} suffixCode  Huruf belakang plat, contoh "BUL"
 * @returns {{
 *   provinsiUtama: string,
 *   subWilayah: string|null,
 *   hurufPenentu: string|null,
 *   hurufSisa: string,
 * } | null}
 */
export function getWilayahDetail(prefixCode, suffixCode) {
  const entry = wilayahData[prefixCode];
  if (!entry) return null;

  const [provinsiUtama, subWilayahMap] = entry;

  let subWilayah = null;
  let hurufPenentu = null;
  let hurufSisa = "";

  if (suffixCode) {
    hurufPenentu = suffixCode.charAt(0);
    hurufSisa = suffixCode.slice(1);
    subWilayah = subWilayahMap[hurufPenentu] || null;
  }

  return { provinsiUtama, subWilayah, hurufPenentu, hurufSisa };
}

// Semua kode prefix yang valid di data.json, dipakai untuk memecah
// input yang cuma huruf (tanpa nomor polisi sama sekali).
const PREFIX_SET = new Set(Object.keys(wilayahData));

/**
 * Pecah string huruf-saja (tanpa angka) jadi { prefixCode, suffixCode }.
 * Dipakai saat user cuma mau tahu arti kode, contoh: "B" atau "WAS",
 * tanpa perlu ngisi nomor polisi.
 *
 * Strategi: cocokkan kode wilayah 2 huruf dulu (lebih spesifik & lebih
 * panjang), baru fallback ke 1 huruf -- "longest match", sama seperti
 * dipakai untuk baca plat asli (kode wilayah Indonesia memang didesain
 * supaya tidak tabrakan selama dicek dari yang terpanjang duluan).
 *
 * @param {string} lettersOnly
 * @returns {{ prefixCode: string, suffixCode: string|null } | null}
 */
export function splitKodeWilayah(lettersOnly) {
  const clean = lettersOnly.toUpperCase().replace(/[^A-Z]/g, "");
  if (!clean) return null;

  const dua = clean.slice(0, 2);
  const satu = clean.slice(0, 1);

  let prefixCode;
  if (clean.length >= 2 && PREFIX_SET.has(dua)) {
    prefixCode = dua;
  } else if (PREFIX_SET.has(satu)) {
    prefixCode = satu;
  } else {
    return null; // Awalan tidak cocok dengan kode wilayah manapun
  }

  const suffixCode = clean.slice(prefixCode.length) || null;
  return { prefixCode, suffixCode };
}
