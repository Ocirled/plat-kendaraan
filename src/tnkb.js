/**
 * tnkb.js
 * Diadaptasi dari library "tnkb" oleh Hisam Fahri (MIT License)
 * https://github.com/hisamafahri/tnkb
 *
 * Diporting dari TypeScript ke plain JavaScript supaya bisa langsung
 * dipakai di project Vite (vanilla JS + Tailwind) tanpa perlu setup
 * TypeScript. Logic parsing TIDAK diubah, hanya syntax & type annotation
 * yang dihilangkan.
 *
 * Referensi resmi: Peraturan Kepolisian RI No. 7 Tahun 2021 tentang
 * Registrasi dan Identifikasi Kendaraan Bermotor.
 *
 * Fungsi ini menghasilkan: tipe plat (publik/dinas/diplomatik/dst),
 * tipe kendaraan (berdasarkan RANGE NOMOR REGISTRASI, bukan dari huruf
 * suffix), serta provinsi/region versi tnkb (lebih kasar/general
 * dibanding data.json riyantowibowo).
 */

// Kode wilayah versi tnkb — cakupannya per-provinsi/kota besar, LEBIH KASAR
// dibanding data.json (yang punya breakdown sampai level kabupaten/kota
// dari huruf pertama suffix). Dipakai di sini untuk validasi kode wilayah
// dan sebagai pembanding, bukan sumber utama nama sub-wilayah.
export const regionCodes = [
  { code: "BL", province: "Aceh", region: "Aceh" },
  { code: "BK", province: "Sumatera Utara", region: "Medan" },
  { code: "BB", province: "Sumatera Utara", region: "Tapanuli" },
  { code: "BA", province: "Sumatera Barat", region: "Padang" },
  { code: "BM", province: "Riau", region: "Pekanbaru" },
  { code: "BP", province: "Kepulauan Riau", region: "Batam, Tanjung Pinang" },
  { code: "BH", province: "Jambi", region: "Jambi" },
  { code: "BG", province: "Sumatera Selatan", region: "Palembang" },
  { code: "BD", province: "Bengkulu", region: "Bengkulu" },
  { code: "BE", province: "Lampung", region: "Bandar Lampung" },
  { code: "BN", province: "Kepulauan Bangka Belitung", region: "Pangkal Pinang" },
  { code: "B", province: "DKI Jakarta", region: "Jakarta, Bekasi, Depok, Tangerang, Tangerang Selatan" },
  { code: "D", province: "Jawa Barat", region: "Bandung" },
  { code: "F", province: "Jawa Barat", region: "Bogor" },
  { code: "E", province: "Jawa Barat", region: "Cirebon" },
  { code: "Z", province: "Jawa Barat", region: "Garut" },
  { code: "T", province: "Jawa Barat", region: "Purwakarta, Subang, Karawang" },
  { code: "A", province: "Banten", region: "Banten" },
  { code: "K", province: "Jawa Tengah", region: "Pati" },
  { code: "R", province: "Jawa Tengah", region: "Banyumas" },
  { code: "G", province: "Jawa Tengah", region: "Brebes, Pemalang, Tegal" },
  { code: "H", province: "Jawa Tengah", region: "Semarang" },
  { code: "AA", province: "Jawa Tengah", region: "Magelang, Temanggung, Wonosobo" },
  { code: "AD", province: "Jawa Tengah", region: "Solo" },
  { code: "AB", province: "DI Yogyakarta", region: "Yogyakarta" },
  { code: "L", province: "Jawa Timur", region: "Surabaya" },
  { code: "N", province: "Jawa Timur", region: "Malang" },
  { code: "M", province: "Jawa Timur", region: "Madura" },
  { code: "S", province: "Jawa Timur", region: "Bojonegoro, Tuban" },
  { code: "W", province: "Jawa Timur", region: "Gresik, Sidoarjo" },
  { code: "P", province: "Jawa Timur", region: "Jember, Banyuwangi, Bondowoso" },
  { code: "AG", province: "Jawa Timur", region: "Kediri" },
  { code: "AE", province: "Jawa Timur", region: "Madiun" },
  { code: "DK", province: "Bali", region: "Bali" },
  { code: "DR", province: "Nusa Tenggara Barat", region: "Lombok" },
  { code: "EA", province: "Nusa Tenggara Barat", region: "Sumbawa" },
  { code: "DH", province: "Nusa Tenggara Timur", region: "Kupang" },
  { code: "EB", province: "Nusa Tenggara Timur", region: "Flores" },
  { code: "KB", province: "Kalimantan Barat", region: "Pontianak" },
  { code: "KH", province: "Kalimantan Tengah", region: "Palangkaraya" },
  { code: "DA", province: "Kalimantan Selatan", region: "Banjarmasin" },
  { code: "KT", province: "Kalimantan Timur", region: "Samarinda" },
  { code: "KU", province: "Kalimantan Utara", region: "Tanjung Selor" },
  { code: "DB", province: "Sulawesi Utara", region: "Manado" },
  { code: "DN", province: "Sulawesi Tengah", region: "Palu" },
  { code: "DD", province: "Sulawesi Selatan", region: "Makassar" },
  { code: "DP", province: "Sulawesi Selatan", region: "Sulawesi Selatan bagian selatan" },
  { code: "DW", province: "Sulawesi Selatan", region: "Sulawesi Selatan bagian utara" },
  { code: "DT", province: "Sulawesi Tenggara", region: "Kendari" },
  { code: "DM", province: "Gorontalo", region: "Gorontalo" },
  { code: "DC", province: "Sulawesi Barat", region: "Mamuju" },
  { code: "DE", province: "Maluku", region: "Ambon" },
  { code: "DG", province: "Maluku Utara", region: "Ternate" },
  { code: "PA", province: "Papua", region: "Jayapura" },
  { code: "PB", province: "Papua Barat", region: "Manokwari" },
  { code: "PS", province: "Papua Selatan", region: "Merauke" },
  { code: "PT", province: "Papua Tengah", region: "Nabire" },
  { code: "PP", province: "Papua Pegunungan", region: "Jayawijaya" },
  { code: "PD", province: "Papua Barat Daya", region: "Sorong" },
];

// Kode plat institusi khusus yang bisa dikenali TANPA nomor polisi sama
// sekali. Sengaja HANYA kode yang tidak bertabrakan dengan kode wilayah
// geografis di data.json (AD, AL, AU, KM, T dikeluarkan dari daftar ini
// karena mereka juga kode wilayah asli — misal AD = Solo — jadi kalau
// diketik sendirian, interpretasi geografis yang diprioritaskan).
export const KODE_INSTITUSI_KHUSUS = {
  CD: { label: "Diplomatik", contoh: "CD 123 15" },
  CC: { label: "Konsulat", contoh: "CC 123 15" },
  CDH: { label: "Konsul Kehormatan", contoh: "CDH 123 15" },
  RI: { label: "Pejabat Pemerintah Pusat", contoh: "RI 1" },
  DPR: { label: "Dewan Perwakilan Rakyat", contoh: "DPR 1" },
  MPR: { label: "Majelis Permusyawaratan Rakyat", contoh: "MPR 1" },
  DPD: { label: "Dewan Perwakilan Daerah", contoh: "DPD 1" },
  TNI: { label: "Tentara Nasional Indonesia", contoh: "TNI 1234" },
  POLRI: { label: "Kepolisian Negara Republik Indonesia", contoh: "POLRI 1234" },
  NOPOL: { label: "Kepolisian Negara Republik Indonesia", contoh: "NOPOL 1234" },
};

export const diplomaticCountryCodes = {
  "11": "Afghanistan", "12": "Afrika Selatan", "13": "Albania", "14": "Aljazair",
  "15": "Amerika Serikat", "16": "Arab Saudi", "17": "Argentina", "18": "Australia",
  "19": "Austria", "20": "Bahrain", "21": "Bangladesh", "22": "Belanda",
  "23": "Belgia", "24": "Brasil", "25": "Brunei Darussalam", "26": "Bulgaria",
  "27": "Myanmar", "28": "Kanada", "29": "Chili", "30": "Tiongkok",
  "31": "Kolombia", "32": "Kuba", "33": "Denmark", "34": "Mesir",
  "35": "Ekuador", "36": "Filipina", "37": "Finlandia", "38": "Prancis",
  "39": "Ghana", "40": "Yunani", "41": "Guatemala", "42": "Hongaria",
  "43": "India", "44": "Irak", "45": "Iran", "46": "Irlandia",
  "47": "Islandia", "48": "Israel", "49": "Italia", "50": "Jamaika",
  "51": "Jepang", "52": "Jerman", "53": "Yordania", "54": "Kamboja",
  "55": "Kenya", "56": "Korea Selatan", "57": "Korea Utara", "58": "Kuwait",
  "59": "Laos", "60": "Lebanon", "61": "Libya", "62": "Luxembourg",
  "63": "Malaysia", "64": "Maroko", "65": "Meksiko", "66": "Nepal",
  "67": "Nigeria", "68": "Norwegia", "69": "Selandia Baru", "70": "Pakistan",
  "71": "Panama", "72": "Papua Nugini", "73": "Peru", "74": "Polandia",
  "75": "Portugal", "76": "Rumania", "77": "Rusia", "78": "Singapura",
  "79": "Spanyol", "80": "Sri Lanka", "81": "Sudan", "82": "Suriah",
  "83": "Swedia", "84": "Swiss", "85": "Tanzania", "86": "Thailand",
  "87": "Tunisia", "88": "Turki", "89": "Uganda", "90": "Uni Emirat Arab",
  "91": "Uruguay", "92": "Vatikan", "93": "Venezuela", "94": "Vietnam",
  "95": "Yaman", "96": "Yugoslavia", "97": "Zambia", "98": "Zimbabwe",
};

/** @returns {boolean} */
export function isValid(value) {
  return parseTnkb(value).isValid;
}

/**
 * Parse & validasi plat kendaraan Indonesia.
 * @param {string} value
 * @returns {{
 *   isValid: boolean,
 *   type?: string,
 *   vehicleType?: string|null,
 *   country?: string,
 *   province?: string|null,
 *   region?: string|null,
 *   prefixCode?: string,
 *   code?: string,
 *   suffixCode?: string|null,
 *   error?: string
 * }}
 */
export function parseTnkb(value) {
  if (!value || typeof value !== "string") {
    return { isValid: false, error: "Input harus berupa teks dan tidak boleh kosong" };
  }

  let normalized = value.trim().toUpperCase().replace(/\s+/g, " ");

  // Rapikan input tanpa spasi, contoh "B1234ABC" -> "B 1234 ABC"
  if (!normalized.includes(" ")) {
    const noSpaceMatch = normalized.match(/^([A-Z]{1,3})(\d+)([A-Z]*)$/);
    if (noSpaceMatch) {
      const [, regionPart, numberPart, suffixPart] = noSpaceMatch;
      normalized = suffixPart ? `${regionPart} ${numberPart} ${suffixPart}` : `${regionPart} ${numberPart}`;
    }
  }

  // Plat diplomatik (CD)
  const diplomaticMatch = normalized.match(/^CD\s+(\d{1,4})\s+(\d{2})$/);
  if (diplomaticMatch) {
    const [, vehicleNumber, countryCode] = diplomaticMatch;
    if (!diplomaticCountryCodes[countryCode]) {
      return { isValid: false, error: `Kode negara diplomatik tidak dikenal: ${countryCode}` };
    }
    return {
      isValid: true, type: "diplomatik", vehicleType: null,
      country: diplomaticCountryCodes[countryCode], province: null, region: null,
      prefixCode: "CD", code: vehicleNumber, suffixCode: countryCode,
    };
  }

  // Plat konsulat (CC)
  const consulateMatch = normalized.match(/^CC\s+(\d{1,4})\s+(\d{2})$/);
  if (consulateMatch) {
    const [, vehicleNumber, countryCode] = consulateMatch;
    if (!diplomaticCountryCodes[countryCode]) {
      return { isValid: false, error: `Kode negara konsulat tidak dikenal: ${countryCode}` };
    }
    return {
      isValid: true, type: "konsulat", vehicleType: null,
      country: diplomaticCountryCodes[countryCode], province: null, region: null,
      prefixCode: "CC", code: vehicleNumber, suffixCode: countryCode,
    };
  }

  // Plat konsul kehormatan (CDH)
  const honoraryMatch = normalized.match(/^CDH\s+(\d{1,4})\s+(\d{2})$/);
  if (honoraryMatch) {
    const [, vehicleNumber, countryCode] = honoraryMatch;
    if (!diplomaticCountryCodes[countryCode]) {
      return { isValid: false, error: `Kode negara konsul kehormatan tidak dikenal: ${countryCode}` };
    }
    return {
      isValid: true, type: "konsul_kehormatan", vehicleType: null,
      country: diplomaticCountryCodes[countryCode], province: null, region: null,
      prefixCode: "CDH", code: vehicleNumber, suffixCode: countryCode,
    };
  }

  // Plat operasional staf diplomatik (format: 12345 12)
  const diplomaticStaffMatch = normalized.match(/^(\d{5})\s+(\d{2})$/);
  if (diplomaticStaffMatch) {
    const [, vehicleNumber, countryCode] = diplomaticStaffMatch;
    if (!diplomaticCountryCodes[countryCode]) {
      return { isValid: false, error: `Kode negara tidak dikenal: ${countryCode}` };
    }
    return {
      isValid: true, type: "diplomatik", vehicleType: "Operasional Staff Diplomatik",
      country: diplomaticCountryCodes[countryCode], province: null, region: null,
      prefixCode: "", code: vehicleNumber, suffixCode: countryCode,
    };
  }

  // Plat pejabat pemerintah pusat (RI)
  const centralGovMatch = normalized.match(/^RI\s+(\d{1,4})$/);
  if (centralGovMatch) {
    const vehicleNumber = centralGovMatch[1];
    const num = parseInt(vehicleNumber, 10);
    let vehicleType;
    if (num === 1) vehicleType = "Presiden";
    else if (num === 2) vehicleType = "Wakil Presiden";
    else if (num >= 3 && num <= 99) vehicleType = "Menteri & Pejabat Setingkat Menteri";
    else vehicleType = "Pejabat Pemerintah Pusat Lainnya";
    return {
      isValid: true, type: "pejabat_pemerintah_pusat", vehicleType,
      country: "Indonesia", province: null, region: null,
      prefixCode: "RI", code: vehicleNumber, suffixCode: null,
    };
  }

  // Plat DPR/MPR/DPD
  const dprMatch = normalized.match(/^(DPR|MPR|DPD)\s+(\d{1,4})$/);
  if (dprMatch) {
    const [, institution, vehicleNumber] = dprMatch;
    const vehicleType = {
      DPR: "Dewan Perwakilan Rakyat",
      MPR: "Majelis Permusyawaratan Rakyat",
      DPD: "Dewan Perwakilan Daerah",
    }[institution];
    return {
      isValid: true, type: "pejabat_pemerintah_pusat", vehicleType,
      country: "Indonesia", province: null, region: null,
      prefixCode: institution, code: vehicleNumber, suffixCode: null,
    };
  }

  // Plat militer (TNI/AD/AL/AU/KM)
  const militaryMatch = normalized.match(/^(TNI|AD|AL|AU|KM)\s+(\d{1,4})\s*([A-Z]{0,2})$/);
  if (militaryMatch) {
    const [, branch, vehicleNumber, suffix] = militaryMatch;
    const vehicleType = {
      TNI: "Tentara Nasional Indonesia",
      AD: "TNI Angkatan Darat",
      AL: "TNI Angkatan Laut",
      AU: "TNI Angkatan Udara",
      KM: "Kementerian Pertahanan",
    }[branch];
    return {
      isValid: true, type: "pejabat_pemerintah_pusat", vehicleType,
      country: "Indonesia", province: null, region: null,
      prefixCode: branch, code: vehicleNumber, suffixCode: suffix || null,
    };
  }

  // Plat kepolisian (POLRI/NOPOL)
  const policeMatch = normalized.match(/^(POLRI|NOPOL)\s+(\d{1,4})\s*([A-Z]{0,2})$/);
  if (policeMatch) {
    const [, prefix, vehicleNumber, suffix] = policeMatch;
    return {
      isValid: true, type: "pejabat_pemerintah_pusat",
      vehicleType: "Kepolisian Negara Republik Indonesia",
      country: "Indonesia", province: null, region: null,
      prefixCode: prefix, code: vehicleNumber, suffixCode: suffix || null,
    };
  }

  // Plat pejabat pemerintah provinsi (format: [KODE] [ANGKA] RI)
  const provinceGovMatch = normalized.match(/^([A-Z]{1,2})\s+(\d{1,4})\s+RI$/);
  if (provinceGovMatch) {
    const [, regionCode, vehicleNumber] = provinceGovMatch;
    const region = regionCodes.find((r) => r.code === regionCode);
    if (!region) return { isValid: false, error: `Kode wilayah tidak dikenal: ${regionCode}` };
    return {
      isValid: true, type: "pejabat_pemerintah_provinsi",
      vehicleType: "Pejabat Pemerintah Provinsi", country: "Indonesia",
      province: region.province, region: region.region,
      prefixCode: regionCode, code: vehicleNumber, suffixCode: "RI",
    };
  }

  // Plat sementara (T)
  const temporaryMatch = normalized.match(/^T\s+(\d{1,4})\s+([A-Z]{1,3})$/);
  if (temporaryMatch) {
    const [, vehicleNumber, regionSuffix] = temporaryMatch;
    return {
      isValid: true, type: "sementara", vehicleType: "Sementara",
      country: "Indonesia", province: null, region: "Sementara",
      prefixCode: "T", code: vehicleNumber, suffixCode: regionSuffix,
    };
  }

  // Plat pejabat pemerintah provinsi DKI Jakarta (format: [KODE] [1-150] DKI)
  const dkiGovMatch = normalized.match(/^([A-Z]{1,2})\s+(\d{1,3})\s+DKI$/);
  if (dkiGovMatch) {
    const [, regionCode, vehicleNumber] = dkiGovMatch;
    const num = parseInt(vehicleNumber, 10);
    const region = regionCodes.find((r) => r.code === regionCode);
    if (!region) return { isValid: false, error: `Kode wilayah tidak dikenal: ${regionCode}` };
    if (region.province !== "DKI Jakarta") {
      return { isValid: false, error: "Suffix DKI hanya berlaku untuk kode wilayah DKI Jakarta" };
    }
    if (num < 1 || num > 150) {
      return { isValid: false, error: "Nomor plat dinas DKI harus antara 1-150" };
    }
    let vehicleType;
    if (num === 1) vehicleType = "Gubernur";
    else if (num === 2) vehicleType = "Wakil Gubernur";
    else if (num === 3) vehicleType = "Ketua DPRD Provinsi";
    else vehicleType = "Pejabat Pemerintah Provinsi Lainnya";
    return {
      isValid: true, type: "pejabat_pemerintah_provinsi", vehicleType,
      country: "Indonesia", province: region.province, region: region.region,
      prefixCode: regionCode, code: vehicleNumber, suffixCode: "DKI",
    };
  }

  // Plat pejabat kabupaten/kota (format: [KODE] [1-30] [SUFFIX])
  const regencyCityGovMatch = normalized.match(/^([A-Z]{1,2})\s+(\d{1,2})\s+([A-Z]{1,3})$/);
  if (regencyCityGovMatch) {
    const [, regionCode, vehicleNumber, suffix] = regencyCityGovMatch;
    const num = parseInt(vehicleNumber, 10);
    if (num >= 1 && num <= 30) {
      const region = regionCodes.find((r) => r.code === regionCode);
      if (!region) return { isValid: false, error: `Kode wilayah tidak dikenal: ${regionCode}` };
      let vehicleType;
      if (num === 1) vehicleType = "Bupati/Walikota";
      else if (num === 2) vehicleType = "Wakil Bupati/Wakil Walikota";
      else if (num === 3) vehicleType = "Ketua DPRD Kabupaten/Kota";
      else vehicleType = "Pejabat Pemerintah Kabupaten/Kota Lainnya";
      return {
        isValid: true, type: "pejabat_pemerintah_kabupaten_kota", vehicleType,
        country: "Indonesia", province: region.province, region: region.region,
        prefixCode: regionCode, code: vehicleNumber, suffixCode: suffix,
      };
    }
  }

  // Plat publik standar: [KODE WILAYAH] [ANGKA] [SUFFIX opsional]
  const publicMatch = normalized.match(/^([A-Z]{1,2})\s+(\d{1,4})(?:\s+([A-Z]{1,3}))?$/);
  if (publicMatch) {
    const [, regionCode, vehicleNumber, suffix] = publicMatch;
    const region = regionCodes.find((r) => r.code === regionCode);
    if (!region) return { isValid: false, error: `Kode wilayah tidak dikenal: ${regionCode}` };

    const num = parseInt(vehicleNumber, 10);
    let vehicleType;
    if (regionCode === "B") {
      // Alokasi khusus Polda Metro Jaya
      if (num >= 1 && num <= 2999) vehicleType = "Mobil Penumpang";
      else if (num >= 3000 && num <= 6999) vehicleType = "Sepeda Motor";
      else if (num >= 7000 && num <= 7999) vehicleType = "Mobil Bus";
      else if (num >= 8000 && num <= 8999) vehicleType = "Mobil Penumpang";
      else if (num >= 9000 && num <= 9999) vehicleType = "Mobil Barang dan Kendaraan Khusus";
    } else {
      // Alokasi umum wilayah lain
      if (num >= 1 && num <= 1999) vehicleType = "Mobil Penumpang";
      else if (num >= 2000 && num <= 6999) vehicleType = "Sepeda Motor";
      else if (num >= 7000 && num <= 7999) vehicleType = "Mobil Bus";
      else if (num >= 8000 && num <= 8999) vehicleType = "Mobil Barang";
      else if (num >= 9000 && num <= 9999) vehicleType = "Kendaraan Khusus";
    }

    return {
      isValid: true, type: "publik", vehicleType,
      country: "Indonesia", province: region.province, region: region.region,
      prefixCode: regionCode, code: vehicleNumber, suffixCode: suffix || null,
    };
  }

  return { isValid: false, error: "Format plat tidak dikenali/tidak valid" };
}
