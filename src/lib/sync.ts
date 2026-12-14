import { getDb, getCounts, getSyncState, saveWebStore } from "./db";
import {
  buildResourcesFilter,
  countsComplete,
  indonesianEntries,
  juzForVerse,
  parseVerseMapping,
  pickKemenagTranslation,
  type ResourceEntry,
  type SyncCounts,
} from "./quran";

export interface ProxyLists {
  translations: ResourceEntry[];
  tafsirs: ResourceEntry[];
  reciters: ResourceEntry[];
}

export interface SyncProgress {
  stage: string;
  detail?: string;
}

export interface SyncResult {
  counts: SyncCounts;
  complete: boolean;
  translation: ResourceEntry;
  reciter: ResourceEntry | null;
  tafsir: ResourceEntry | null;
  syncedAt: number;
}

type JsonRecord = Record<string, unknown>;

function base(proxyUrl: string): string {
  return proxyUrl.replace(/\/+$/, "");
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  if (!response.ok) {
    throw new Error(`Proxy menjawab ${response.status} untuk ${url}`);
  }
  return (await response.json()) as T;
}

export async function testProxy(proxyUrl: string): Promise<string> {
  const data = await getJson<{ ok?: boolean; configured?: boolean; environment?: string }>(
    `${base(proxyUrl)}/health`,
  );
  if (!data.ok) throw new Error("Proxy menjawab, tetapi statusnya tidak ok.");
  if (!data.configured) {
    throw new Error(
      "Proxy hidup, tetapi secret Quran Foundation belum dipasang di Worker.",
    );
  }
  return data.environment ?? "production";
}

export async function fetchLists(proxyUrl: string): Promise<ProxyLists> {
  const root = base(proxyUrl);
  const [translations, tafsirs, reciters] = await Promise.all([
    getJson<{ translations?: ResourceEntry[] }>(
      `${root}/v1/resources/translations?language=id`,
    ),
    getJson<{ tafsirs?: ResourceEntry[] }>(`${root}/v1/resources/tafsirs?language=id`),
    getJson<{ reciters?: ResourceEntry[] }>(
      `${root}/v1/resources/chapter_reciters?language=id`,
    ),
  ]);
  return {
    translations: translations.translations ?? [],
    tafsirs: tafsirs.tafsirs ?? [],
    reciters: reciters.reciters ?? [],
  };
}

interface Mutation {
  sequence?: number;
  type: string;
  resource_group: string;
  resource_id: number;
  record_type?: string | null;
  record_key?: string | null;
  data?: JsonRecord | null;
  snapshot_url?: string | null;
}

interface SyncPage {
  sync?: {
    has_more?: boolean;
    next_page_url?: string | null;
    next_sync_token?: string | null;
    mutations?: Mutation[];
  };
}

interface Snapshot {
  resource_group: string;
  resource_id: number;
  records?: JsonRecord[];
}

function recordKeyOf(record: JsonRecord): string {
  const key = record.record_key ?? record.id;
  return String(key ?? "");
}

function recordTypeOf(record: JsonRecord, group: string): string {
  if (typeof record.record_type === "string") return record.record_type;
  if (group === "translations") return "translation";
  if (group === "tafsirs") return "tafsir";
  return group;
}

async function replaceResourceRecords(
  group: string,
  resourceId: number,
  records: JsonRecord[],
): Promise<void> {
  const db = await getDb();
  await db.run(
    "DELETE FROM sync_records WHERE resource_group = ? AND resource_id = ?",
    [group, resourceId],
    false,
  );
  const batchSize = 400;
  for (let start = 0; start < records.length; start += batchSize) {
    const batch = records.slice(start, start + batchSize);
    await db.executeSet(
      batch.map((record) => ({
        statement: `INSERT OR REPLACE INTO sync_records
          (resource_group, resource_id, record_type, record_key, data_json)
          VALUES (?, ?, ?, ?, ?)`,
        values: [
          group,
          resourceId,
          recordTypeOf(record, group),
          recordKeyOf(record),
          JSON.stringify(record),
        ],
      })),
      false,
    );
  }
}

async function applyMutation(proxyUrl: string, mutation: Mutation): Promise<void> {
  const db = await getDb();
  const group = mutation.resource_group;
  const resourceId = mutation.resource_id;

  if (mutation.type === "RESOURCE_CREATE" || mutation.type === "RESOURCE_INVALIDATE") {
    if (!mutation.snapshot_url) return;
    const path = mutation.snapshot_url.replace(/^\/api\/v4/, "/v1");
    const snapshot = await getJson<Snapshot>(`${base(proxyUrl)}${path}`);
    await replaceResourceRecords(
      snapshot.resource_group ?? group,
      snapshot.resource_id ?? resourceId,
      snapshot.records ?? [],
    );
    return;
  }
  if (mutation.type === "RESOURCE_DELETE") {
    await db.run(
      "DELETE FROM sync_records WHERE resource_group = ? AND resource_id = ?",
      [group, resourceId],
      false,
    );
    return;
  }
  if (mutation.type === "ROW_CREATE" || mutation.type === "ROW_UPDATE") {
    if (!mutation.data) return;
    await db.run(
      `INSERT OR REPLACE INTO sync_records
        (resource_group, resource_id, record_type, record_key, data_json)
        VALUES (?, ?, ?, ?, ?)`,
      [
        group,
        resourceId,
        mutation.record_type ?? recordTypeOf(mutation.data, group),
        mutation.record_key ?? recordKeyOf(mutation.data),
        JSON.stringify(mutation.data),
      ],
      false,
    );
    return;
  }
  if (mutation.type === "ROW_DELETE") {
    await db.run(
      `DELETE FROM sync_records
        WHERE resource_group = ? AND resource_id = ?
          AND record_type = ? AND record_key = ?`,
      [group, resourceId, mutation.record_type ?? "", mutation.record_key ?? ""],
      false,
    );
  }
  // RESOURCE_UPDATE hanya penanda kesegaran, baris lama tetap dipakai.
}

function num(value: unknown): number | null {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function str(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

async function loadRecords(
  group: string,
  recordType?: string,
): Promise<{ resource_id: number; record: JsonRecord }[]> {
  const db = await getDb();
  const result = recordType
    ? await db.query(
        "SELECT resource_id, data_json FROM sync_records WHERE resource_group = ? AND record_type = ?",
        [group, recordType],
      )
    : await db.query(
        "SELECT resource_id, data_json FROM sync_records WHERE resource_group = ?",
        [group],
      );
  return (result.values ?? []).map((row: JsonRecord) => ({
    resource_id: Number(row.resource_id),
    record: JSON.parse(String(row.data_json)) as JsonRecord,
  }));
}

// Tabel turunan dibangun ulang dari sync_records. Teks disalin persis dari
// JSON sumber, tidak ada huruf yang diubah di jalur ini.
async function rebuildDerived(translationId: number): Promise<void> {
  const db = await getDb();
  const chapters = await loadRecords("quran_core", "chapter");
  const verses = await loadRecords("quran_core", "verse");
  const words = await loadRecords("quran_core", "word");
  const juzRows = await loadRecords("quran_core", "juz");
  const translations = await loadRecords("translations");
  const mushafPages = await loadRecords("mushafs", "mushaf_page");
  const mushafWords = await loadRecords("mushafs", "mushaf_word");
  const audioFiles = await loadRecords("chapter_recitations", "chapter_audio_file");
  const audioSegments = await loadRecords("chapter_recitations", "audio_segment");

  const bounds = juzRows.map(({ record }) => ({
    juz_number: num(record.juz_number) ?? num(record.id) ?? 0,
    ranges: parseVerseMapping(record.verse_mapping),
  }));
  const pageByVerse = new Map<number, number>();
  for (const { record } of mushafWords) {
    const verseId = num(record.verse_id);
    const page = num(record.page_number);
    if (verseId !== null && page !== null && !pageByVerse.has(verseId)) {
      pageByVerse.set(verseId, page);
    }
  }

  await db.execute(
    `DELETE FROM chapters; DELETE FROM verses; DELETE FROM words;
     DELETE FROM translation_texts; DELETE FROM juz_bounds;
     DELETE FROM mushaf_pages; DELETE FROM mushaf_words;
     DELETE FROM audio_files; DELETE FROM audio_segments;`,
    false,
  );

  const insert = async (
    statement: string,
    rows: unknown[][],
  ): Promise<void> => {
    const batchSize = 400;
    for (let start = 0; start < rows.length; start += batchSize) {
      await db.executeSet(
        rows.slice(start, start + batchSize).map((values) => ({ statement, values })),
        false,
      );
    }
  };

  await insert(
    `INSERT OR REPLACE INTO chapters
      (id, chapter_number, name_simple, name_arabic, translated_name, verses_count, bismillah_pre)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
    chapters.map(({ record }) => {
      const translated = record.translated_name as JsonRecord | string | undefined;
      return [
        num(record.id),
        num(record.chapter_number) ?? num(record.id),
        str(record.name_simple) ?? "",
        str(record.name_arabic) ?? "",
        typeof translated === "string" ? translated : str(translated?.name),
        num(record.verses_count) ?? 0,
        record.bismillah_pre === true ? 1 : 0,
      ];
    }),
  );

  await insert(
    `INSERT OR REPLACE INTO verses
      (id, chapter_id, verse_number, verse_key, text_uthmani, page_number, juz_number)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
    verses.map(({ record }) => {
      const id = num(record.id);
      const chapterId = num(record.chapter_id) ?? 0;
      const verseNumber = num(record.verse_number) ?? 0;
      return [
        id,
        chapterId,
        verseNumber,
        str(record.verse_key) ?? `${chapterId}:${verseNumber}`,
        str(record.text_uthmani) ?? "",
        num(record.page_number) ?? (id !== null ? pageByVerse.get(id) ?? null : null),
        num(record.juz_number) ?? juzForVerse(bounds, chapterId, verseNumber),
      ];
    }),
  );

  await insert(
    `INSERT OR REPLACE INTO words
      (id, verse_id, chapter_id, position, verse_key, char_type_name, text_tajweed)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
    words.map(({ record }) => [
      num(record.id),
      num(record.verse_id),
      num(record.chapter_id),
      num(record.position),
      str(record.verse_key) ?? str(record.location),
      str(record.char_type_name),
      str(record.text_uthmani_tajweed),
    ]),
  );

  await insert(
    `INSERT OR REPLACE INTO translation_texts (resource_id, verse_key, verse_id, text)
      VALUES (?, ?, ?, ?)`,
    translations
      .filter(({ resource_id }) => resource_id === translationId)
      .map(({ record }) => {
        const verseKey =
          str(record.verse_key) ??
          (num(record.chapter_id) !== null && num(record.verse_number) !== null
            ? `${num(record.chapter_id)}:${num(record.verse_number)}`
            : null);
        return [
          translationId,
          verseKey,
          num(record.verse_id),
          str(record.text) ?? str(record.translation) ?? "",
        ];
      })
      .filter((row) => row[1] !== null && row[3] !== ""),
  );

  await insert(
    `INSERT OR REPLACE INTO juz_bounds
      (juz_number, first_verse_id, last_verse_id, verses_count, verse_mapping)
      VALUES (?, ?, ?, ?, ?)`,
    juzRows.map(({ record }) => [
      num(record.juz_number) ?? num(record.id),
      num(record.first_verse_id),
      num(record.last_verse_id),
      num(record.verses_count),
      typeof record.verse_mapping === "string"
        ? record.verse_mapping
        : JSON.stringify(record.verse_mapping ?? {}),
    ]),
  );

  await insert(
    `INSERT OR REPLACE INTO mushaf_pages
      (page_number, first_verse_id, last_verse_id, verse_mapping)
      VALUES (?, ?, ?, ?)`,
    mushafPages.map(({ record }) => [
      num(record.page_number),
      num(record.first_verse_id),
      num(record.last_verse_id),
      typeof record.verse_mapping === "string"
        ? record.verse_mapping
        : JSON.stringify(record.verse_mapping ?? {}),
    ]),
  );

  await insert(
    `INSERT OR REPLACE INTO mushaf_words
      (id, word_id, verse_id, page_number, line_number, position_in_page, char_type_name, text)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    mushafWords.map(({ record }) => [
      num(record.id),
      num(record.word_id),
      num(record.verse_id),
      num(record.page_number),
      num(record.line_number),
      num(record.position_in_page),
      str(record.char_type_name),
      str(record.text),
    ]),
  );

  await insert(
    "INSERT OR REPLACE INTO audio_files (id, resource_id, chapter_id, audio_url) VALUES (?, ?, ?, ?)",
    audioFiles.map(({ resource_id, record }) => [
      num(record.id),
      resource_id,
      num(record.chapter_id),
      str(record.audio_url),
    ]),
  );

  await insert(
    `INSERT OR REPLACE INTO audio_segments
      (id, resource_id, chapter_id, verse_key, timestamp_from, timestamp_to, segments_json)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
    audioSegments.map(({ resource_id, record }) => [
      num(record.id),
      resource_id,
      num(record.chapter_id),
      str(record.verse_key),
      num(record.timestamp_from),
      num(record.timestamp_to),
      JSON.stringify(record.segments ?? []),
    ]),
  );
}

export async function runSync(
  proxyUrl: string,
  choices: { reciterId?: number | null },
  onProgress: (progress: SyncProgress) => void,
): Promise<SyncResult> {
  onProgress({ stage: "Mengambil daftar resource dari proxy" });
  const lists = await fetchLists(proxyUrl);

  const translation = pickKemenagTranslation(lists.translations);
  if (!translation) {
    const indonesian = indonesianEntries(lists.translations)
      .map((entry) => `${entry.name ?? entry.id} oleh ${entry.author_name ?? "penulis tidak tercantum"}`)
      .join("; ");
    throw new Error(
      indonesian
        ? `Terjemahan Kementerian Agama tidak ketemu di daftar resmi. Kandidat Bahasa Indonesia yang ada: ${indonesian}.`
        : "Daftar terjemahan resmi tidak memuat Bahasa Indonesia. Cek lagi izin aplikasi di Developer Console.",
    );
  }

  const tafsir = indonesianEntries(lists.tafsirs)[0] ?? null;
  const reciter =
    lists.reciters.find((entry) => entry.id === choices.reciterId) ??
    lists.reciters[0] ??
    null;

  const filter = buildResourcesFilter({
    translationId: translation.id,
    reciterId: reciter?.id ?? null,
    tafsirId: tafsir?.id ?? null,
  });

  const previous = await getSyncState();
  const incremental =
    previous?.resources_filter === filter && previous.sync_token !== null;

  const root = base(proxyUrl);
  let nextUrl: string | null = incremental
    ? `${root}/v1/resources/sync?sync_token=${encodeURIComponent(previous.sync_token as string)}&resources=${encodeURIComponent(filter)}&per_page=100`
    : `${root}/v1/resources/sync?bootstrap=true&resources=${encodeURIComponent(filter)}&per_page=100`;

  let finalToken: string | null = null;
  let page = 0;
  while (nextUrl) {
    page += 1;
    onProgress({
      stage: incremental ? "Memeriksa perubahan data" : "Mengunduh data Al-Qur'an",
      detail: `Halaman sync ${page}`,
    });
    const data: SyncPage = await getJson<SyncPage>(nextUrl);
    const mutations = data.sync?.mutations ?? [];
    for (const mutation of mutations) {
      await applyMutation(proxyUrl, mutation);
    }
    if (data.sync?.has_more && data.sync.next_page_url) {
      const path = data.sync.next_page_url.replace(/^\/api\/v4/, "/v1");
      nextUrl = `${root}${path}`;
    } else {
      finalToken = data.sync?.next_sync_token ?? null;
      nextUrl = null;
    }
  }

  onProgress({ stage: "Menyusun data di perangkat" });
  await rebuildDerived(translation.id);
  const counts = await getCounts();
  const syncedAt = Date.now();

  const db = await getDb();
  await db.run(
    `INSERT INTO sync_state
      (id, resources_filter, sync_token, last_sync_at, translation_id, reciter_id, tafsir_id, counts_json)
      VALUES (1, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET resources_filter = excluded.resources_filter,
        sync_token = excluded.sync_token, last_sync_at = excluded.last_sync_at,
        translation_id = excluded.translation_id, reciter_id = excluded.reciter_id,
        tafsir_id = excluded.tafsir_id, counts_json = excluded.counts_json`,
    [
      filter,
      finalToken,
      syncedAt,
      translation.id,
      reciter?.id ?? null,
      tafsir?.id ?? null,
      JSON.stringify(counts),
    ],
  );
  await saveWebStore();

  return {
    counts,
    complete: countsComplete(counts),
    translation,
    reciter,
    tafsir,
    syncedAt,
  };
}
