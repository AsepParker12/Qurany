// Ambil arti bahasa Inggris SEKALI saat build, lalu hasilnya dibundel
// di aplikasi (public/data/translation-en.json). Aplikasi tidak
// mengunduh arti saat dibuka, jadi tetap bisa offline.
//
// Sumber: QuranEnc.com, kunci english_saheeh, Saheeh International,
// diterbitkan Noor International Center. Syarat QuranEnc: boleh
// diterbitkan ulang tanpa mengubah teks, penerbit dan QuranEnc.com
// disebut, nomor versi ditulis, dan selalu pakai versi terbaru.
// Karena itu versi dibaca dari daftar resmi QuranEnc di sini dan
// disimpan di bundel, lalu ditampilkan di Tentang Aplikasi.
//
// Teks arti disimpan persis seperti diterima, tidak diubah satu
// huruf pun, termasuk tanda catatan kaki di dalam teksnya. Script
// berhenti dengan error kalau validasi gagal.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const API = "https://quranenc.com/api/v1";
const KEY = "english_saheeh";
const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "public", "data", "translation-en.json");
const BUNDLE = join(HERE, "..", "public", "data", "quran-bundle.json");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson(url) {
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`GET ${url} gagal, HTTP ${res.status}`);
  return res.json();
}

function fail(message) {
  throw new Error(`Validasi arti Inggris gagal: ${message}`);
}

// Jumlah ayat per surah dicocokkan dengan bundel Kemenag yang sudah
// ada, jadi arti Inggris tidak bisa geser dari ayatnya.
const bundle = JSON.parse(await readFile(BUNDLE, "utf8"));
if (!Array.isArray(bundle.chapters) || bundle.chapters.length !== 114) {
  fail("bundel Kemenag tidak berisi 114 surah");
}

const list = await getJson(`${API}/translations/list`);
const entry = list?.translations?.find((item) => item.key === KEY);
if (!entry) fail(`kunci ${KEY} tidak ada di daftar QuranEnc`);
if (!entry.version) fail("versi english_saheeh tidak dikirim QuranEnc");

const chapters = [];
let total = 0;
for (let n = 1; n <= 114; n += 1) {
  const body = await getJson(`${API}/translation/sura/${KEY}/${n}`);
  const rows = body?.result;
  const expected = bundle.chapters[n - 1].ayat;
  if (!Array.isArray(rows) || rows.length !== expected) {
    fail(`surah ${n} harus ${expected} ayat, dapat ${rows?.length}`);
  }
  const verses = rows.map((row, index) => {
    if (Number(row.sura) !== n || Number(row.aya) !== index + 1) {
      fail(`urutan ayat tidak cocok di ${n}:${index + 1}`);
    }
    if (!row.translation?.trim()) fail(`arti kosong di ${n}:${index + 1}`);
    return row.translation;
  });
  total += verses.length;
  chapters.push(verses);
  process.stdout.write(`\rsurah ${n}/114`);
  await sleep(120);
}
process.stdout.write("\n");
if (total !== 6236) fail(`total ayat harus 6236, dapat ${total}`);

await mkdir(dirname(OUT), { recursive: true });
await writeFile(
  OUT,
  `${JSON.stringify({
    key: KEY,
    title: entry.title,
    publisher: "Noor International Center",
    source: "QuranEnc.com",
    version: entry.version,
    lastUpdate: entry.last_update ?? null,
    chapters,
  })}\n`,
);
console.log(`translation-en.json: 114 surah, ${total} ayat, versi ${entry.version}`);
