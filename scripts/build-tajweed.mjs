// Bangun data tajwid berwarna untuk teks bundel Kemenag.
//
// Sumber anotasi: cpfair/quran-tajweed (CC BY 4.0), span indeks karakter
// di atas teks Uthmani Tanzil salinan 2017. Teks yang ditampilkan Qurany
// adalah teks Kemenag (Mushaf Standar Indonesia) dari bundel EQuran.id,
// yang rasm dan tandanya berbeda: huruf mad ditulis penuh, hamzah washal
// ditulis alif biasa, tanda waqaf ikut tertulis, dan sebagainya. Indeks
// cpfair karena itu tidak bisa dipakai langsung.
//
// Cara pemetaan yang aman:
// 1. Kedua teks dipecah jadi unit huruf (huruf dasar + tanda sesudahnya).
//    Dagger alif, waw kecil, dan yeh kecil Tanzil diperlakukan sebagai
//    unit sendiri karena di teks Kemenag ketiganya bisa jadi huruf penuh.
// 2. Urutan huruf ternormalisasi kedua teks diselaraskan per ayat dengan
//    Needleman-Wunsch. Normalisasi hanya untuk pencocokan, teks bundel
//    tidak diubah satu karakter pun.
// 3. Span cpfair hanya diterima bila setiap huruf yang dicakupnya
//    terpetakan ke huruf Kemenag yang sama sesudah normalisasi. Waw kecil
//    dan yeh kecil Tanzil diterima bila huruf Kemenag sebelumnya memuat
//    tanda padanannya (dammah terbalik atau alif subscript). Span yang
//    tidak terverifikasi dibuang dan dihitung, tidak ditebak.
// 4. Span hasil adalah rentang unit huruf Kemenag yang terpetakan,
//    tanpa tanda waqaf di ujungnya.
//
// Jalankan: node scripts/build-tajweed.mjs
// Keluaran: public/data/tajweed-bundle.json dan statistik di stdout.

import { readFile, writeFile } from "node:fs/promises";

const ANNOTATIONS_URL =
  "https://raw.githubusercontent.com/cpfair/quran-tajweed/master/output/tajweed.hafs.uthmani-pause-sajdah.json";
const TANZIL_TEXT_URL =
  "https://github.com/cpfair/quran-tajweed/files/7281388/quran-uthmani.txt";
const BISMILLAH = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ";

// Tanda waqaf dan penanda lain yang tidak ikut diwarnai. Maddah kecil
// (U+06E4) sengaja tidak masuk daftar: di teks Kemenag tanda itu penanda
// mad, jadi harus ikut span mad-nya.
const PAUSE_MARKS = new Set([..."ۙۚۗۘۛۜ۞۩ࣖࣗ"]);
const NORMALIZE = {
  "ٱ": "ا",
  "ٰ": "ا",
  "ۥ": "و",
  "ۦ": "ي",
  "آ": "ا",
  "أ": "ا",
  "إ": "ا",
  "ؤ": "و",
  "ئ": "ي",
  "ى": "ي",
};
// Padanan tanda di teks Kemenag untuk huruf kecil Tanzil.
const SMALL_LETTER_MARK = { "ۥ": "ٗ", "ۦ": "ٖ" };

function isMark(ch) {
  return /\p{Mn}/u.test(ch);
}

/** Pecah teks jadi unit huruf: [start, end, norm, raw]. */
function letterUnits(text) {
  const units = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === " " || PAUSE_MARKS.has(ch) || ch === "ە") continue;
    if (isMark(ch)) {
      if (units.length > 0) {
        units[units.length - 1][1] = i + 1;
        units[units.length - 1][3] += ch;
      }
      continue;
    }
    units.push([i, i + 1, NORMALIZE[ch] ?? ch, ch]);
  }
  return units;
}

function substitutionCost(a, b) {
  if (a === b) return 0;
  if ((a === "ا" && b === "ء") || (a === "ء" && b === "ا")) return 1;
  return 5;
}

/** Penyelarasan urutan huruf, hasil Map indeks Tanzil ke indeks Kemenag. */
function align(tanzilNorms, kemenagNorms) {
  const n = tanzilNorms.length;
  const m = kemenagNorms.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++) dp[i][0] = i * 2;
  for (let j = 1; j <= m; j++) dp[0][j] = j * 2;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j - 1] + substitutionCost(tanzilNorms[i - 1], kemenagNorms[j - 1]),
        dp[i - 1][j] + 2,
        dp[i][j - 1] + 2,
      );
    }
  }
  const pairs = new Map();
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    if (
      i > 0 &&
      j > 0 &&
      dp[i][j] ===
        dp[i - 1][j - 1] + substitutionCost(tanzilNorms[i - 1], kemenagNorms[j - 1])
    ) {
      pairs.set(i - 1, j - 1);
      i--;
      j--;
    } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 2) {
      i--;
    } else {
      j--;
    }
  }
  return pairs;
}

async function fetchText(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Gagal mengambil ${url}: HTTP ${response.status}`);
  return response.text();
}

const [annotationsRaw, tanzilRaw, bundleRaw] = await Promise.all([
  fetchText(ANNOTATIONS_URL),
  fetchText(TANZIL_TEXT_URL),
  readFile(new URL("../public/data/quran-bundle.json", import.meta.url), "utf8"),
]);
const annotations = JSON.parse(annotationsRaw);
const bundle = JSON.parse(bundleRaw);

const tanzil = new Map();
for (const line of tanzilRaw.split("\n")) {
  const parts = line.split("|");
  if (parts.length === 3) tanzil.set(`${parts[0]}:${parts[1]}`, parts[2]);
}
const kemenag = new Map();
for (const chapter of bundle.chapters) {
  chapter.verses.forEach((verse, index) => {
    kemenag.set(`${chapter.n}:${index + 1}`, verse[0]);
  });
}
if (tanzil.size !== 6236 || kemenag.size !== 6236) {
  throw new Error(`Jumlah ayat tidak cocok: Tanzil ${tanzil.size}, Kemenag ${kemenag.size}`);
}

const rules = [];
const ruleIndex = new Map();
const verses = {};
const stats = { total: 0, verified: 0, dropped: 0, perRule: {} };

for (const entry of annotations) {
  const key = `${entry.surah}:${entry.ayah}`;
  let tanzilText = tanzil.get(key);
  let offset = 0;
  // Teks Tanzil memuat basmalah di awal ayat pertama tiap surah selain
  // Al-Fatihah dan At-Taubah. Teks Kemenag tidak, jadi geser indeksnya.
  if (entry.ayah === 1 && entry.surah !== 1 && entry.surah !== 9 && tanzilText.startsWith(BISMILLAH)) {
    offset = BISMILLAH.length;
    tanzilText = tanzilText.slice(offset);
  }
  const kemenagText = kemenag.get(key);
  const tanzilUnits = letterUnits(tanzilText);
  const kemenagUnits = letterUnits(kemenagText);
  const pairs = align(
    tanzilUnits.map((unit) => unit[2]),
    kemenagUnits.map((unit) => unit[2]),
  );

  const mapped = [];
  for (const annotation of entry.annotations) {
    stats.total++;
    stats.perRule[annotation.rule] ??= { total: 0, verified: 0 };
    stats.perRule[annotation.rule].total++;
    const start = annotation.start - offset;
    const end = annotation.end - offset;
    if (end <= 0) {
      // Span basmalah Tanzil, tidak ada di teks Kemenag per ayat.
      stats.dropped++;
      continue;
    }
    const covered = [];
    tanzilUnits.forEach((unit, index) => {
      if (unit[0] < end && unit[1] > start) covered.push(index);
    });
    if (covered.length === 0) {
      stats.dropped++;
      continue;
    }
    const kemenagIndexes = [];
    let ok = true;
    for (const index of covered) {
      const unit = tanzilUnits[index];
      const smallMark = SMALL_LETTER_MARK[unit[3][0]];
      if (smallMark && !pairs.has(index)) {
        // Waw kecil atau yeh kecil Tanzil: di Kemenag jadi tanda pada
        // huruf sebelumnya. Terima hanya bila tanda itu benar ada dan
        // huruf sebelumnya terpetakan.
        const previous = pairs.get(index - 1);
        if (
          previous === undefined ||
          !kemenagUnits[previous][3].includes(smallMark)
        ) {
          ok = false;
          break;
        }
        kemenagIndexes.push(previous);
        continue;
      }
      const target = pairs.get(index);
      if (
        target === undefined ||
        substitutionCost(unit[2], kemenagUnits[target][2]) > 1
      ) {
        ok = false;
        break;
      }
      kemenagIndexes.push(target);
    }
    if (!ok) {
      stats.dropped++;
      continue;
    }
    const first = kemenagUnits[Math.min(...kemenagIndexes)];
    const last = kemenagUnits[Math.max(...kemenagIndexes)];
    let spanEnd = last[1];
    while (spanEnd > last[0] && PAUSE_MARKS.has(kemenagText[spanEnd - 1])) {
      spanEnd--;
    }
    if (!ruleIndex.has(annotation.rule)) {
      ruleIndex.set(annotation.rule, rules.length);
      rules.push(annotation.rule);
    }
    mapped.push([first[0], spanEnd, ruleIndex.get(annotation.rule)]);
    stats.verified++;
    stats.perRule[annotation.rule].verified++;
  }
  if (mapped.length > 0) {
    mapped.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    verses[key] = mapped;
  }
}

const output = {
  meta: {
    source:
      "Anotasi tajwid cpfair/quran-tajweed (github.com/cpfair/quran-tajweed), lisensi CC BY 4.0, dipetakan dan diverifikasi huruf per huruf ke teks Kemenag bundel Qurany. Span yang tidak terverifikasi dibuang.",
    generatedAt: new Date().toISOString(),
    totalSpans: stats.total,
    verifiedSpans: stats.verified,
    droppedSpans: stats.dropped,
  },
  rules,
  verses,
};
const outPath = new URL("../public/data/tajweed-bundle.json", import.meta.url);
await writeFile(outPath, JSON.stringify(output));
console.log(
  `Span total ${stats.total}, terverifikasi ${stats.verified} (${((stats.verified / stats.total) * 100).toFixed(2)}%), dibuang ${stats.dropped}`,
);
for (const [rule, counts] of Object.entries(stats.perRule).sort()) {
  console.log(`  ${rule}: ${counts.verified}/${counts.total}`);
}
console.log(`Ayat dengan span: ${Object.keys(verses).length}`);
