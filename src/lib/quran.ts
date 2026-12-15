// Logika murni tahap 2. Tidak ada teks Al-Qur'an di file ini, dan tidak
// boleh ada. Semua teks datang dari Content Sync Quran Foundation lalu
// disimpan apa adanya di SQLite perangkat.

export interface ResourceEntry {
  id: number;
  name?: string;
  author_name?: string;
  slug?: string;
  language_name?: string;
  translated_name?: { name?: string; language_name?: string };
  reciter_id?: number;
  style?: { name?: string; language_name?: string } | string;
  qirat?: { name?: string; language_name?: string };
  beta?: boolean;
}

export interface Chapter {
  id: number;
  chapter_number: number;
  name_simple: string;
  name_arabic: string;
  translated_name: string | null;
  verses_count: number;
  bismillah_pre: boolean;
}

export interface Verse {
  id: number;
  chapter_id: number;
  verse_number: number;
  verse_key: string;
  text_uthmani: string;
  translation: string | null;
  page_number: number | null;
  juz_number: number | null;
}

export interface SyncCounts {
  chapters: number;
  verses: number;
  juz: number;
}

export const EXPECTED_COUNTS: SyncCounts = {
  chapters: 114,
  verses: 6236,
  juz: 30,
};

export function countsComplete(counts: SyncCounts): boolean {
  return (
    counts.chapters === EXPECTED_COUNTS.chapters &&
    counts.verses === EXPECTED_COUNTS.verses &&
    counts.juz === EXPECTED_COUNTS.juz
  );
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function syncDue(lastSyncAt: number | null, now: number): boolean {
  if (lastSyncAt === null) return true;
  return now - lastSyncAt >= SEVEN_DAYS_MS;
}

function entryText(entry: ResourceEntry): string {
  const style = typeof entry.style === "string" ? entry.style : entry.style?.name;
  return [
    entry.name,
    entry.author_name,
    entry.slug,
    entry.language_name,
    entry.translated_name?.name,
    entry.translated_name?.language_name,
    style,
    entry.qirat?.name,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function isIndonesian(entry: ResourceEntry): boolean {
  const language = (entry.language_name ?? "").toLowerCase();
  if (language.includes("indonesia")) return true;
  return entryText(entry).includes("bahasa indonesia");
}

// Skor kandidat terjemahan Kementerian Agama. ID tidak pernah ditebak:
// fungsi ini hanya mengurutkan daftar resmi dari proxy, dan pemakai tetap
// bisa melihat nama serta penulisnya sebelum sync jalan.
export function scoreKemenag(entry: ResourceEntry): number {
  const text = entryText(entry);
  let score = 0;
  if (isIndonesian(entry)) score += 40;
  if (text.includes("kementerian agama")) score += 50;
  if (text.includes("kemenag")) score += 50;
  if (text.includes("ministry of religious affairs")) score += 50;
  // Nama resmi edisi Kemenag di daftar Quran Foundation (terverifikasi
  // dari daftar produksi 15 Des 2026): "Indonesian Islamic Affairs
  // Ministry", slug quran.id.
  if (text.includes("islamic affairs ministry")) score += 50;
  if (text.includes("quran.id")) score += 50;
  if (text.includes("religious affairs")) score += 20;
  return score;
}

export function pickKemenagTranslation(
  entries: ResourceEntry[],
): ResourceEntry | null {
  const scored = entries
    .map((entry) => ({ entry, score: scoreKemenag(entry) }))
    .filter((item) => item.score >= 90)
    .sort((a, b) => b.score - a.score);
  return scored[0]?.entry ?? null;
}

export function indonesianEntries(entries: ResourceEntry[]): ResourceEntry[] {
  return entries.filter(isIndonesian);
}

// verse_mapping dari snapshot bentuknya {"2": "1-141", "3": "1-92"}.
// Fungsi ini mengubahnya jadi daftar rentang yang bisa dicek.
export interface VerseRange {
  chapter: number;
  from: number;
  to: number;
}

export function parseVerseMapping(raw: unknown): VerseRange[] {
  let value: unknown = raw;
  if (typeof raw === "string") {
    try {
      value = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!value || typeof value !== "object") return [];
  const ranges: VerseRange[] = [];
  for (const [chapterKey, rangeText] of Object.entries(
    value as Record<string, unknown>,
  )) {
    const chapter = Number(chapterKey);
    if (!Number.isInteger(chapter) || typeof rangeText !== "string") continue;
    const match = /^(\d+)-(\d+)$/.exec(rangeText.trim());
    if (!match) continue;
    ranges.push({ chapter, from: Number(match[1]), to: Number(match[2]) });
  }
  return ranges.sort((a, b) => a.chapter - b.chapter);
}

export function juzForVerse(
  bounds: { juz_number: number; ranges: VerseRange[] }[],
  chapter: number,
  verse: number,
): number | null {
  for (const bound of bounds) {
    for (const range of bound.ranges) {
      if (range.chapter === chapter && verse >= range.from && verse <= range.to) {
        return bound.juz_number;
      }
    }
  }
  return null;
}

export function parseVerseKey(
  input: string,
): { chapter: number; verse: number } | null {
  const match = /^\s*(\d{1,3})\s*[:.]\s*(\d{1,3})\s*$/.exec(input);
  if (!match) return null;
  const chapter = Number(match[1]);
  const verse = Number(match[2]);
  if (chapter < 1 || chapter > 114 || verse < 1) return null;
  return { chapter, verse };
}

export function buildResourcesFilter(ids: {
  translationId: number;
  reciterId: number | null;
  tafsirId: number | null;
}): string {
  const parts = [
    "quran_core:1",
    "mushafs:4",
    `translations:${ids.translationId}`,
  ];
  if (ids.tafsirId !== null) parts.push(`tafsirs:${ids.tafsirId}`);
  if (ids.reciterId !== null) {
    parts.push(`chapter_recitations:${ids.reciterId}`);
  }
  return parts.join(";");
}
