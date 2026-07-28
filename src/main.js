import { parseTnkb, KODE_INSTITUSI_KHUSUS } from "./tnkb.js";
import { getWilayahDetail, bisaDicekWilayah, splitKodeWilayah } from "./wilayah.js";
import './style.css'

const inputEl = document.getElementById("plat");
const buttonEl = document.getElementById("button-analisa");
const hasilEl = document.getElementById("hasil");

const LABEL_TIPE_PLAT = {
  publik: "Kendaraan Publik / Pribadi",
  diplomatik: "Diplomatik",
  konsulat: "Konsulat",
  konsul_kehormatan: "Konsul Kehormatan",
  pejabat_pemerintah_pusat: "Dinas Pemerintah Pusat",
  pejabat_pemerintah_provinsi: "Dinas Pemerintah Provinsi",
  pejabat_pemerintah_kabupaten_kota: "Dinas Pemerintah Kabupaten/Kota",
  sementara: "Plat Sementara",
};

function analisaPlat() {
  const rawValue = inputEl.value;

  if (!rawValue || !rawValue.trim()) {
    renderError("Masukkan plat kendaraan terlebih dahulu, contoh: B1444BUL");
    return;
  }

  const adaAngka = /\d/.test(rawValue);

  // Mode "kode saja": user cuma mau tahu arti kode wilayah/suffix,
  // tanpa perlu ngisi nomor polisi. Aktif otomatis kalau input tidak
  // mengandung angka sama sekali, contoh: "B" atau "WAS".
  if (!adaAngka) {
    const kodeBersih = rawValue.trim().toUpperCase().replace(/\s+/g, "");

    // Cek dulu apakah ini kode institusi khusus (konsulat, diplomatik, dst)
    // sebelum coba cocokkan ke kode wilayah geografis.
    if (KODE_INSTITUSI_KHUSUS[kodeBersih]) {
      renderInfoKodeKhusus(kodeBersih, KODE_INSTITUSI_KHUSUS[kodeBersih]);
      return;
    }

    const split = splitKodeWilayah(rawValue);
    if (!split) {
      renderError(
        `Kode wilayah "${rawValue.trim().toUpperCase()}" tidak dikenali. Coba awali dengan kode yang valid, contoh: B, BK, AA, D.`
      );
      return;
    }
    const wilayah = getWilayahDetail(split.prefixCode, split.suffixCode);
    renderHasilKodeSaja(split.prefixCode, split.suffixCode, wilayah);
    return;
  }

  // 1. Validasi + parse tipe plat & tipe kendaraan -> dari tnkb.js
  const hasilTnkb = parseTnkb(rawValue);

  if (!hasilTnkb.isValid) {
    renderError(hasilTnkb.error || "Format plat tidak valid.");
    return;
  }

  // 2. Kalau tipe platnya memakai sistem kode wilayah (publik / dinas kab-kota),
  //    ambil detail sub-wilayah granular -> dari wilayah.js (data.json riyantowibowo)
  let wilayah = null;
  if (bisaDicekWilayah(hasilTnkb.type)) {
    wilayah = getWilayahDetail(hasilTnkb.prefixCode, hasilTnkb.suffixCode);
  }

  renderHasil(hasilTnkb, wilayah);
}

function renderError(pesan) {
  hasilEl.innerHTML = `
    <div class="mt-4 rounded-lg border border-red-300 bg-red-50 p-4 text-red-700">
      ${escapeHtml(pesan)}
    </div>
  `;
}

function renderHasil(hasilTnkb, wilayah) {
  const labelTipe = LABEL_TIPE_PLAT[hasilTnkb.type] || hasilTnkb.type;

  const barisWilayah = wilayah
    ? `
      <div class="grid grid-cols-3 gap-2 py-2">
        <span class="text-gray-500">Wilayah Utama</span>
        <span class="col-span-2 font-medium">${escapeHtml(wilayah.provinsiUtama)}</span>
      </div>
      <div class="grid grid-cols-3 gap-2 py-2">
        <span class="text-gray-500">Sub-wilayah (huruf "${escapeHtml(wilayah.hurufPenentu || "-")}")</span>
        <span class="col-span-2 font-medium">${escapeHtml(wilayah.subWilayah || "Tidak diketahui")}</span>
      </div>
      ${
        wilayah.hurufSisa
          ? `<p class="text-xs text-gray-400 pt-1">
               Huruf "${escapeHtml(wilayah.hurufSisa)}" setelahnya tidak menyimpan
               makna wilayah tambahan — hanya pembeda urutan registrasi (Perpol No. 7/2021).
             </p>`
          : ""
      }
    `
    : `
      <div class="py-2 text-sm text-gray-400">
        Tipe plat ini tidak memakai sistem kode wilayah standar,
        jadi sub-wilayah tidak dapat dicek dari data.json.
      </div>
    `;

  hasilEl.innerHTML = `
    <div class="mt-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div class="mb-2 flex items-center gap-2">
        <span class="rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">Valid</span>
        <span class="font-mono text-lg">${escapeHtml(hasilTnkb.prefixCode)} ${escapeHtml(hasilTnkb.code)} ${escapeHtml(hasilTnkb.suffixCode || "")}</span>
      </div>

      <div class="divide-y divide-gray-100 text-sm">
        <div class="grid grid-cols-3 gap-2 py-2">
          <span class="text-gray-500">Jenis Plat</span>
          <span class="col-span-2 font-medium">${escapeHtml(labelTipe)}</span>
        </div>
        <div class="grid grid-cols-3 gap-2 py-2">
          <span class="text-gray-500">Tipe Kendaraan</span>
          <span class="col-span-2 font-medium">${escapeHtml(hasilTnkb.vehicleType || "Tidak diketahui")}</span>
        </div>
        ${barisWilayah}
      </div>
    </div>
  `;
}

function renderInfoKodeKhusus(kode, info) {
  hasilEl.innerHTML = `
    <div class="mt-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div class="mb-2 flex items-center gap-2">
        <span class="rounded bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700">Kode Institusi</span>
        <span class="font-mono text-lg">${escapeHtml(kode)}</span>
      </div>
      <div class="text-sm">
        <div class="grid grid-cols-3 gap-2 py-2">
          <span class="text-gray-500">Jenis</span>
          <span class="col-span-2 font-medium">${escapeHtml(info.label)}</span>
        </div>
      </div>
      <p class="mt-3 text-xs text-gray-400">
        Kode ini bukan bagian dari sistem kode wilayah geografis, jadi tidak ada
        di data.json. Ini kode plat institusi/lembaga. Untuk detail lengkap
        (negara, nomor pejabat, dst), coba format lengkap, contoh: <span class="font-mono">${escapeHtml(info.contoh)}</span>.
      </p>
    </div>
  `;
}

function renderHasilKodeSaja(prefixCode, suffixCode, wilayah) {
  if (!wilayah) {
    renderError(`Kode wilayah "${escapeHtml(prefixCode)}" tidak ditemukan di data.json.`);
    return;
  }

  const barisSuffix = suffixCode
    ? `
      <div class="grid grid-cols-3 gap-2 py-2">
        <span class="text-gray-500">Sub-wilayah (huruf "${escapeHtml(wilayah.hurufPenentu)}")</span>
        <span class="col-span-2 font-medium">${escapeHtml(wilayah.subWilayah || "Tidak diketahui")}</span>
      </div>
      ${
        wilayah.hurufSisa
          ? `<p class="text-xs text-gray-400 pt-1">
               Huruf "${escapeHtml(wilayah.hurufSisa)}" setelahnya tidak menyimpan
               makna wilayah tambahan — hanya pembeda urutan registrasi (Perpol No. 7/2021).
             </p>`
          : ""
      }
    `
    : `
      <p class="text-xs text-gray-400 pt-1">
        Belum ngasih huruf suffix, jadi baru wilayah utamanya aja yang bisa ditampilkan.
        Tambahin huruf setelah "${escapeHtml(prefixCode)}" kalau mau tahu sub-wilayah spesifiknya.
      </p>
    `;

  hasilEl.innerHTML = `
    <div class="mt-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div class="mb-2 flex items-center gap-2">
        <span class="font-mono text-lg">${escapeHtml(prefixCode)}${suffixCode ? " " + escapeHtml(suffixCode) : ""}</span>
      </div>

      <div class="divide-y divide-gray-100 text-sm">
        <div class="grid grid-cols-3 gap-2 py-2">
          <span class="text-gray-500">Wilayah Utama</span>
          <span class="col-span-2 font-medium">${escapeHtml(wilayah.provinsiUtama)}</span>
        </div>
        ${barisSuffix}
      </div>

      <p class="mt-3 text-xs text-gray-400">
        Nggak ada nomor polisi diinput, jadi tipe kendaraan & jenis plat tidak bisa ditentukan
        (itu perlu segmen angka). Tambahin angka kalau mau analisa lengkap, contoh: ${escapeHtml(prefixCode)} 1234 ${escapeHtml(suffixCode || "XYZ")}.
      </p>
    </div>
  `;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = String(str);
  return div.innerHTML;
}

buttonEl.addEventListener("click", analisaPlat);
inputEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") analisaPlat();
});
