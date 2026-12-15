// Batas halaman mushaf Madinah 604 halaman dari metadata Tanzil
// Project (tanzil.net), lisensi CC BY, sumber yang sama dengan
// batas juz yang sudah dipakai. Diambil saat build seperti font,
// hasilnya dibundel ke APK lewat public/data/pages.json. Nomor
// halaman tidak dikarang: script berhenti kalau datanya tidak
// persis 604 halaman urut dari Al-Fatihah 1.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const target = "public/data/pages.json";
const url = "https://tanzil.net/res/text/metadata/quran-data.xml";

if (existsSync(target)) {
  console.log("Data halaman mushaf sudah ada, lewati unduhan.");
} else {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Unduh metadata Tanzil gagal: HTTP ${res.status}`);
  const xml = await res.text();
  if (!xml.includes('license="cc-by"')) {
    throw new Error("Lisensi metadata Tanzil berubah, build dihentikan.");
  }

  const ayas = new Map();
  for (const match of xml.matchAll(/<sura index="(\d+)" ayas="(\d+)"/g)) {
    ayas.set(Number(match[1]), Number(match[2]));
  }
  const starts = [];
  for (const match of xml.matchAll(/<page index="(\d+)" sura="(\d+)" aya="(\d+)"/g)) {
    starts.push([Number(match[1]), Number(match[2]), Number(match[3])]);
  }
  if (ayas.size !== 114 || starts.length !== 604) {
    throw new Error(
      `Metadata Tanzil tidak lengkap: ${ayas.size} surah, ${starts.length} halaman.`,
    );
  }
  // Urutan global ayat harus naik terus, halaman pertama 1:1.
  const offsets = [0];
  for (let sura = 1; sura <= 114; sura += 1) {
    offsets[sura] = offsets[sura - 1] + ayas.get(sura);
  }
  let previous = -1;
  starts.forEach(([index, sura, aya], i) => {
    const global = offsets[sura - 1] + aya;
    if (index !== i + 1 || aya < 1 || aya > ayas.get(sura) || global <= previous) {
      throw new Error(`Batas halaman ${index} tidak urut: ${sura}:${aya}.`);
    }
    previous = global;
  });
  if (starts[0][1] !== 1 || starts[0][2] !== 1) {
    throw new Error("Halaman pertama bukan Al-Fatihah ayat 1.");
  }

  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(
    target,
    JSON.stringify({
      source:
        "Batas halaman mushaf Madinah dari metadata Tanzil Project (tanzil.net), lisensi CC BY.",
      pages: starts.map(([, sura, aya]) => [sura, aya]),
    }),
  );
  console.log("Data halaman mushaf terunduh, 604 halaman.");
}
