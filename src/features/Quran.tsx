import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getBookmarks,
  getChapters,
  getCounts,
  getHistory,
  getJuzBounds,
  getLastRead,
  getSyncState,
  getVerses,
  setLastRead,
  toggleBookmark,
  type HistoryEntry,
  type JuzBound,
  type LastRead,
} from "../lib/db";
import {
  applyColorSpans,
  buildLegend,
  findIzharSpans,
  findWaqfSpans,
  loadTajweedBundle,
  IZHAR_NOTE,
  TAJWEED_RULE_INFO,
  type ColorSpan,
  type TajweedBundle,
} from "../lib/tajweed";
import { loadVerseAudio, reciterName, verseAudioUrl } from "../lib/audio";
import {
  countsComplete,
  parseVerseKey,
  type Chapter,
  type SyncCounts,
  type Verse,
} from "../lib/quran";

export interface ReaderTarget {
  chapter: number;
  verse: number;
}

interface QuranProps {
  reciterId: string;
  tajweedEnabled: boolean;
  onTajweedChange: (enabled: boolean) => void;
  arabicFontSize: number;
  translationFontSize: number;
  onFontSize: (arabic: number, translation: number) => void;
  openTarget: ReaderTarget | null;
  onOpenTargetDone: () => void;
  onLastReadChange: () => void;
}

type View =
  | { kind: "list" }
  | { kind: "reader"; chapter: number; verse: number };

const PAGE_SIZE = 40;

export default function Quran({
  reciterId,
  tajweedEnabled,
  onTajweedChange,
  arabicFontSize,
  translationFontSize,
  onFontSize,
  openTarget,
  onOpenTargetDone,
  onLastReadChange,
}: QuranProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [counts, setCounts] = useState<SyncCounts>({ chapters: 0, verses: 0, juz: 0 });
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [juzBounds, setJuzBounds] = useState<JuzBound[]>([]);
  const [translationId, setTranslationId] = useState<number | null>(null);
  const [view, setView] = useState<View>({ kind: "list" });
  const [listMode, setListMode] = useState<"surah" | "juz">("surah");
  const [search, setSearch] = useState("");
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
        reciterId={reciterId}
        tajweedEnabled={tajweedEnabled}
        onTajweedChange={onTajweedChange}
        arabicFontSize={arabicFontSize}
        translationFontSize={translationFontSize}
        onFontSize={onFontSize}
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
          <h2 className="card-title">Data belum siap</h2>
          <p className="card-text">
            Teks dan terjemahan dibundel di aplikasi. Kalau kartu ini muncul,
            data lokalnya bermasalah. Tutup aplikasi lalu buka lagi.
          </p>
        </div>
      ) : (
        <>
          <div className="card">
            <p className="card-text">
              {counts.chapters} surah, {counts.verses.toLocaleString("id-ID")} ayat,{" "}
              {counts.juz} juz, lengkap di aplikasi dan bisa dibaca offline.
              {countsComplete(counts) ? "" : " Hitungannya belum lengkap."}
            </p>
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
  reciterId,
  tajweedEnabled,
  onTajweedChange,
  arabicFontSize,
  translationFontSize,
  onFontSize,
  onBack,
  onNavigate,
  onLastReadChange,
}: {
  chapterNumber: number;
  chapter: Chapter | null;
  initialVerse: number;
  translationId: number | null;
  reciterId: string;
  tajweedEnabled: boolean;
  onTajweedChange: (enabled: boolean) => void;
  arabicFontSize: number;
  translationFontSize: number;
  onFontSize: (arabic: number, translation: number) => void;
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
  const [tajweed, setTajweed] = useState<TajweedBundle | null>(null);
  const [legendOpen, setLegendOpen] = useState(false);
  const [explainRule, setExplainRule] = useState<string | null>(null);
  const [verseAudio, setVerseAudio] = useState<string[][] | null>(null);
  const [playingVerse, setPlayingVerse] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playingVerseRef = useRef<number | null>(null);
  const versesRef = useRef<Verse[]>([]);
  versesRef.current = verses;

  useEffect(() => {
    if (!tajweedEnabled || tajweed) return;
    let active = true;
    void loadTajweedBundle().then((bundle) => {
      if (active) setTajweed(bundle);
    });
    return () => {
      active = false;
    };
  }, [tajweedEnabled, tajweed]);

  const extraSpansOf = useCallback(
    (verse: Verse): ColorSpan[] => {
      const existing = (tajweed?.verses[verse.verse_key] ?? []).map(
        ([start, end]) => ({ start, end }),
      );
      return [
        ...findWaqfSpans(verse.text_uthmani),
        ...findIzharSpans(verse.text_uthmani, existing),
      ];
    },
    [tajweed],
  );

  const legend = useMemo(() => {
    if (!tajweedEnabled || !tajweed) return [];
    const extraRules: string[] = [];
    for (const verse of verses) {
      for (const span of extraSpansOf(verse)) {
        if (!extraRules.includes(span.rule)) extraRules.push(span.rule);
      }
    }
    return buildLegend(
      verses.map((verse) => tajweed.verses[verse.verse_key] ?? []),
      tajweed.rules,
      extraRules,
    );
  }, [tajweedEnabled, tajweed, verses, extraSpansOf]);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const scrolledRef = useRef(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setVisibleCount(Math.max(PAGE_SIZE, initialVerse + 10));
    scrolledRef.current = false;
    Promise.all([getVerses(chapterNumber, translationId), getBookmarks()])
      .then(([nextVerses, nextBookmarks]) => {
        if (!active) return;
        setVerses(nextVerses);
        setBookmarks(nextBookmarks);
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

  useEffect(() => {
    let active = true;
    void loadVerseAudio(chapterNumber).then((urls) => {
      if (active) setVerseAudio(urls);
    });
    return () => {
      active = false;
    };
  }, [chapterNumber]);

  const stopAudio = useCallback(() => {
    audioRef.current?.pause();
    playingVerseRef.current = null;
    setPlayingVerse(null);
    setIsPlaying(false);
  }, []);

  useEffect(() => stopAudio, [chapterNumber, stopAudio]);

  const playVerse = useCallback(
    (verseNumber: number) => {
      if (!verseAudio) {
        setNotice("Data audio belum siap. Coba lagi sebentar.");
        return;
      }
      const url = verseAudioUrl(verseAudio, verseNumber, reciterId);
      if (!url) {
        setNotice(`Audio ayat ${verseNumber} tidak ada di data EQuran.id.`);
        return;
      }
      const audio = audioRef.current ?? new Audio();
      audioRef.current = audio;
      audio.src = url;
      playingVerseRef.current = verseNumber;
      setPlayingVerse(verseNumber);
      setVisibleCount((count) => Math.max(count, verseNumber + 10));
      window.setTimeout(() => {
        document
          .getElementById(`verse-${chapterNumber}-${verseNumber}`)
          ?.scrollIntoView({ block: "center", behavior: "smooth" });
      }, 60);
      audio.onended = () => {
        const current = playingVerseRef.current;
        if (current !== null && current < versesRef.current.length) {
          playVerse(current + 1);
        } else {
          stopAudio();
          setNotice("Murotal surah selesai.");
        }
      };
      audio.onerror = () => {
        stopAudio();
        setNotice(
          "Audio gagal diputar. Murotal streaming dari EQuran.id, jadi perlu internet.",
        );
      };
      void audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          stopAudio();
          setNotice(
            "Audio gagal diputar. Murotal streaming dari EQuran.id, jadi perlu internet.",
          );
        });
    },
    [verseAudio, reciterId, chapterNumber, stopAudio],
  );

  const toggleAudio = () => {
    const audio = audioRef.current;
    if (!audio || playingVerse === null) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      void audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() =>
          setNotice(
            "Audio gagal diputar. Murotal streaming dari EQuran.id, jadi perlu internet.",
          ),
        );
    }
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
            onClick={() => playVerse(1)}
          >
            Putar murotal surah
          </button>
          <span className="card-text">
            {reciterName(reciterId)}, streaming EQuran.id
          </span>
        </div>
        <div className="tajweed-controls">
          <button
            type="button"
            className="secondary-button"
            role="switch"
            aria-checked={tajweedEnabled}
            onClick={() => onTajweedChange(!tajweedEnabled)}
          >
            Tajwid berwarna: {tajweedEnabled ? "nyala" : "mati"}
          </button>
          {tajweedEnabled && legend.length > 0 ? (
            <button
              type="button"
              className="secondary-button"
              aria-expanded={legendOpen}
              onClick={() => setLegendOpen(!legendOpen)}
            >
              {legendOpen ? "Tutup legenda" : "Legenda warna"}
            </button>
          ) : null}
        </div>
        {tajweedEnabled && legendOpen && legend.length > 0 ? (
          <div className="tajweed-legend">
            <p className="card-text">
              Warna di surah ini. Ketuk untuk penjelasan, atau ketuk langsung
              bagian berwarna di ayat.
            </p>
            <ul className="legend-list">
              {legend.map((entry) => (
                <li key={entry.rule}>
                  <button
                    type="button"
                    className="legend-item"
                    onClick={() => setExplainRule(entry.rule)}
                  >
                    <span
                      className={`legend-swatch tj-${entry.rule}`}
                      aria-hidden="true"
                    />
                    {entry.name}
                  </button>
                </li>
              ))}
            </ul>
            <p className="card-text">{IZHAR_NOTE}</p>
          </div>
        ) : null}
        {explainRule ? (
          <div className="tajweed-explain" role="status">
            <p className="card-text">
              <strong>
                {TAJWEED_RULE_INFO[explainRule]?.name ?? explainRule}
              </strong>
              {". "}
              {TAJWEED_RULE_INFO[explainRule]?.explanation ??
                "Tanda ini datang dari data tajwid cpfair/quran-tajweed."}
            </p>
            <button
              type="button"
              className="secondary-button"
              onClick={() => setExplainRule(null)}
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
            Tutup aplikasi lalu buka lagi. Data bundelnya dimuat ulang dari
            aplikasi saat database lokal kosong.
          </p>
        </div>
      ) : (
        <div className="verse-list">
          {visibleVerses.map((verse) => (
            <article
              key={verse.verse_key}
              id={`verse-${verse.chapter_id}-${verse.verse_number}`}
              className={`verse-card${playingVerse === verse.verse_number ? " verse-playing" : ""}`}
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
                {tajweedEnabled && tajweed
                  ? applyColorSpans(verse.text_uthmani, [
                      ...(tajweed.verses[verse.verse_key] ?? []).map(
                        ([start, end, ruleIndex]) => ({
                          start,
                          end,
                          rule: tajweed.rules[ruleIndex],
                        }),
                      ),
                      ...extraSpansOf(verse),
                    ]).map((segment, index) =>
                      segment.rule ? (
                        <span
                          key={index}
                          className={`tj tj-${segment.rule}`}
                          onClick={() => setExplainRule(segment.rule)}
                        >
                          {segment.text}
                        </span>
                      ) : (
                        <span key={index}>{segment.text}</span>
                      ),
                    )
                  : verse.text_uthmani}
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
                  Terjemahan ayat ini tidak ada di data bundel.
                </p>
              )}
              <div className="verse-actions">
                <button
                  type="button"
                  className="verse-action"
                  onClick={() =>
                    playingVerse === verse.verse_number
                      ? toggleAudio()
                      : playVerse(verse.verse_number)
                  }
                >
                  {playingVerse === verse.verse_number && isPlaying
                    ? "Jeda murotal"
                    : "Putar ayat"}
                </button>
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

      {playingVerse !== null ? (
        <div className="mini-player glass" role="region" aria-label="Pemutar murotal">
          <div className="mini-player-info">
            <strong>
              {chapter ? chapter.name_simple : `Surah ${chapterNumber}`} ayat{" "}
              {playingVerse}
            </strong>
            <span>{reciterName(reciterId)}</span>
          </div>
          <button
            type="button"
            className="mini-player-button"
            disabled={playingVerse <= 1}
            onClick={() => playVerse(playingVerse - 1)}
            aria-label="Ayat sebelumnya"
          >
            Sebelumnya
          </button>
          <button
            type="button"
            className="mini-player-button mini-player-main"
            onClick={toggleAudio}
          >
            {isPlaying ? "Jeda" : "Putar"}
          </button>
          <button
            type="button"
            className="mini-player-button"
            disabled={playingVerse >= verses.length}
            onClick={() => playVerse(playingVerse + 1)}
            aria-label="Ayat berikutnya"
          >
            Berikutnya
          </button>
          <button
            type="button"
            className="mini-player-button"
            onClick={stopAudio}
          >
            Berhenti
          </button>
        </div>
      ) : null}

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

