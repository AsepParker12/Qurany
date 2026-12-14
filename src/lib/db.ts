import { Capacitor } from "@capacitor/core";
import {
  CapacitorSQLite,
  SQLiteConnection,
  type SQLiteDBConnection,
} from "@capacitor-community/sqlite";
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

async function openDatabase(): Promise<SQLiteDBConnection> {
  const sqlite = new SQLiteConnection(CapacitorSQLite);
  if (Capacitor.getPlatform() === "web") {
    const { defineCustomElements } = await import("jeep-sqlite/loader");
    defineCustomElements(window);
    if (!document.querySelector("jeep-sqlite")) {
      const element = document.createElement("jeep-sqlite");
      element.setAttribute("wasmPath", "/assets");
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
  return db;
}

export function getDb(): Promise<SQLiteDBConnection> {
  if (connection) return Promise.resolve(connection);
  if (!opening) {
    opening = openDatabase().then((db) => {
      connection = db;
      return db;
    });
  }
  return opening;
}

export async function saveWebStore(): Promise<void> {
  if (Capacitor.getPlatform() !== "web") return;
  const sqlite = new SQLiteConnection(CapacitorSQLite);
  await sqlite.saveToStore(DB_NAME);
}

async function query<T>(statement: string, values: unknown[] = []): Promise<T[]> {
  const db = await getDb();
  const result = await db.query(statement, values as never[]);
  return (result.values ?? []) as T[];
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

export async function toggleBookmark(
  verseKey: string,
  chapterId: number,
  verseNumber: number,
): Promise<boolean> {
  const db = await getDb();
  const existing = await query<{ verse_key: string }>(
    "SELECT verse_key FROM bookmarks WHERE verse_key = ?",
    [verseKey],
  );
  if (existing.length > 0) {
    await db.run("DELETE FROM bookmarks WHERE verse_key = ?", [verseKey]);
    await saveWebStore();
    return false;
  }
  await db.run(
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
  const db = await getDb();
  const verseKey = `${chapterId}:${verseNumber}`;
  await db.run(
    `INSERT INTO last_read (id, chapter_id, verse_number, verse_key, updated_at)
     VALUES (1, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET chapter_id = excluded.chapter_id,
       verse_number = excluded.verse_number, verse_key = excluded.verse_key,
       updated_at = excluded.updated_at`,
    [chapterId, verseNumber, verseKey, Date.now()],
  );
  await db.run(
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
