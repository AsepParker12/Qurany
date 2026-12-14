import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getBookmarks,
  getChapters,
  getCounts,
  getHistory,
  getJuzBounds,
  getLastRead,
  getSyncState,
  getTajweedWords,
  getVerses,
  setLastRead,
  toggleBookmark,
  type HistoryEntry,
  type JuzBound,
  type LastRead,
  type TajweedWord,
} from "../lib/db";
import {
  countsComplete,
  parseVerseKey,
  syncDue,
  type Chapter,
  type SyncCounts,
  type Verse,
} from "../lib/quran";
import { runSync, type SyncProgress } from "../lib/sync";
import {
  buildLegend,
  IZHAR_NOTE,
  parseTajweed,
  TAJWEED_RULE_INFO,
  type TajweedLegendEntry,
} from "../lib/tajweed";

export interface ReaderTarget {
  chapter: number;
  verse: number;
}

interface QuranProps {
  proxyUrl: string;
  arabicFontSize: number;
  translationFontSize: number;
  onFontSize: (arabic: number, translation: number) => void;
  tajweedEnabled: boolean;
  onTajweedChange: (enabled: boolean) => void;
  openTarget: ReaderTarget | null;
  onOpenTargetDone: () => void;
  onLastReadChange: () => void;
}

type View =
  | { kind: "list" }
  | { kind: "reader"; chapter: number; verse: number };

const PAGE_SIZE = 40;

export default function Quran({
  proxyUrl,
  arabicFontSize,
  translationFontSize,
  onFontSize,
  tajweedEnabled,
  onTajweedChange,
  openTarget,
  onOpenTargetDone,
  onLastReadChange,
}: QuranProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [counts, setCounts] = useState<SyncCounts>({ chapters: 0, verses: 0, juz: 0 });
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [juzBounds, setJuzBounds] = useState<JuzBound[]>([]);
  const [lastSyncAt, setLastSyncAt] = useState<number | null>(null);
  const [translationId, setTranslationId] = useState<number | null>(null);
  const [view, setView] = useState<View>({ kind: "list" });
  const [listMode, setListMode] = useState<"surah" | "juz">("surah");
  const [search, setSearch] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [progress, setProgress] = useState<SyncProgress | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [lastRead, setLastReadState] = useState<LastRead | null>(null);

  const refresh = useCallback(async () => {
    const [nextCounts, nextChapters, nextJuz, state, nextHistory, nextLastRead] =
      await Promise.all([
        getCounts(),
        getChapters(),
        getJuzBounds(),
        getSyncState(),
        getHistory(),
        getLastRead(),
      ]);
    setCounts(nextCounts);
    setChapters(nextChapters);
    setJuzBounds(nextJuz);
    setLastSyncAt(state?.last_sync_at ?? null);
    setTranslationId(state?.translation_id ?? null);
    setHistory(nextHistory);
    setLastReadState(nextLastRead);
  }, []);

  useEffect(() => {
    let active = true;
    refresh()
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Database lokal gagal dibuka. Tutup aplikasi lalu buka lagi.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refresh]);

  useEffect(() => {
    if (openTarget) {
      setView({ kind: "reader", chapter: openTarget.chapter, verse: openTarget.verse });
      onOpenTargetDone();
    }
  }, [openTarget, onOpenTargetDone]);

  const hasData = counts.chapters > 0 && counts.verses > 0;
  const due = syncDue(lastSyncAt, Date.now());

  const startSync = async () => {
    if (!proxyUrl.trim()) {
      setSyncMessage(
        "Alamat proxy belum diisi. Isi dulu di Pengaturan, bagian Sumber data.",
      );
      return;
    }
    if (!navigator.onLine) {
      setSyncMessage(
        "HP sedang offline. Data yang sudah tersimpan tetap bisa dibaca, sync menunggu koneksi.",
      );
      return;
    }
    setSyncing(true);
    setSyncMessage(null);
    try {
      const result = await runSync(proxyUrl.trim(), {}, setProgress);
      await refresh();
      setSyncMessage(
        result.complete
          ? `Sync selesai. ${result.counts.chapters} surah, ${result.counts.verses.toLocaleString("id-ID")} ayat, ${result.counts.juz} juz tersimpan di HP. Terjemahan yang dipakai: ${result.translation.name ?? "tanpa nama"} oleh ${result.translation.author_name ?? "penulis tidak tercantum"}.`
          : `Sync selesai, tetapi hitungannya belum lengkap: ${result.counts.chapters} surah, ${result.counts.verses.toLocaleString("id-ID")} ayat, ${result.counts.juz} juz. Angka yang benar 114 surah, 6.236 ayat, 30 juz. Kemungkinan proxy masih memakai lingkungan prelive.`,
      );
    } catch (err) {
      setSyncMessage(
        err instanceof Error ? err.message : "Sync gagal. Coba lagi saat koneksi stabil.",
      );
    } finally {
      setSyncing(false);
      setProgress(null);
    }
  };

  if (loading) {
    return (
      <section className="page" aria-label="Al-Qur'an">
        <h1 className="page-title">Al-Qur'an</h1>
        <div className="card">
          <p className="card-text">Membuka data lokal...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="page" aria-label="Al-Qur'an">
        <h1 className="page-title">Al-Qur'an</h1>
        <div className="card">
          <h2 className="card-title">Data lokal bermasalah</h2>
          <p className="card-text">{error}</p>
        </div>
      </section>
    );
  }

  if (view.kind === "reader") {
    const chapter = chapters.find((item) => item.chapter_number === view.chapter);
    return (
      <Reader
        chapterNumber={view.chapter}
        chapter={chapter ?? null}
        initialVerse={view.verse}
        translationId={translationId}
        arabicFontSize={arabicFontSize}
        translationFontSize={translationFontSize}
        onFontSize={onFontSize}
        tajweedEnabled={tajweedEnabled}
        onTajweedChange={onTajweedChange}
        onBack={() => setView({ kind: "list" })}
        onNavigate={(chapterNumber) =>
          setView({ kind: "reader", chapter: chapterNumber, verse: 1 })
        }
        onLastReadChange={() => {
          void refresh();
          onLastReadChange();
        }}
      />
    );
  }

  const query = search.trim().toLowerCase();
  const filteredChapters = chapters.filter((chapter) => {
    if (!query) return true;
    return (
      chapter.name_simple.toLowerCase().includes(query) ||
      chapter.name_arabic.includes(search.trim()) ||
      (chapter.translated_name ?? "").toLowerCase().includes(query) ||
      String(chapter.chapter_number) === query
    );
  });

  const jumpTarget = parseVerseKey(search);

  return (
    <section className="page" aria-label="Al-Qur'an">
      <h1 className="page-title">Al-Qur'an</h1>

      {!hasData ? (
        <div className="card">
          <h2 className="card-title">Data belum diunduh</h2>
          <p className="card-text">
            Qurany tidak membundel teks Al-Qur'an di dalam aplikasi. Teks, terjemahan
            Kementerian Agama, batas juz, dan tata letak mushaf diambil apa adanya
            dari Quran Foundation lewat Content Sync, lalu disimpan di HP supaya
            sesudahnya bisa dibaca offline.
          </p>
          <p className="card-text">
            Syaratnya dua: proxy Cloudflare Worker sudah terpasang secret-nya, dan
            alamat proxy itu sudah diisi di Pengaturan. Panduan deploy ada di folder
            worker pada repo Qurany. Secret jangan dikirim ke chat.
          </p>
          <button
            type="button"
            className="primary-button"
            disabled={syncing}
            onClick={() => void startSync()}
          >
            {syncing ? "Sedang sync..." : "Unduh data sekarang"}
          </button>
          {progress ? (
            <p className="card-text">
              {progress.stage}
              {progress.detail ? `, ${progress.detail.toLowerCase()}` : ""}
            </p>
          ) : null}
          {syncMessage ? <p className="card-text">{syncMessage}</p> : null}
        </div>
      ) : (
        <>
          <div className="card">
            <p className="card-text">
              {counts.chapters} surah, {counts.verses.toLocaleString("id-ID")} ayat,{" "}
              {counts.juz} juz tersimpan di HP.
              {countsComplete(counts)
                ? " Hitungannya lengkap."
                : " Hitungannya belum lengkap, cek lingkungan proxy kamu."}{" "}
              {lastSyncAt
                ? `Sync terakhir ${new Date(lastSyncAt).toLocaleString("id-ID")}.`
                : ""}
              {due ? " Sudah waktunya sync ulang, minimal tiap 7 hari saat online." : ""}
            </p>
            <button
              type="button"
              className="primary-button"
              disabled={syncing}
              onClick={() => void startSync()}
            >
              {syncing ? "Sedang sync..." : "Sync ulang"}
            </button>
            {progress ? <p className="card-text">{progress.stage}</p> : null}
            {syncMessage ? <p className="card-text">{syncMessage}</p> : null}
          </div>

          {lastRead ? (
            <button
              type="button"
              className="card continue-card"
              onClick={() =>
                setView({
                  kind: "reader",
                  chapter: lastRead.chapter_id,
                  verse: lastRead.verse_number,
                })
              }
            >
              <span className="card-title">Lanjut membaca</span>
              <span className="card-text">
                {chapters.find((c) => c.chapter_number === lastRead.chapter_id)
                  ?.name_simple ?? `Surah ${lastRead.chapter_id}`}
                , ayat {lastRead.verse_number}
              </span>
            </button>
          ) : null}

          <div className="segmented segmented-2 glass" role="tablist" aria-label="Daftar">
            <span
              className="segmented-indicator"
              style={{ transform: `translateX(${listMode === "surah" ? 0 : 100}%)` }}
              aria-hidden="true"
            />
            <button
              type="button"
              role="tab"
              aria-selected={listMode === "surah"}
              className={`segmented-item${listMode === "surah" ? " segmented-active" : ""}`}
              onClick={() => setListMode("surah")}
            >
              Surah
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={listMode === "juz"}
              className={`segmented-item${listMode === "juz" ? " segmented-active" : ""}`}
              onClick={() => setListMode("juz")}
            >
              Juz
            </button>
          </div>

          <label className="search-box">
            <span className="search-label">Cari surah atau lompat ke ayat, contoh 2:255</span>
            <input
              className="text-input"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Nama surah, nomor, atau 2:255"
              inputMode="search"
            />
          </label>
          {jumpTarget ? (
            <button
              type="button"
              className="primary-button"
              onClick={() =>
                setView({
                  kind: "reader",
                  chapter: jumpTarget.chapter,
                  verse: jumpTarget.verse,
                })
              }
            >
              Buka {jumpTarget.chapter}:{jumpTarget.verse}
            </button>
          ) : null}

          {listMode === "surah" ? (
            <div className="list-card">
              {filteredChapters.length === 0 ? (
                <p className="card-text list-empty">
                  Tidak ada surah yang cocok dengan "{search}".
                </p>
              ) : (
                filteredChapters.map((chapter) => (
                  <button
                    key={chapter.id}
                    type="button"
                    className="list-row"
                    onClick={() =>
                      setView({
                        kind: "reader",
                        chapter: chapter.chapter_number,
                        verse: 1,
                      })
                    }
                  >
                    <span className="list-number">{chapter.chapter_number}</span>
                    <span className="list-main">
                      <span className="list-title">{chapter.name_simple}</span>
                      <span className="list-sub">
                        {chapter.translated_name ? `${chapter.translated_name}, ` : ""}
                        {chapter.verses_count} ayat
                      </span>
                    </span>
                    <span className="list-arabic" lang="ar" dir="rtl">
                      {chapter.name_arabic}
                    </span>
                  </button>
                ))
              )}
            </div>
          ) : (
            <div className="list-card">
              {juzBounds.map((bound) => {
                const first = bound.ranges[0];
                return (
                  <button
                    key={bound.juz_number}
                    type="button"
                    className="list-row"
                    disabled={!first}
                    onClick={() => {
                      if (first) {
                        setView({
                          kind: "reader",
                          chapter: first.chapter,
                          verse: first.from,
                        });
                      }
                    }}
                  >
                    <span className="list-number">{bound.juz_number}</span>
                    <span className="list-main">
                      <span className="list-title">Juz {bound.juz_number}</span>
                      <span className="list-sub">
                        {first
                          ? `Mulai ${first.chapter}:${first.from}, ${bound.verses_count} ayat`
                          : "Batas juz tidak terbaca dari data"}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {history.length > 0 ? (
            <div className="card">
              <h2 className="card-title">Terakhir dibuka</h2>
              <div className="history-list">
                {history.slice(0, 8).map((entry, index) => (
                  <button
                    key={`${entry.opened_at}-${index}`}
                    type="button"
                    className="history-item"
                    onClick={() =>
                      setView({
                        kind: "reader",
                        chapter: entry.chapter_id,
                        verse: entry.verse_number,
                      })
                    }
                  >
                    {chapters.find((c) => c.chapter_number === entry.chapter_id)
                      ?.name_simple ?? `Surah ${entry.chapter_id}`}{" "}
                    {entry.chapter_id}:{entry.verse_number}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}

function Reader({
  chapterNumber,
  chapter,
  initialVerse,
  translationId,
  arabicFontSize,
  translationFontSize,
  onFontSize,
  tajweedEnabled,
  onTajweedChange,
  onBack,
  onNavigate,
  onLastReadChange,
}: {
  chapterNumber: number;
  chapter: Chapter | null;
  initialVerse: number;
  translationId: number | null;
  arabicFontSize: number;
  translationFontSize: number;
  onFontSize: (arabic: number, translation: number) => void;
  tajweedEnabled: boolean;
  onTajweedChange: (enabled: boolean) => void;
  onBack: () => void;
  onNavigate: (chapter: number) => void;
  onLastReadChange: () => void;
}) {
  const [verses, setVerses] = useState<Verse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [jump, setJump] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [tajweedWords, setTajweedWords] = useState<Map<string, TajweedWord[]>>(
    new Map(),
  );
  const [legendOpen, setLegendOpen] = useState(false);
  const [selectedRule, setSelectedRule] = useState<TajweedLegendEntry | null>(
    null,
  );
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const scrolledRef = useRef(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setVisibleCount(Math.max(PAGE_SIZE, initialVerse + 10));
    scrolledRef.current = false;
    Promise.all([
      getVerses(chapterNumber, translationId),
      getBookmarks(),
      getTajweedWords(chapterNumber).catch(
        () => new Map<string, TajweedWord[]>(),
      ),
    ])
      .then(([nextVerses, nextBookmarks, nextWords]) => {
        if (!active) return;
        setVerses(nextVerses);
        setBookmarks(nextBookmarks);
        setTajweedWords(nextWords);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Ayat gagal dimuat dari data lokal.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [chapterNumber, translationId, initialVerse]);

  useEffect(() => {
    if (loading || scrolledRef.current || initialVerse <= 1) return;
    const element = document.getElementById(`verse-${chapterNumber}-${initialVerse}`);
    if (element) {
      element.scrollIntoView({ block: "start" });
      scrolledRef.current = true;
    }
  }, [loading, verses, chapterNumber, initialVerse]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setVisibleCount((count) => Math.min(count + PAGE_SIZE, verses.length));
      }
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [verses.length]);

  const visibleVerses = useMemo(
    () => verses.slice(0, visibleCount),
    [verses, visibleCount],
  );

  const legend = useMemo(
    () => buildLegend([...tajweedWords.values()].flat()),
    [tajweedWords],
  );
  const hasTajweedData = legend.length > 0;

  const explainRule = (rule: string) => {
    const fromLegend = legend.find((entry) => entry.rule === rule);
    if (fromLegend) {
      setSelectedRule(fromLegend);
      return;
    }
    const info = TAJWEED_RULE_INFO[rule];
    setSelectedRule({
      rule,
      name: info?.name ?? rule,
      explanation:
        info?.explanation ??
        "Tanda ini datang dari data tajwid Quran Foundation. Penjelasan Indonesianya belum ada di Qurany, jadi namanya ditampilkan apa adanya dari data.",
    });
  };

  const markRead = async (verse: Verse) => {
    await setLastRead(verse.chapter_id, verse.verse_number);
    setNotice(`Terakhir dibaca disimpan di ${verse.verse_key}.`);
    onLastReadChange();
  };

  const copyVerse = async (verse: Verse) => {
    const text = verse.translation
      ? `${verse.text_uthmani}\n${verse.translation}\n(${verse.verse_key})`
      : `${verse.text_uthmani}\n(${verse.verse_key})`;
    try {
      await navigator.clipboard.writeText(text);
      setNotice(`Ayat ${verse.verse_key} tersalin.`);
    } catch {
      setNotice("Salin gagal di perangkat ini. Coba tombol bagikan.");
    }
  };

  const shareVerse = async (verse: Verse) => {
    const text = verse.translation
      ? `${verse.text_uthmani}\n${verse.translation}\n(${verse.verse_key})`
      : `${verse.text_uthmani}\n(${verse.verse_key})`;
    if (navigator.share) {
      try {
        await navigator.share({ text });
      } catch {
        // Pengguna membatalkan bagikan, tidak perlu pesan.
      }
    } else {
      await copyVerse(verse);
    }
  };

  return (
    <section className="page reader" aria-label="Halaman baca">
      <button type="button" className="back-button" onClick={onBack}>
        Kembali ke daftar surah
      </button>
      <h1 className="page-title">
        {chapter ? chapter.name_simple : `Surah ${chapterNumber}`}
      </h1>
      {chapter ? (
        <p className="reader-meta">
          <span lang="ar" dir="rtl" className="reader-arabic-name">
            {chapter.name_arabic}
          </span>
          {chapter.translated_name ? `, ${chapter.translated_name}` : ""}, {chapter.verses_count} ayat
        </p>
      ) : null}

      <div className="card reader-controls">
        <label className="font-control">
          <span>Ukuran huruf Arab, {arabicFontSize}px</span>
          <input
            type="range"
            min={24}
            max={48}
            step={1}
            value={arabicFontSize}
            onChange={(event) =>
              onFontSize(Number(event.target.value), translationFontSize)
            }
          />
        </label>
        <label className="font-control">
          <span>Ukuran terjemahan, {translationFontSize}px</span>
          <input
            type="range"
            min={13}
            max={22}
            step={1}
            value={translationFontSize}
            onChange={(event) =>
              onFontSize(arabicFontSize, Number(event.target.value))
            }
          />
        </label>
        <div className="jump-row">
          <input
            className="text-input"
            value={jump}
            onChange={(event) => setJump(event.target.value)}
            placeholder="Nomor ayat"
            inputMode="numeric"
            aria-label="Lompat ke ayat"
          />
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              const target = Number(jump);
              if (!Number.isInteger(target) || target < 1 || target > verses.length) {
                setNotice(`Nomor ayat harus antara 1 dan ${verses.length}.`);
                return;
              }
              setVisibleCount(Math.max(visibleCount, target + 10));
              window.setTimeout(() => {
                document
                  .getElementById(`verse-${chapterNumber}-${target}`)
                  ?.scrollIntoView({ block: "start" });
              }, 50);
            }}
          >
            Lompat
          </button>
        </div>
        <div className="tajweed-controls">
          <button
            type="button"
            className="secondary-button"
            aria-pressed={tajweedEnabled}
            onClick={() => onTajweedChange(!tajweedEnabled)}
          >
            Tajwid berwarna: {tajweedEnabled ? "nyala" : "mati"}
          </button>
          {tajweedEnabled && hasTajweedData ? (
            <button
              type="button"
              className="secondary-button"
              aria-expanded={legendOpen}
              onClick={() => setLegendOpen((open) => !open)}
            >
              {legendOpen ? "Tutup legenda" : "Legenda warna"}
            </button>
          ) : null}
        </div>
        {tajweedEnabled && !loading && verses.length > 0 && !hasTajweedData ? (
          <p className="card-text">
            Data tajwid surah ini belum ada di HP, jadi ayatnya tampil tanpa
            warna. Sync ulang dari daftar surah supaya data kata per kata dari
            Quran Foundation ikut terunduh.
          </p>
        ) : null}
        {tajweedEnabled && legendOpen && hasTajweedData ? (
          <div className="tajweed-legend">
            <p className="card-text">
              Warna di bawah ini hanya hukum yang benar-benar ditandai di data
              surah ini. Ketuk bagian berwarna pada ayat untuk penjelasannya.
            </p>
            <ul className="legend-list">
              {legend.map((entry) => (
                <li key={entry.rule}>
                  <button
                    type="button"
                    className="legend-item"
                    onClick={() => setSelectedRule(entry)}
                  >
                    <span
                      className={`legend-swatch tj-${entry.rule}`}
                      aria-hidden="true"
                    />
                    <span>{entry.name}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="card-text">{IZHAR_NOTE}</p>
          </div>
        ) : null}
        {selectedRule ? (
          <div className="tajweed-explain" role="status">
            <p className="card-title">
              <span
                className={`legend-swatch tj-${selectedRule.rule}`}
                aria-hidden="true"
              />{" "}
              {selectedRule.name}
            </p>
            <p className="card-text">{selectedRule.explanation}</p>
            <button
              type="button"
              className="secondary-button"
              onClick={() => setSelectedRule(null)}
            >
              Tutup penjelasan
            </button>
          </div>
        ) : null}
        {notice ? <p className="card-text">{notice}</p> : null}
      </div>

      {loading ? (
        <div className="card">
          <p className="card-text">Memuat ayat dari data lokal...</p>
        </div>
      ) : error ? (
        <div className="card">
          <h2 className="card-title">Ayat gagal dimuat</h2>
          <p className="card-text">{error}</p>
        </div>
      ) : verses.length === 0 ? (
        <div className="card">
          <h2 className="card-title">Surah ini kosong di data lokal</h2>
          <p className="card-text">
            Sync ulang dari tab Al-Qur'an. Kalau tetap kosong, kemungkinan proxy
            masih memakai lingkungan prelive yang hanya berisi surah 1 dan 2.
          </p>
        </div>
      ) : (
        <div className="verse-list">
          {visibleVerses.map((verse) => (
            <article
              key={verse.verse_key}
              id={`verse-${verse.chapter_id}-${verse.verse_number}`}
              className="verse-card"
            >
              <div className="verse-head">
                <span className="verse-key">{verse.verse_key}</span>
                <span className="verse-info">
                  {verse.juz_number ? `Juz ${verse.juz_number}` : ""}
                  {verse.juz_number && verse.page_number ? ", " : ""}
                  {verse.page_number ? `halaman ${verse.page_number}` : ""}
                </span>
              </div>
              <p
                className="verse-arabic"
                lang="ar"
                dir="rtl"
                style={{ fontSize: arabicFontSize }}
              >
                {tajweedEnabled &&
                tajweedWords.get(verse.verse_key)?.length &&
                tajweedWords
                  .get(verse.verse_key)
                  ?.every((word) => word.text_tajweed) ? (
                  <TajweedText
                    words={tajweedWords.get(verse.verse_key) ?? []}
                    onRuleTap={explainRule}
                  />
                ) : (
                  verse.text_uthmani
                )}
              </p>
              {verse.translation ? (
                <p
                  className="verse-translation"
                  style={{ fontSize: translationFontSize }}
                >
                  {verse.translation}
                </p>
              ) : (
                <p className="verse-translation verse-missing">
                  Terjemahan ayat ini tidak ada di data sync.
                </p>
              )}
              <div className="verse-actions">
                <button
                  type="button"
                  className="verse-action"
                  aria-pressed={bookmarks.has(verse.verse_key)}
                  onClick={async () => {
                    const added = await toggleBookmark(
                      verse.verse_key,
                      verse.chapter_id,
                      verse.verse_number,
                    );
                    setBookmarks((prev) => {
                      const next = new Set(prev);
                      if (added) next.add(verse.verse_key);
                      else next.delete(verse.verse_key);
                      return next;
                    });
                  }}
                >
                  {bookmarks.has(verse.verse_key) ? "Bookmark tersimpan" : "Bookmark"}
                </button>
                <button
                  type="button"
                  className="verse-action"
                  onClick={() => void markRead(verse)}
                >
                  Tandai terakhir dibaca
                </button>
                <button
                  type="button"
                  className="verse-action"
                  onClick={() => void copyVerse(verse)}
                >
                  Salin
                </button>
                <button
                  type="button"
                  className="verse-action"
                  onClick={() => void shareVerse(verse)}
                >
                  Bagikan
                </button>
              </div>
            </article>
          ))}
          {visibleCount < verses.length ? (
            <div ref={sentinelRef} className="verse-sentinel">
              <button
                type="button"
                className="secondary-button"
                onClick={() =>
                  setVisibleCount((count) =>
                    Math.min(count + PAGE_SIZE, verses.length),
                  )
                }
              >
                Muat ayat berikutnya, {verses.length - visibleCount} lagi
              </button>
            </div>
          ) : null}
        </div>
      )}

      <div className="reader-nav">
        <button
          type="button"
          className="secondary-button"
          disabled={chapterNumber <= 1}
          onClick={() => onNavigate(chapterNumber - 1)}
        >
          Surah sebelumnya
        </button>
        <button
          type="button"
          className="secondary-button"
          disabled={chapterNumber >= 114}
          onClick={() => onNavigate(chapterNumber + 1)}
        >
          Surah berikutnya
        </button>
      </div>
    </section>
  );
}

/**
 * Render kata per kata dari data tajwid. Segmen berwarna adalah span inline
 * biasa, bukan tombol dan bukan inline-block, supaya sambungan huruf Arab
 * dan posisi harakat tidak putus. Spasi antar kata sama seperti teks ayat.
 */
function TajweedText({
  words,
  onRuleTap,
}: {
  words: TajweedWord[];
  onRuleTap: (rule: string) => void;
}) {
  return (
    <>
      {words.map((word, wordIndex) => (
        <span key={`${word.verse_key}-${word.position}-${wordIndex}`}>
          {wordIndex > 0 ? " " : null}
          {word.text_tajweed
            ? parseTajweed(word.text_tajweed).map((segment, segmentIndex) =>
                segment.rule ? (
                  <span
                    key={segmentIndex}
                    className={`tj tj-${segment.rule}`}
                    role={segment.rule === "end" ? undefined : "button"}
                    aria-label={
                      segment.rule === "end"
                        ? undefined
                        : (TAJWEED_RULE_INFO[segment.rule]?.name ?? segment.rule)
                    }
                    onClick={
                      segment.rule === "end"
                        ? undefined
                        : () => onRuleTap(segment.rule as string)
                    }
                  >
                    {segment.text}
                  </span>
                ) : (
                  <span key={segmentIndex}>{segment.text}</span>
                ),
              )
            : null}
        </span>
      ))}
    </>
  );
}
