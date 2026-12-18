import { Capacitor } from "@capacitor/core";
import {
  CapacitorSQLite,
  SQLiteConnection,
  type SQLiteDBConnection,
} from "@capacitor-community/sqlite";
import { assetPath } from "./assetPath";
import type { Chapter, SyncCounts, Verse } from "./quran";
import { parseVerseMapping, type VerseRange } from "./quran";

const DB_NAME = "qurany";
const DB_VERSION = 1;

let connection: SQLiteDBConnection | null = null;
let opening: Promise<SQLiteDBConnection> | null = null;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS sync_records (
  resource_group TEXT NOT NULL,
  resource_id INTEGER NOT NULL,
  record_type TEXT NOT NULL,
  record_key TEXT NOT NULL,
  data_json TEXT NOT NULL,
  PRIMARY KEY (resource_group, resource_id, record_type, record_key)
);
CREATE TABLE IF NOT EXISTS chapters (
  id INTEGER PRIMARY KEY,
  chapter_number INTEGER NOT NULL,
  name_simple TEXT NOT NULL,
  name_arabic TEXT NOT NULL,
  translated_name TEXT,
  verses_count INTEGER NOT NULL,
  bismillah_pre INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS verses (
  id INTEGER PRIMARY KEY,
  chapter_id INTEGER NOT NULL,
  verse_number INTEGER NOT NULL,
  verse_key TEXT NOT NULL,
  text_uthmani TEXT NOT NULL,
  page_number INTEGER,
  juz_number INTEGER
);
CREATE INDEX IF NOT EXISTS idx_verses_chapter ON verses (chapter_id, verse_number);
CREATE TABLE IF NOT EXISTS words (
  id INTEGER PRIMARY KEY,
  verse_id INTEGER,
  chapter_id INTEGER,
  position INTEGER,
  verse_key TEXT,
  char_type_name TEXT,
  text_tajweed TEXT
);
CREATE INDEX IF NOT EXISTS idx_words_chapter ON words (chapter_id, verse_key, position);
CREATE TABLE IF NOT EXISTS translation_texts (
  resource_id INTEGER NOT NULL,
  verse_key TEXT NOT NULL,
  verse_id INTEGER,
  text TEXT NOT NULL,
  PRIMARY KEY (resource_id, verse_key)
);
CREATE TABLE IF NOT EXISTS juz_bounds (
  juz_number INTEGER PRIMARY KEY,
  first_verse_id INTEGER,
  last_verse_id INTEGER,
  verses_count INTEGER,
  verse_mapping TEXT
);
CREATE TABLE IF NOT EXISTS mushaf_pages (
  page_number INTEGER PRIMARY KEY,
  first_verse_id INTEGER,
  last_verse_id INTEGER,
  verse_mapping TEXT
);
CREATE TABLE IF NOT EXISTS mushaf_words (
  id INTEGER PRIMARY KEY,
  word_id INTEGER,
  verse_id INTEGER,
  page_number INTEGER,
  line_number INTEGER,
  position_in_page INTEGER,
  char_type_name TEXT,
  text TEXT
);
CREATE INDEX IF NOT EXISTS idx_mushaf_words_verse ON mushaf_words (verse_id);
CREATE TABLE IF NOT EXISTS audio_files (
  id INTEGER PRIMARY KEY,
  resource_id INTEGER,
  chapter_id INTEGER,
  audio_url TEXT
);
CREATE TABLE IF NOT EXISTS audio_segments (
  id INTEGER NOT NULL,
  resource_id INTEGER,
  chapter_id INTEGER,
  verse_key TEXT,
  timestamp_from INTEGER,
  timestamp_to INTEGER,
  segments_json TEXT,
  PRIMARY KEY (id, verse_key)
);
CREATE TABLE IF NOT EXISTS bookmarks (
  verse_key TEXT PRIMARY KEY,
  chapter_id INTEGER NOT NULL,
  verse_number INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS last_read (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  chapter_id INTEGER NOT NULL,
  verse_number INTEGER NOT NULL,
  verse_key TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chapter_id INTEGER NOT NULL,
  verse_number INTEGER NOT NULL,
  opened_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sync_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  resources_filter TEXT,
  sync_token TEXT,
  last_sync_at INTEGER,
  translation_id INTEGER,
  reciter_id INTEGER,
  tafsir_id INTEGER,
  counts_json TEXT
);
`;

// Data teks dan terjemahan dibundel di aplikasi (public/data/
// quran-bundle.json, diambil sekali saat build oleh
// scripts/fetch-bundle.mjs dari EQuran.id, sumber Kemenag RI, batas juz
// metadata Tanzil CC BY). Seed jalan saat database belum berisi bundel,
// jadi tab Al-Qur'an langsung penuh tanpa unduh dan tanpa internet.
export const BUNDLE_MARKER = "bundle:equran-kemenag-v1";
export const BUNDLE_TRANSLATION_ID = 9001;
// Arti Inggris Saheeh International dari QuranEnc.com english_saheeh,
// diterbitkan Noor International Center, terbundel offline di
// public/data/translation-en.json oleh scripts/fetch-english.mjs.
export const ENGLISH_TRANSLATION_ID = 9002;

interface BundleChapter {
  n: number;
  name: string;
  latin: string;
  arti: string;
  ayat: number;
  tempat: string;
  audio: Record<string, string>;
  verses: [string, string, string][];
}

interface BundleJuz {
  juz: number;
  start: [number, number];
  count: number;
  mapping: Record<string, string>;
}

interface QuranBundle {
  juz: BundleJuz[];
  chapters: BundleChapter[];
}

// Seed perlu jalan bila penanda bundel belum ada, atau penanda ada
// tapi isi bundel rusak atau kepotong. Seed hanya menghapus tabel
// isi bundel, bookmark, tanda terakhir baca, dan riwayat pengguna
// tidak disentuh, jadi pemulihan ini aman.
export function bundleSeedNeeded(
  marker: string | null | undefined,
  counts: { chapters: number; verses: number; juz: number },
): boolean {
  if (marker !== BUNDLE_MARKER) return true;
  return counts.chapters !== 114 || counts.verses !== 6236 || counts.juz !== 30;
}

async function seedBundleIfNeeded(db: SQLiteDBConnection): Promise<void> {
  const state = await db.query(
    "SELECT resources_filter FROM sync_state WHERE id = 1",
  );
  const counts = await db.query(
    `SELECT
       (SELECT COUNT(*) FROM chapters) AS chapters,
       (SELECT COUNT(*) FROM verses) AS verses,
       (SELECT COUNT(*) FROM juz_bounds) AS juz`,
  );
  const row = counts.values?.[0] ?? {};
  if (
    !bundleSeedNeeded(state.values?.[0]?.resources_filter, {
      chapters: Number(row.chapters ?? 0),
      verses: Number(row.verses ?? 0),
      juz: Number(row.juz ?? 0),
    })
  ) {
    return;
  }

  const res = await fetch(assetPath("data/quran-bundle.json"));
  if (!res.ok) throw new Error("Data bundel Al-Qur'an gagal dimuat.");
  const bundle = (await res.json()) as QuranBundle;
  if (bundle.chapters.length !== 114 || bundle.juz.length !== 30) {
    throw new Error("Data bundel Al-Qur'an tidak lengkap.");
  }

  // Nomor juz per ayat dari rentang batas juz bundel.
  const juzOf = new Map<string, number>();
  for (const bound of bundle.juz) {
    for (const [sura, range] of Object.entries(bound.mapping)) {
      const [from, to] = range.split("-").map(Number);
      for (let aya = from; aya <= to; aya += 1) {
        juzOf.set(`${sura}:${aya}`, bound.juz);
      }
    }
  }

  const set: { statement: string; values: unknown[] }[] = [
    { statement: "DELETE FROM chapters", values: [] },
    { statement: "DELETE FROM verses", values: [] },
    { statement: "DELETE FROM translation_texts", values: [] },
    { statement: "DELETE FROM juz_bounds", values: [] },
    { statement: "DELETE FROM words", values: [] },
    { statement: "DELETE FROM audio_files", values: [] },
  ];
  let verseId = 0;
  for (const chapter of bundle.chapters) {
    set.push({
      statement:
        "INSERT INTO chapters (id, chapter_number, name_simple, name_arabic, translated_name, verses_count, bismillah_pre) VALUES (?, ?, ?, ?, ?, ?, ?)",
      values: [
        chapter.n,
        chapter.n,
        chapter.latin,
        chapter.name,
        chapter.arti,
        chapter.ayat,
        // Data bundel tidak memuat penanda bismillah, jangan dikarang.
        0,
      ],
    });
    chapter.verses.forEach((verse, index) => {
      verseId += 1;
      const verseNumber = index + 1;
      const verseKey = `${chapter.n}:${verseNumber}`;
      set.push({
        statement:
          "INSERT INTO verses (id, chapter_id, verse_number, verse_key, text_uthmani, page_number, juz_number) VALUES (?, ?, ?, ?, ?, NULL, ?)",
        values: [
          verseId,
          chapter.n,
          verseNumber,
          verseKey,
          verse[0],
          juzOf.get(verseKey) ?? null,
        ],
      });
      set.push({
        statement:
          "INSERT INTO translation_texts (resource_id, verse_key, verse_id, text) VALUES (?, ?, ?, ?)",
        values: [BUNDLE_TRANSLATION_ID, verseKey, verseId, verse[2]],
      });
    });
    // URL audio per surah disimpan untuk tahap audio, belum ditampilkan.
    for (const url of Object.values(chapter.audio)) {
      set.push({
        statement:
          "INSERT INTO audio_files (resource_id, chapter_id, audio_url) VALUES (?, ?, ?)",
        values: [BUNDLE_TRANSLATION_ID, chapter.n, url],
      });
    }
  }
  if (verseId !== 6236) throw new Error("Data bundel Al-Qur'an tidak lengkap.");
  for (const bound of bundle.juz) {
    set.push({
      statement:
        "INSERT INTO juz_bounds (juz_number, first_verse_id, last_verse_id, verses_count, verse_mapping) VALUES (?, NULL, NULL, ?, ?)",
      values: [bound.juz, bound.count, JSON.stringify(bound.mapping)],
    });
  }
  set.push({
    statement: `INSERT INTO sync_state
      (id, resources_filter, sync_token, last_sync_at, translation_id, reciter_id, tafsir_id, counts_json)
      VALUES (1, ?, NULL, ?, ?, NULL, NULL, ?)
      ON CONFLICT(id) DO UPDATE SET resources_filter = excluded.resources_filter,
        sync_token = NULL, last_sync_at = excluded.last_sync_at,
        translation_id = excluded.translation_id, reciter_id = NULL,
        tafsir_id = NULL, counts_json = excluded.counts_json`,
    values: [
      BUNDLE_MARKER,
      Date.now(),
      BUNDLE_TRANSLATION_ID,
      JSON.stringify({ chapters: 114, verses: 6236, juz: 30 }),
    ],
  });
  // Seed pertama sekitar 13 ribu pernyataan. Satu executeSet raksasa
  // memblokir jembatan native dan layar sampai Android bilang aplikasi
  // tidak merespons. Kirim per potongan kecil dan beri napas antar
  // potongan, penanda bundel ada di pernyataan terakhir jadi seed yang
  // terputus di tengah akan diulang bersih pada buka berikutnya.
  const CHUNK = 400;
  for (let i = 0; i < set.length; i += CHUNK) {
    await db.executeSet(set.slice(i, i + CHUNK) as never[], true);
    await new Promise((resolve) => window.setTimeout(resolve, 0));
  }
  if (Capacitor.getPlatform() === "web") {
    const sqlite = new SQLiteConnection(CapacitorSQLite);
    await sqlite.saveToStore(DB_NAME).catch(() => undefined);
  }
}


// Arti Inggris dimasukkan terpisah dari seed utama, jadi database
// lama yang sudah berisi Kemenag tidak perlu di-seed ulang. Hanya
// baris arti Inggris yang ditulis, bookmark dan tanda terakhir
// baca tidak disentuh.
async function seedEnglishIfNeeded(db: SQLiteDBConnection): Promise<void> {
  const counts = await db.query(
    "SELECT COUNT(*) AS total FROM translation_texts WHERE resource_id = ?",
    [ENGLISH_TRANSLATION_ID],
  );
  if (Number(counts.values?.[0]?.total ?? 0) === 6236) return;
  const res = await fetch(assetPath("data/translation-en.json"));
  if (!res.ok) throw new Error("Data arti Inggris gagal dimuat.");
  const data = (await res.json()) as { chapters: string[][] };
  if (!Array.isArray(data.chapters) || data.chapters.length !== 114) {
    throw new Error("Data arti Inggris tidak lengkap.");
  }
  const set: { statement: string; values: unknown[] }[] = [
    {
      statement: "DELETE FROM translation_texts WHERE resource_id = ?",
      values: [ENGLISH_TRANSLATION_ID],
    },
  ];
  let verseId = 0;
  data.chapters.forEach((verses, chapterIndex) => {
    verses.forEach((text, verseIndex) => {
      verseId += 1;
      set.push({
        statement:
          "INSERT INTO translation_texts (resource_id, verse_key, verse_id, text) VALUES (?, ?, ?, ?)",
        values: [
          ENGLISH_TRANSLATION_ID,
          `${chapterIndex + 1}:${verseIndex + 1}`,
          verseId,
          text,
        ],
      });
    });
  });
  if (verseId !== 6236) throw new Error("Data arti Inggris tidak lengkap.");
  const CHUNK = 400;
  for (let i = 0; i < set.length; i += CHUNK) {
    await db.executeSet(set.slice(i, i + CHUNK) as never[], true);
    await new Promise((resolve) => window.setTimeout(resolve, 0));
  }
  if (Capacitor.getPlatform() === "web") {
    const sqlite = new SQLiteConnection(CapacitorSQLite);
    await sqlite.saveToStore(DB_NAME).catch(() => undefined);
  }
}

async function openDatabase(): Promise<SQLiteDBConnection> {
  const sqlite = new SQLiteConnection(CapacitorSQLite);
  if (Capacitor.getPlatform() === "web") {
    const { defineCustomElements } = await import("jeep-sqlite/loader");
    defineCustomElements(window);
    if (!document.querySelector("jeep-sqlite")) {
      const element = document.createElement("jeep-sqlite");
      element.setAttribute("wasmPath", assetPath("assets"));
      element.style.display = "none";
      document.body.appendChild(element);
    }
    await sqlite.initWebStore();
  }
  const existing = await sqlite.isConnection(DB_NAME, false);
  const db = existing.result
    ? await sqlite.retrieveConnection(DB_NAME, false)
    : await sqlite.createConnection(DB_NAME, false, "no-encryption", DB_VERSION, false);
  await db.open();
  await db.execute(SCHEMA);
  await seedBundleIfNeeded(db);
  await seedEnglishIfNeeded(db);
  return db;
}

export function getDb(): Promise<SQLiteDBConnection> {
  if (connection) return Promise.resolve(connection);
  if (!opening) {
    opening = openDatabase()
      .then((db) => {
        connection = db;
        return db;
      })
      .catch((err: unknown) => {
        // Jangan cache kegagalan selamanya, buka berikutnya boleh coba lagi.
        opening = null;
        throw err;
      });
  }
  return opening;
}

export async function saveWebStore(): Promise<void> {
  if (Capacitor.getPlatform() !== "web") return;
  const sqlite = new SQLiteConnection(CapacitorSQLite);
  await sqlite.saveToStore(DB_NAME);
}

// Semua akses database sesudah terbuka diantrekan satu-satu.
// Beranda, menu Al-Qur'an yang disiapkan di latar, dan penjadwalan
// azan jalan berbarengan sesudah aplikasi dibuka, panggilan native
// SQLite yang tumpang tindih di koneksi yang sama tidak perlu
// diambil risikonya di HP kelas bawah.
let dbQueue: Promise<unknown> = Promise.resolve();

function enqueueDb<T>(task: () => Promise<T>): Promise<T> {
  const run = dbQueue.then(task, task);
  dbQueue = run.catch(() => undefined);
  return run;
}

async function query<T>(statement: string, values: unknown[] = []): Promise<T[]> {
  return enqueueDb(async () => {
    const db = await getDb();
    const result = await db.query(statement, values as never[]);
    return (result.values ?? []) as T[];
  });
}

async function runStatement(
  statement: string,
  values: unknown[] = [],
): Promise<void> {
  await enqueueDb(async () => {
    const db = await getDb();
    await db.run(statement, values as never[]);
  });
}

export async function getCounts(): Promise<SyncCounts> {
  const rows = await query<SyncCounts>(
    `SELECT
       (SELECT COUNT(*) FROM chapters) AS chapters,
       (SELECT COUNT(*) FROM verses) AS verses,
       (SELECT COUNT(*) FROM juz_bounds) AS juz`,
  );
  return rows[0] ?? { chapters: 0, verses: 0, juz: 0 };
}

export async function getChapters(): Promise<Chapter[]> {
  const rows = await query<Record<string, unknown>>(
    "SELECT * FROM chapters ORDER BY chapter_number",
  );
  return rows.map((row) => ({
    id: Number(row.id),
    chapter_number: Number(row.chapter_number),
    name_simple: String(row.name_simple ?? ""),
    name_arabic: String(row.name_arabic ?? ""),
    translated_name: row.translated_name ? String(row.translated_name) : null,
    verses_count: Number(row.verses_count ?? 0),
    bismillah_pre: Number(row.bismillah_pre ?? 0) === 1,
  }));
}

export interface JuzBound {
  juz_number: number;
  verses_count: number;
  ranges: VerseRange[];
}

export async function getJuzBounds(): Promise<JuzBound[]> {
  const rows = await query<Record<string, unknown>>(
    "SELECT * FROM juz_bounds ORDER BY juz_number",
  );
  return rows.map((row) => ({
    juz_number: Number(row.juz_number),
    verses_count: Number(row.verses_count ?? 0),
    ranges: parseVerseMapping(row.verse_mapping),
  }));
}

export async function getVerses(
  chapterId: number,
  translationId: number | null,
): Promise<Verse[]> {
  const rows = await query<Record<string, unknown>>(
    `SELECT v.*, t.text AS translation
       FROM verses v
       LEFT JOIN translation_texts t
         ON t.verse_key = v.verse_key AND t.resource_id = ?
      WHERE v.chapter_id = ?
      ORDER BY v.verse_number`,
    [translationId ?? -1, chapterId],
  );
  return rows.map((row) => ({
    id: Number(row.id),
    chapter_id: Number(row.chapter_id),
    verse_number: Number(row.verse_number),
    verse_key: String(row.verse_key),
    text_uthmani: String(row.text_uthmani ?? ""),
    translation: row.translation ? String(row.translation) : null,
    page_number: row.page_number == null ? null : Number(row.page_number),
    juz_number: row.juz_number == null ? null : Number(row.juz_number),
  }));
}

export interface SyncState {
  resources_filter: string | null;
  sync_token: string | null;
  last_sync_at: number | null;
  translation_id: number | null;
  reciter_id: number | null;
  tafsir_id: number | null;
  counts_json: string | null;
}

export async function getSyncState(): Promise<SyncState | null> {
  const rows = await query<SyncState>("SELECT * FROM sync_state WHERE id = 1");
  return rows[0] ?? null;
}

export async function getBookmarks(): Promise<Set<string>> {
  const rows = await query<{ verse_key: string }>("SELECT verse_key FROM bookmarks");
  return new Set(rows.map((row) => row.verse_key));
}

export interface BookmarkEntry {
  verse_key: string;
  chapter_id: number;
  verse_number: number;
  chapter_name: string;
  translation: string | null;
  created_at: number;
}

export async function getBookmarkList(
  translationId: number | null,
): Promise<BookmarkEntry[]> {
  const rows = await query<Record<string, unknown>>(
    `SELECT b.verse_key, b.chapter_id, b.verse_number, b.created_at,
            c.name_simple AS chapter_name, t.text AS translation
       FROM bookmarks b
       LEFT JOIN chapters c ON c.chapter_number = b.chapter_id
       LEFT JOIN translation_texts t
         ON t.verse_key = b.verse_key AND t.resource_id = ?
      ORDER BY b.created_at DESC`,
    [translationId ?? -1],
  );
  return rows.map((row) => ({
    verse_key: String(row.verse_key),
    chapter_id: Number(row.chapter_id),
    verse_number: Number(row.verse_number),
    chapter_name: row.chapter_name ? String(row.chapter_name) : `Surah ${row.chapter_id}`,
    translation: row.translation ? String(row.translation) : null,
    created_at: Number(row.created_at ?? 0),
  }));
}

export async function removeBookmark(verseKey: string): Promise<void> {
  await runStatement("DELETE FROM bookmarks WHERE verse_key = ?", [verseKey]);
  await saveWebStore();
}

export async function toggleBookmark(
  verseKey: string,
  chapterId: number,
  verseNumber: number,
): Promise<boolean> {
  const existing = await query<{ verse_key: string }>(
    "SELECT verse_key FROM bookmarks WHERE verse_key = ?",
    [verseKey],
  );
  if (existing.length > 0) {
    await runStatement("DELETE FROM bookmarks WHERE verse_key = ?", [verseKey]);
    await saveWebStore();
    return false;
  }
  await runStatement(
    "INSERT INTO bookmarks (verse_key, chapter_id, verse_number, created_at) VALUES (?, ?, ?, ?)",
    [verseKey, chapterId, verseNumber, Date.now()],
  );
  await saveWebStore();
  return true;
}

export interface LastRead {
  chapter_id: number;
  verse_number: number;
  verse_key: string;
  updated_at: number;
}

export async function getLastRead(): Promise<LastRead | null> {
  const rows = await query<LastRead>("SELECT * FROM last_read WHERE id = 1");
  return rows[0] ?? null;
}

export async function setLastRead(
  chapterId: number,
  verseNumber: number,
): Promise<void> {
  const verseKey = `${chapterId}:${verseNumber}`;
  await runStatement(
    `INSERT INTO last_read (id, chapter_id, verse_number, verse_key, updated_at)
     VALUES (1, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET chapter_id = excluded.chapter_id,
       verse_number = excluded.verse_number, verse_key = excluded.verse_key,
       updated_at = excluded.updated_at`,
    [chapterId, verseNumber, verseKey, Date.now()],
  );
  await runStatement(
    "INSERT INTO history (chapter_id, verse_number, opened_at) VALUES (?, ?, ?)",
    [chapterId, verseNumber, Date.now()],
  );
  await saveWebStore();
}

export interface HistoryEntry {
  chapter_id: number;
  verse_number: number;
  opened_at: number;
}

export async function getHistory(limit = 20): Promise<HistoryEntry[]> {
  return query<HistoryEntry>(
    "SELECT chapter_id, verse_number, opened_at FROM history ORDER BY opened_at DESC LIMIT ?",
    [limit],
  );
}

export interface TajweedWord {
  verse_key: string;
  position: number;
  char_type_name: string | null;
  text_tajweed: string | null;
}

/**
 * Kata per kata satu surah beserta teks tajwidnya dari quran_core:1.
 * Urutan mengikuti nomor ayat lalu posisi kata di ayat itu. Baris penanda
 * akhir ayat (char_type_name "end") ikut, posisinya paling akhir.
 */
export async function getTajweedWords(
  chapterId: number,
): Promise<Map<string, TajweedWord[]>> {
  const rows = await query<Record<string, unknown>>(
    `SELECT w.verse_key, w.position, w.char_type_name, w.text_tajweed
       FROM words w
       JOIN verses v ON v.verse_key = w.verse_key
      WHERE w.chapter_id = ?
      ORDER BY v.verse_number, w.position`,
    [chapterId],
  );
  const byVerse = new Map<string, TajweedWord[]>();
  for (const row of rows) {
    const verseKey = String(row.verse_key ?? "");
    if (!verseKey) continue;
    const word: TajweedWord = {
      verse_key: verseKey,
      position: Number(row.position ?? 0),
      char_type_name: row.char_type_name ? String(row.char_type_name) : null,
      text_tajweed: row.text_tajweed ? String(row.text_tajweed) : null,
    };
    const list = byVerse.get(verseKey);
    if (list) list.push(word);
    else byVerse.set(verseKey, [word]);
  }
  return byVerse;
}
