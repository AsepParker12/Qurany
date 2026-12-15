// Ambil data bundel Qurany SEKALI saat build, lalu hasilnya dibundel di
// aplikasi (public/data/quran-bundle.json). Aplikasi tidak mengunduh teks
// Al-Qur'an saat dibuka.
//
// Sumber:
// - Teks Arab, transliterasi, terjemahan Indonesia, nama surah, dan URL
//   audio per surah: EQuran.id API v2 (https://equran.id/apidev), gratis
//   tanpa API key, sumber Al-Quran Kemenag RI menurut halaman itu.
// - Batas 30 juz: metadata Tanzil Project (quran-data.xml, CC BY),
//   https://tanzil.net/res/text/metadata/quran-data.xml
//
// Teks Arab dan terjemahan disimpan persis seperti diterima, tidak diubah
// satu huruf pun. Script berhenti dengan error kalau validasi gagal.

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const EQURAN = "https://equran.id/api/v2";
const TANZIL_METADATA = "https://tanzil.net/res/text/metadata/quran-data.xml";
const OUT = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "public",
  "data",
  "quran-bundle.json",
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson(url) {
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`GET ${url} gagal, HTTP ${res.status}`);
  return res.json();
}

function fail(message) {
  throw new Error(`Validasi bundel gagal: ${message}`);
}

async function fetchChapters() {
  const list = await getJson(`${EQURAN}/surat`);
  const summaries = list?.data;
  if (!Array.isArray(summaries) || summaries.length !== 114) {
    fail(`daftar surah harus 114, dapat ${summaries?.length}`);
  }

  const chapters = [];
  let totalVerses = 0;
  for (let n = 1; n <= 114; n += 1) {
    const body = await getJson(`${EQURAN}/surat/${n}`);
    const surah = body?.data;
    if (!surah || surah.nomor !== n) fail(`surah ${n} tidak sesuai nomor`);
    const summary = summaries[n - 1];
    if (summary.nomor !== n) fail(`daftar surah urutan ${n} tidak sesuai`);
    if (!Array.isArray(surah.ayat) || surah.ayat.length !== surah.jumlahAyat) {
      fail(`surah ${n} jumlah ayat tidak cocok dengan jumlahAyat`);
    }
    if (surah.jumlahAyat !== summary.jumlahAyat) {
      fail(`surah ${n} jumlahAyat beda antara daftar dan detail`);
    }
    const verses = surah.ayat.map((ayat, index) => {
      if (ayat.nomorAyat !== index + 1) {
        fail(`surah ${n} nomor ayat tidak berurutan di posisi ${index + 1}`);
      }
      if (!ayat.teksArab?.trim()) fail(`teksArab kosong di ${n}:${index + 1}`);
      if (!ayat.teksIndonesia?.trim()) {
        fail(`teksIndonesia kosong di ${n}:${index + 1}`);
      }
      // [teksArab, teksLatin, teksIndonesia], apa adanya dari sumber.
      return [ayat.teksArab, ayat.teksLatin ?? "", ayat.teksIndonesia];
    });
    // URL audio per ayat 6 qari EQuran.id polanya tetap:
    // cdn.equran.id/audio-partial/<slug-qari>/<surah3><ayat3>.mp3
    // Diverifikasi di sini untuk semua ayat, lalu URL diturunkan di
    // aplikasi (src/lib/audio.ts) supaya bundel tidak membengkak.
    const slugs = [
      "Abdullah-Al-Juhany",
      "Abdul-Muhsin-Al-Qasim",
      "Abdurrahman-as-Sudais",
      "Ibrahim-Al-Dossari",
      "Misyari-Rasyid-Al-Afasi",
      "Yasser-Al-Dosari",
    ];
    surah.ayat.forEach((ayat, index) => {
      ["01", "02", "03", "04", "05", "06"].forEach((id, qi) => {
        const file = `${String(n).padStart(3, "0")}${String(index + 1).padStart(3, "0")}.mp3`;
        const expected = `https://cdn.equran.id/audio-partial/${slugs[qi]}/${file}`;
        if (ayat.audio?.[id] !== expected) {
          fail(`audio ayat ${n}:${index + 1} qari ${id} polanya beda: ${ayat.audio?.[id]}`);
        }
      });
    });
    const fullUrls = ["01", "02", "03", "04", "05", "06"].map(
      (id) => surah.audioFull?.[id],
    );
    if (fullUrls.some((url) => !url?.startsWith("https://"))) {
      fail(`audioFull surah ${n} tidak lengkap 6 qari`);
    }
    totalVerses += verses.length;
    chapters.push({
      n,
      name: surah.nama,
      latin: surah.namaLatin,
      arti: surah.arti,
      ayat: surah.jumlahAyat,
      tempat: surah.tempatTurun,
      audio: surah.audioFull ?? {},
      verses,
    });
    process.stdout.write(`\rsurah ${n}/114`);
    await sleep(150);
  }
  process.stdout.write("\n");
  if (totalVerses !== 6236) fail(`total ayat harus 6236, dapat ${totalVerses}`);
  return chapters;
}

async function fetchJuzBounds(chapters) {
  const res = await fetch(TANZIL_METADATA);
  if (!res.ok) throw new Error(`GET metadata Tanzil gagal, HTTP ${res.status}`);
  const xml = await res.text();
  const juzSection = xml.match(/<juzs[\s\S]*?<\/juzs>/)?.[0];
  if (!juzSection) fail("bagian juzs tidak ketemu di metadata Tanzil");
  const starts = [...juzSection.matchAll(/<juz index="(\d+)" sura="(\d+)" aya="(\d+)"/g)].map(
    (m) => ({ juz: Number(m[1]), sura: Number(m[2]), aya: Number(m[3]) }),
  );
  if (starts.length !== 30) fail(`batas juz harus 30, dapat ${starts.length}`);
  starts.forEach((start, index) => {
    if (start.juz !== index + 1) fail(`urutan juz ${index + 1} tidak sesuai`);
    const chapter = chapters[start.sura - 1];
    if (!chapter || start.aya < 1 || start.aya > chapter.ayat) {
      fail(`awal juz ${start.juz} di luar surah ${start.sura}`);
    }
  });
  // Ubah titik awal tiap juz jadi rentang per surah, format sama dengan
  // verse_mapping yang sudah dipakai aplikasi: {"2":"1-141", ...}.
  const bounds = starts.map((start, index) => {
    const next = starts[index + 1] ?? null;
    const mapping = {};
    let count = 0;
    for (let sura = start.sura; sura <= (next ? next.sura : 114); sura += 1) {
      const chapter = chapters[sura - 1];
      const from = sura === start.sura ? start.aya : 1;
      const to =
        next && sura === next.sura ? next.aya - 1 : chapter.ayat;
      if (to < from) continue;
      mapping[String(sura)] = `${from}-${to}`;
      count += to - from + 1;
    }
    return { juz: start.juz, start: [start.sura, start.aya], count, mapping };
  });
  const total = bounds.reduce((sum, bound) => sum + bound.count, 0);
  if (total !== 6236) fail(`total ayat dari batas juz harus 6236, dapat ${total}`);
  return bounds;
}

const chapters = await fetchChapters();
const juz = await fetchJuzBounds(chapters);

const bundle = {
  meta: {
    source:
      "Teks Arab, transliterasi, dan terjemahan Indonesia Kementerian Agama Republik Indonesia lewat EQuran.id API v2 (equran.id/apidev). URL audio murotal per surah dan per ayat dari EQuran.id, streaming online. Batas juz dari metadata Tanzil Project (tanzil.net), lisensi CC BY.",
    fetchedAt: new Date().toISOString(),
    chapters: 114,
    verses: 6236,
    juz: 30,
  },
  juz,
  chapters,
};

await mkdir(dirname(OUT), { recursive: true });
await writeFile(OUT, JSON.stringify(bundle));
console.log(`Bundel tertulis ke ${OUT}`);
console.log("114 surah, 6236 ayat, 30 juz, validasi lolos.");
