import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getBookmarkList,
  getBookmarks,
  getChapters,
  getCounts,
  getHistory,
  getJuzBounds,
  getLastRead,
  getSyncState,
  getVerses,
  removeBookmark,
  setLastRead,
  toggleBookmark,
  type BookmarkEntry,
  type HistoryEntry,
  type JuzBound,
  type LastRead,
} from "../lib/db";
import {
  applyColorSpans,
  findExtraMarkSpans,
  findIzharSpans,
  findSuperscriptAlefSpans,
  findWaqfSpans,
  loadTajweedBundle,
  TAJWEED_RULE_INFO,
  type ColorSpan,
  type TajweedBundle,
} from "../lib/tajweed";
import { reciterName, verseAudioUrl } from "../lib/audio";
import { murotalNative } from "../lib/murotalNative";
import { shareNative } from "../lib/shareNative";
import { surahIntro } from "../lib/surahIntro";
import VerseSearch from "./VerseSearch";
import {
  loadSearchIndex,
  searchVerses,
  type SearchResult,
} from "../lib/search";
import { buildPages, loadPageStarts, type MushafPage } from "../lib/pages";
import KhatamCompact from "./KhatamCompact";
import {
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
  arabicFontSize: number;
  translationFontSize: number;
  showTranslation: boolean;
  onReaderOpenChange: (open: boolean) => void;
  openTarget: ReaderTarget | null;
  onOpenTargetDone: () => void;
  onLastReadChange: () => void;
  onMarkReadDone: () => void;
  initialListMode: "surah" | "juz" | "halaman" | "bookmark";
  initialReader: ReaderTarget | null;
  onPositionChange: (position: {
    listMode: "surah" | "juz" | "halaman" | "bookmark";
    reader: ReaderTarget | null;
  }) => void;
}

type View =
  | { kind: "list" }
  | { kind: "reader"; chapter: number; verse: number; fromJuz?: boolean };

const PAGE_SIZE = 40;

function Quran({
  reciterId,
  tajweedEnabled,
  arabicFontSize,
  translationFontSize,
  showTranslation,
  onReaderOpenChange,
  openTarget,
  onOpenTargetDone,
  onLastReadChange,
  onMarkReadDone,
  initialListMode,
  initialReader,
  onPositionChange,
}: QuranProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [counts, setCounts] = useState<SyncCounts>({ chapters: 0, verses: 0, juz: 0 });
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [juzBounds, setJuzBounds] = useState<JuzBound[]>([]);
  const [translationId, setTranslationId] = useState<number | null>(null);
  const [view, setView] = useState<View>(
    initialReader
      ? { kind: "reader", chapter: initialReader.chapter, verse: initialReader.verse }
      : { kind: "list" },
  );
  const [listMode, setListMode] = useState<"surah" | "juz" | "halaman" | "bookmark">(
    initialListMode,
  );
  const [bookmarkList, setBookmarkList] = useState<BookmarkEntry[]>([]);
  const [search, setSearch] = useState("");
  const [verseSearchOpen, setVerseSearchOpen] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [pages, setPages] = useState<MushafPage[]>([]);
  const [pagesError, setPagesError] = useState<string | null>(null);
  const [translationResults, setTranslationResults] = useState<SearchResult[]>([]);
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
    setBookmarkList(await getBookmarkList(state?.translation_id ?? null));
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

  // Tab Halaman: batas 604 halaman mushaf Madinah dari metadata
  // Tanzil, dimuat sekali saat tabnya dibuka.
  useEffect(() => {
    if (listMode !== "halaman" || pages.length > 0 || chapters.length === 0) return;
    let active = true;
    loadPageStarts()
      .then((starts) => {
        if (active) {
          setPages(
            buildPages(
              starts,
              chapters.map((chapter) => chapter.verses_count),
            ),
          );
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setPagesError(
            err instanceof Error ? err.message : "Data halaman gagal dimuat.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, [listMode, pages.length, chapters]);

  // Cari surah atau terjemahan seperti video acuan: hasil
  // terjemahan tampil berkelompok di bawah daftar surah.
  useEffect(() => {
    const query = search.trim();
    if (query.length < 2 || parseVerseKey(query)) {
      setTranslationResults([]);
      return;
    }
    let active = true;
    const timer = window.setTimeout(() => {
      loadSearchIndex()
        .then((index) => {
          if (!active) return;
          const { results } = searchVerses(index, query, 0, 30);
          setTranslationResults(
            results.filter((result) => result.matchedIn !== "arabic").slice(0, 10),
          );
        })
        .catch(() => {
          if (active) setTranslationResults([]);
        });
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search]);

  const lastPositionRef = useRef<string>("");
  useEffect(() => {
    const position = {
      listMode,
      reader:
        view.kind === "reader"
          ? { chapter: view.chapter, verse: view.verse }
          : null,
    };
    const key = JSON.stringify(position);
    if (key === lastPositionRef.current) return;
    lastPositionRef.current = key;
    onPositionChange(position);
  }, [listMode, view, onPositionChange]);

  const listModeRef = useRef(listMode);
  listModeRef.current = listMode;
  const viewRef = useRef(view);
  viewRef.current = view;
  const handleVisibleVerse = useCallback(
    (verse: number) => {
      const current = viewRef.current;
      if (current.kind !== "reader") return;
      onPositionChange({
        listMode: listModeRef.current,
        reader: { chapter: current.chapter, verse },
      });
    },
    [onPositionChange],
  );
  const handleReaderLastReadChange = useCallback(() => {
    void refresh();
    onLastReadChange();
  }, [refresh, onLastReadChange]);

  const hasData = counts.chapters > 0 && counts.verses > 0;
  const readerIsOpen = view.kind === "reader";

  useEffect(() => {
    onReaderOpenChange(readerIsOpen);
    return () => onReaderOpenChange(false);
  }, [readerIsOpen, onReaderOpenChange]);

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
        chapters={chapters}
        reciterId={reciterId}
        tajweedEnabled={tajweedEnabled}
        arabicFontSize={arabicFontSize}
        translationFontSize={translationFontSize}
        showTranslation={showTranslation}
        onBack={() => setView({ kind: "list" })}
        onNavigate={(chapterNumber) =>
          setView({ kind: "reader", chapter: chapterNumber, verse: 1 })
        }
        bismillahUnnumbered={view.fromJuz === true && view.chapter === 1}
        onMarkReadDone={onMarkReadDone}
        onVisibleVerse={handleVisibleVerse}
        onLastReadChange={handleReaderLastReadChange}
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
      <div className="quran-head">
        <h1 className="page-title">Al-Qur'an</h1>
        <KhatamCompact chapters={chapters} lastRead={lastRead} />
      </div>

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
              <span className="card-title">Terakhir baca</span>
              <span className="card-text">
                {chapters.find((c) => c.chapter_number === lastRead.chapter_id)
                  ?.name_simple ?? `Surah ${lastRead.chapter_id}`}
                , ayat {lastRead.verse_number}
              </span>
            </button>
          ) : null}

          <div className="segmented segmented-4 glass" role="tablist" aria-label="Daftar">
            <span
              className="segmented-indicator"
              style={{
                transform: `translateX(${
                  listMode === "surah" ? 0 : listMode === "juz" ? 100 : listMode === "halaman" ? 200 : 300
                }%)`,
              }}
              aria-hidden="true"
            />
            {(
              [
                ["surah", "Surah"],
                ["juz", "Juz"],
                ["halaman", "Halaman"],
                ["bookmark", "Bookmark"],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={listMode === mode}
                className={`segmented-item${listMode === mode ? " segmented-active" : ""}`}
                onClick={() => setListMode(mode)}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="search-box">
            <span className="search-label">Cari surah atau terjemahan, atau lompat ke ayat 2:255</span>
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

          {verseSearchOpen ? (
            <VerseSearch
              onClose={() => setVerseSearchOpen(false)}
              onOpen={(chapter, verse) => {
                setVerseSearchOpen(false);
                setView({ kind: "reader", chapter, verse });
              }}
            />
          ) : (
            <button
              type="button"
              className="secondary-button verse-search-open"
              onClick={() => setVerseSearchOpen(true)}
            >
              Cari ayat
            </button>
          )}

          {listMode === "bookmark" ? (
            <div className="list-card">
              {bookmarkList.length === 0 ? (
                <p className="card-text list-empty">
                  Belum ada bookmark. Ketuk Bookmark di ayat yang mau disimpan.
                </p>
              ) : (
                bookmarkList.map((bookmark) => (
                  <div key={bookmark.verse_key} className="bookmark-row">
                    <button
                      type="button"
                      className="list-row bookmark-main"
                      onClick={() =>
                        setView({
                          kind: "reader",
                          chapter: bookmark.chapter_id,
                          verse: bookmark.verse_number,
                        })
                      }
                    >
                      <span className="list-number">{bookmark.verse_number}</span>
                      <span className="list-main">
                        <span className="list-title">
                          {bookmark.chapter_name}, ayat {bookmark.verse_number}
                        </span>
                        {bookmark.translation ? (
                          <span className="list-sub bookmark-snippet">
                            {bookmark.translation}
                          </span>
                        ) : null}
                      </span>
                    </button>
                    <button
                      type="button"
                      className="bookmark-delete"
                      aria-label={`Hapus bookmark ${bookmark.chapter_name} ayat ${bookmark.verse_number}`}
                      onClick={async () => {
                        await removeBookmark(bookmark.verse_key);
                        setBookmarkList((prev) =>
                          prev.filter((item) => item.verse_key !== bookmark.verse_key),
                        );
                      }}
                    >
                      Hapus
                    </button>
                  </div>
                ))
              )}
            </div>
          ) : listMode === "surah" ? (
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
          ) : listMode === "halaman" ? (
            <div className="list-card">
              {pagesError ? (
                <p className="card-text list-empty">{pagesError}</p>
              ) : pages.length === 0 ? (
                <p className="card-text list-empty">Memuat halaman...</p>
              ) : (
                pages.map((page) => {
                  const startName =
                    chapters.find((c) => c.chapter_number === page.startChapter)
                      ?.name_simple ?? `Surah ${page.startChapter}`;
                  const endName =
                    chapters.find((c) => c.chapter_number === page.endChapter)
                      ?.name_simple ?? `Surah ${page.endChapter}`;
                  return (
                    <button
                      key={page.page}
                      type="button"
                      className="list-row page-row"
                      onClick={() =>
                        setView({
                          kind: "reader",
                          chapter: page.startChapter,
                          verse: page.startVerse,
                          fromJuz: page.startChapter === 1,
                        })
                      }
                    >
                      <span className="list-number">{page.page}</span>
                      <span className="list-main">
                        <span className="list-title">Halaman {page.page}</span>
                        <span className="list-sub">
                          {startName}: {page.startVerse} - {endName}: {page.endVerse}
                        </span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          ) : (
            <div className="list-card">
              {juzBounds.map((bound) => {
                const first = bound.ranges[0];
                const last = bound.ranges[bound.ranges.length - 1];
                const nameOf = (chapter: number) =>
                  chapters.find((c) => c.chapter_number === chapter)
                    ?.name_simple ?? `Surah ${chapter}`;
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
                          fromJuz: true,
                        });
                      }
                    }}
                  >
                    <span className="list-number">{bound.juz_number}</span>
                    <span className="list-main">
                      <span className="list-title">Juz {bound.juz_number}</span>
                      <span className="list-sub">
                        {first && last
                          ? `${nameOf(first.chapter)}: ${first.from} - ${nameOf(last.chapter)}: ${last.to}`
                          : "Batas juz tidak terbaca dari data"}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {listMode === "surah" && translationResults.length > 0 ? (
            <div className="list-card translation-results">
              <p className="search-group-label">Terjemahan</p>
              {translationResults.map((result) => (
                <button
                  key={`${result.entry.chapter}:${result.entry.verse}`}
                  type="button"
                  className="search-result"
                  onClick={() =>
                    setView({
                      kind: "reader",
                      chapter: result.entry.chapter,
                      verse: result.entry.verse,
                    })
                  }
                >
                  <span className="search-result-head">
                    <span>
                      {result.entry.chapterName}: {result.entry.verse}
                    </span>
                  </span>
                  <span className="search-result-arti">
                    {result.entry.translation}
                  </span>
                </button>
              ))}
            </div>
          ) : null}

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

export default memo(Quran);

function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="2" />
      {off ? (
        <path d="M4 20 20 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      ) : null}
    </svg>
  );
}

function Reader({
  chapterNumber,
  chapter,
  chapters,
  initialVerse,
  translationId,
  reciterId,
  tajweedEnabled,
  arabicFontSize,
  translationFontSize,
  showTranslation,
  onBack,
  onNavigate,
  onLastReadChange,
  onMarkReadDone,
  bismillahUnnumbered,
  onVisibleVerse,
}: {
  chapterNumber: number;
  chapter: Chapter | null;
  chapters: Chapter[];
  initialVerse: number;
  translationId: number | null;
  reciterId: string;
  tajweedEnabled: boolean;
  arabicFontSize: number;
  translationFontSize: number;
  showTranslation: boolean;
  onBack: () => void;
  onNavigate: (chapter: number) => void;
  onLastReadChange: () => void;
  onMarkReadDone: () => void;
  bismillahUnnumbered: boolean;
  onVisibleVerse: (verse: number) => void;
}) {
  const [verses, setVerses] = useState<Verse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [jump, setJump] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [longPressVerse, setLongPressVerse] = useState<Verse | null>(null);
  const [longPressClosing, setLongPressClosing] = useState(false);
  const closeLongPress = useCallback(() => {
    if (document.documentElement.classList.contains("reduce-motion")) {
      setLongPressVerse(null);
      return;
    }
    setLongPressClosing(true);
    window.setTimeout(() => {
      setLongPressVerse(null);
      setLongPressClosing(false);
    }, 220);
  }, []);
  const [selectVerseKey, setSelectVerseKey] = useState<string | null>(null);
  const longPressTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);
  const [tajweed, setTajweed] = useState<TajweedBundle | null>(null);
  const [explainRule, setExplainRule] = useState<string | null>(null);
  const [explainClosing, setExplainClosing] = useState(false);
  const closeExplain = useCallback(() => {
    if (document.documentElement.classList.contains("reduce-motion")) {
      setExplainRule(null);
      return;
    }
    setExplainClosing(true);
    window.setTimeout(() => {
      setExplainRule(null);
      setExplainClosing(false);
    }, 220);
  }, []);
  // Tekan di luar penjelasan tajwid menutupnya, tekan bagian berwarna
  // lain mengganti isinya.
  useEffect(() => {
    if (!explainRule) return;
    const onDocumentClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest(".tj, .tajweed-explain")) return;
      closeExplain();
    };
    document.addEventListener("click", onDocumentClick);
    const onScroll = () => closeExplain();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("click", onDocumentClick);
      window.removeEventListener("scroll", onScroll);
    };
  }, [explainRule, closeExplain]);
  const [bismillah, setBismillah] = useState<Verse | null>(null);
  const [playingVerse, setPlayingVerse] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [backgroundMode, setBackgroundMode] = useState(false);
  const [playerClosing, setPlayerClosing] = useState(false);
  const [hideActions, setHideActions] = useState(false);
  const [toolbarCompact, setToolbarCompact] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerClosing, setPickerClosing] = useState(false);
  const closePicker = useCallback(() => {
    const reduceMotion = document.documentElement.classList.contains(
      "reduce-motion",
    );
    if (reduceMotion) {
      setPickerOpen(false);
      return;
    }
    setPickerClosing(true);
    window.setTimeout(() => {
      setPickerOpen(false);
      setPickerClosing(false);
    }, 280);
  }, []);
  const [currentVerse, setCurrentVerse] = useState(initialVerse);
  const currentVerseRef = useRef(initialVerse);
  const [swipeDirection, setSwipeDirection] = useState<"next" | "prev" | null>(null);
  const [dragX, setDragX] = useState(0);
  const touchStartXRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const preloadRef = useRef<{ verse: number; audio: HTMLAudioElement } | null>(null);
  const playingVerseRef = useRef<number | null>(null);
  const backgroundRef = useRef(false);
  backgroundRef.current = backgroundMode;
  const closingTimerRef = useRef<number | null>(null);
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

  // Bismillah pembuka surah selain Al-Fatihah dan At-Taubah: teks dan arti
  // diambil apa adanya dari ayat 1:1 di bundel, bukan ayat surah ini.
  useEffect(() => {
    if (chapterNumber === 9 || (chapterNumber === 1 && !bismillahUnnumbered)) {
      setBismillah(null);
      return;
    }
    let active = true;
    getVerses(1, translationId)
      .then((first) => {
        if (active) setBismillah(first[0] ?? null);
      })
      .catch(() => {
        if (active) setBismillah(null);
      });
    return () => {
      active = false;
    };
  }, [chapterNumber, translationId, bismillahUnnumbered]);

  // Toolbar: scroll ke bawah, Kembali, kolom ayat, dan Cari menyusut ke
  // samping, mata dan murotal memisah tetap melayang. Scroll ke atas lagi
  // toolbar utuh kembali.
  useEffect(() => {
    const content = document.querySelector(".content");
    if (!content) return;
    let lastTop = content.scrollTop;
    const onScroll = () => {
      const top = content.scrollTop;
      if (top < 60) setToolbarCompact(false);
      else if (top - lastTop > 12) setToolbarCompact(true);
      else if (lastTop - top > 12) setToolbarCompact(false);
      lastTop = top;
    };
    content.addEventListener("scroll", onScroll, { passive: true });
    return () => content.removeEventListener("scroll", onScroll);
  }, [chapterNumber]);

  const extraSpansOf = useCallback(
    (verse: Verse): ColorSpan[] => {
      const existing = (tajweed?.verses[verse.verse_key] ?? []).map(
        ([start, end]) => ({ start, end }),
      );
      return [
        ...findWaqfSpans(verse.text_uthmani),
        ...findIzharSpans(verse.text_uthmani, existing),
        ...findSuperscriptAlefSpans(verse.text_uthmani, existing),
        ...findExtraMarkSpans(verse.text_uthmani, existing),
      ];
    },
    [tajweed],
  );

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const scrolledRef = useRef(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    // Pulihkan posisi jauh secara bertahap, jangan render ratusan kartu
    // ayat dalam satu frame, itu yang membuat aplikasi tidak merespons.
    setVisibleCount(PAGE_SIZE);
    setCurrentVerse(initialVerse);
    currentVerseRef.current = initialVerse;
    scrolledRef.current = false;
    if (initialVerse <= 1) {
      document.querySelector(".content")?.scrollTo({ top: 0 });
    }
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
    if (loading || verses.length === 0) return;
    const target = Math.min(
      verses.length,
      Math.max(PAGE_SIZE, initialVerse + 10),
    );
    if (visibleCount >= target) return;
    const timer = window.setTimeout(() => {
      setVisibleCount((count) => Math.min(count + PAGE_SIZE, target));
    }, 16);
    return () => window.clearTimeout(timer);
  }, [loading, verses.length, visibleCount, initialVerse]);

  useEffect(() => {
    if (loading || scrolledRef.current || initialVerse <= 1) return;
    if (visibleCount < initialVerse) return;
    const element = document.getElementById(`verse-${chapterNumber}-${initialVerse}`);
    if (element) {
      element.scrollIntoView({ block: "start" });
      scrolledRef.current = true;
    }
  }, [loading, verses, visibleCount, chapterNumber, initialVerse]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((count) => Math.min(count + PAGE_SIZE, verses.length));
        }
      },
      { rootMargin: "700px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [verses.length, visibleCount]);

  useEffect(() => {
    const cards = document.querySelectorAll<HTMLElement>("[data-verse-number]");
    if (cards.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const verseNumber = Number(
              (entry.target as HTMLElement).dataset.verseNumber,
            );
            if (verseNumber > 0 && verseNumber !== currentVerseRef.current) {
              currentVerseRef.current = verseNumber;
              setCurrentVerse(verseNumber);
              onVisibleVerse(verseNumber);
            }
          }
        }
      },
      { rootMargin: "-30% 0px -55% 0px" },
    );
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [visibleCount, verses.length, chapterNumber, onVisibleVerse]);

  const visibleVerses = useMemo(
    () =>
      verses
        .slice(0, visibleCount)
        .filter(
          (verse) =>
            !(bismillahUnnumbered && verse.chapter_id === 1 && verse.verse_number === 1),
        ),
    [verses, visibleCount, bismillahUnnumbered],
  );

  const clearPlayer = useCallback(() => {
    if (closingTimerRef.current !== null) {
      window.clearTimeout(closingTimerRef.current);
      closingTimerRef.current = null;
    }
    setPlayerClosing(false);
    playingVerseRef.current = null;
    setPlayingVerse(null);
    setIsPlaying(false);
  }, []);

  const stopAudio = useCallback(
    (animated = false) => {
      audioRef.current?.pause();
      preloadRef.current?.audio.pause();
      preloadRef.current = null;
      if (backgroundRef.current) {
        void murotalNative.stop().catch(() => undefined);
        setBackgroundMode(false);
      }
      const reduceMotion = document.documentElement.classList.contains(
        "reduce-motion",
      );
      if (animated && !reduceMotion && playingVerseRef.current !== null) {
        setIsPlaying(false);
        setPlayerClosing(true);
        closingTimerRef.current = window.setTimeout(clearPlayer, 340);
      } else {
        clearPlayer();
      }
    },
    [clearPlayer],
  );

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      preloadRef.current?.audio.pause();
      if (backgroundRef.current) {
        void murotalNative.stop().catch(() => undefined);
      }
    };
  }, []);

  const stopAudioRef = useRef(stopAudio);
  stopAudioRef.current = stopAudio;
  useEffect(() => {
    stopAudioRef.current();
    setToolbarCompact(false);
    setPickerOpen(false);
    setPickerClosing(false);
    setLongPressVerse(null);
    setSelectVerseKey(null);
  }, [chapterNumber]);

  // Tanpa mode latar belakang, keluar aplikasi menghentikan murotal.
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && !backgroundRef.current && audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Keadaan dari pemutar native mode latar belakang.
  useEffect(() => {
    if (!murotalNative.isAvailable()) return;
    let remove: (() => void) | null = null;
    let active = true;
    void murotalNative
      .addStateListener((state) => {
        if (!active || state.chapter !== chapterNumber) return;
        playingVerseRef.current = state.verse;
        setPlayingVerse(state.verse);
        setCurrentVerse(state.verse);
        setIsPlaying(state.playing);
        setVisibleCount((count) => Math.max(count, state.verse + 10));
        document
          .getElementById(`verse-${chapterNumber}-${state.verse}`)
          ?.scrollIntoView({ block: "center", behavior: "smooth" });
      })
      .then((fn) => {
        remove = fn;
      })
      .catch(() => undefined);
    return () => {
      active = false;
      remove?.();
    };
  }, [chapterNumber]);

  const preloadNext = useCallback(
    (verseNumber: number) => {
      const next = verseNumber + 1;
      if (next > versesRef.current.length) {
        preloadRef.current = null;
        return;
      }
      if (preloadRef.current?.verse === next) return;
      const audio = new Audio();
      audio.preload = "auto";
      audio.src = verseAudioUrl(chapterNumber, next, reciterId);
      audio.load();
      preloadRef.current = { verse: next, audio };
    },
    [chapterNumber, reciterId],
  );

  const playVerse = useCallback(
    (verseNumber: number) => {
      if (backgroundRef.current) {
        void murotalNative
          .start({
            chapter: chapterNumber,
            chapterName: chapter?.name_simple ?? `Surah ${chapterNumber}`,
            reciterName: reciterName(reciterId),
            startVerse: verseNumber,
            urls: versesRef.current.map((verse) =>
              verseAudioUrl(chapterNumber, verse.verse_number, reciterId),
            ),
          })
          .then(() => {
            playingVerseRef.current = verseNumber;
            setPlayingVerse(verseNumber);
            setCurrentVerse(verseNumber);
            setIsPlaying(true);
          })
          .catch(() =>
            setNotice(
              "Mode latar belakang gagal dimulai. Murotal streaming dari EQuran.id, jadi perlu internet.",
            ),
          );
        return;
      }
      // Pakai elemen yang sudah dimuat duluan bila ayatnya cocok, supaya
      // ganti ayat tanpa jeda muat.
      let audio: HTMLAudioElement;
      if (preloadRef.current?.verse === verseNumber) {
        audio = preloadRef.current.audio;
        preloadRef.current = null;
      } else {
        audio = audioRef.current ?? new Audio();
        audio.src = verseAudioUrl(chapterNumber, verseNumber, reciterId);
      }
      audioRef.current = audio;
      playingVerseRef.current = verseNumber;
      setPlayerClosing(false);
      setPlayingVerse(verseNumber);
      setCurrentVerse(verseNumber);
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
          stopAudio(true);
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
        .then(() => {
          setIsPlaying(true);
          preloadNext(verseNumber);
        })
        .catch(() => {
          stopAudio();
          setNotice(
            "Audio gagal diputar. Murotal streaming dari EQuran.id, jadi perlu internet.",
          );
        });
    },
    [reciterId, chapterNumber, chapter, stopAudio, preloadNext],
  );

  const toggleAudio = () => {
    if (playingVerse === null) return;
    if (backgroundMode) {
      const action = isPlaying ? murotalNative.pause() : murotalNative.resume();
      void action
        .then(() => setIsPlaying(!isPlaying))
        .catch(() =>
          setNotice(
            "Audio gagal diputar. Murotal streaming dari EQuran.id, jadi perlu internet.",
          ),
        );
      return;
    }
    const audio = audioRef.current;
    if (!audio) {
      playVerse(playingVerse);
      return;
    }
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      void audio
        .play()
        .then(() => {
          setIsPlaying(true);
          preloadNext(playingVerse);
        })
        .catch(() =>
          setNotice(
            "Audio gagal diputar. Murotal streaming dari EQuran.id, jadi perlu internet.",
          ),
        );
    }
  };

  const toggleBackground = () => {
    if (!murotalNative.isAvailable()) return;
    if (!backgroundMode) {
      const startVerse = playingVerse ?? currentVerse;
      audioRef.current?.pause();
      setBackgroundMode(true);
      backgroundRef.current = true;
      void murotalNative
        .start({
          chapter: chapterNumber,
          chapterName: chapter?.name_simple ?? `Surah ${chapterNumber}`,
          reciterName: reciterName(reciterId),
          startVerse,
          urls: verses.map((verse) =>
            verseAudioUrl(chapterNumber, verse.verse_number, reciterId),
          ),
        })
        .then(() => {
          playingVerseRef.current = startVerse;
          setPlayingVerse(startVerse);
          setCurrentVerse(startVerse);
          setIsPlaying(true);
          setNotice(
            "Mode latar belakang nyala. Murotal tetap jalan walau aplikasi ditutup, kontrolnya di notifikasi.",
          );
        })
        .catch(() => {
          setBackgroundMode(false);
          backgroundRef.current = false;
          setNotice(
            "Mode latar belakang gagal dimulai. Murotal streaming dari EQuran.id, jadi perlu internet.",
          );
        });
    } else {
      void murotalNative.stop().catch(() => undefined);
      setBackgroundMode(false);
      backgroundRef.current = false;
      setIsPlaying(false);
      if (playingVerse !== null) {
        const audio = audioRef.current ?? new Audio();
        audio.src = verseAudioUrl(chapterNumber, playingVerse, reciterId);
        audioRef.current = audio;
      }
      setNotice(
        "Mode latar belakang mati. Keluar aplikasi, murotal berhenti.",
      );
    }
  };

  const markRead = async (verse: Verse) => {
    await setLastRead(verse.chapter_id, verse.verse_number);
    setLongPressVerse(null);
    onLastReadChange();
    onMarkReadDone();
  };

  const copyVerse = async (verse: Verse) => {
    const text = verse.translation
      ? `${verse.text_uthmani}\n${verse.translation}\n(${verse.verse_key})`
      : `${verse.text_uthmani}\n(${verse.verse_key})`;
    try {
      await navigator.clipboard.writeText(text);
      showToast("Teks tersalin");
    } catch {
      setNotice("Salin gagal di perangkat ini. Coba tombol bagikan.");
    }
  };

  const shareVerse = async (verse: Verse) => {
    const text = verse.translation
      ? `${verse.text_uthmani}\n${verse.translation}\n(${verse.verse_key})`
      : `${verse.text_uthmani}\n(${verse.verse_key})`;
    const title = `${chapter?.name_simple ?? `Surah ${verse.chapter_id}`} ayat ${verse.verse_number}`;
    if (shareNative.isAvailable()) {
      try {
        await shareNative.share(title, text);
      } catch {
        setNotice("Bagikan gagal dibuka di perangkat ini. Coba tombol Salin.");
      }
    } else if (navigator.share) {
      try {
        await navigator.share({ title, text });
      } catch {
        // Pengguna membatalkan bagikan, tidak perlu pesan.
      }
    } else {
      await copyVerse(verse);
    }
  };

  const goSurah = (direction: "next" | "prev") => {
    const target = direction === "next" ? chapterNumber + 1 : chapterNumber - 1;
    if (target < 1 || target > 114) return;
    setSwipeDirection(direction);
    onNavigate(target);
  };

  const jumpToVerse = () => {
    const target = Number(jump);
    if (!Number.isInteger(target) || target < 1 || target > verses.length) {
      setNotice(`Nomor ayat harus antara 1 dan ${verses.length}.`);
      return;
    }
    setCurrentVerse(target);
    setVisibleCount((count) => Math.max(count, target + 10));
    window.setTimeout(() => {
      document
        .getElementById(`verse-${chapterNumber}-${target}`)
        ?.scrollIntoView({ block: "start" });
    }, 50);
  };

  const floatingVerse = playingVerse ?? currentVerse;

  const renderArabic = (verse: Verse) =>
    tajweedEnabled && tajweed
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
              onClick={() => { setExplainClosing(false); setExplainRule(segment.rule); }}
            >
              {segment.text}
            </span>
          ) : (
            <span key={index}>{segment.text}</span>
          ),
        )
      : verse.text_uthmani;

  return (
    <section className="page reader" aria-label="Halaman baca">
      <div
        className={`surah-pill glass${swipeDirection ? ` surah-pill-${swipeDirection}` : ""}`}
        role="group"
        aria-label="Nama surah, geser dari kanan ke kiri untuk surah berikutnya"
        onTouchStart={(event) => {
          touchStartXRef.current = event.touches[0]?.clientX ?? null;
        }}
        onTouchMove={(event) => {
          const startX = touchStartXRef.current;
          if (startX === null) return;
          const delta = (event.touches[0]?.clientX ?? startX) - startX;
          setDragX(Math.max(-72, Math.min(72, delta)));
        }}
        onTouchEnd={(event) => {
          const startX = touchStartXRef.current;
          touchStartXRef.current = null;
          setDragX(0);
          if (startX === null) return;
          const delta = (event.changedTouches[0]?.clientX ?? startX) - startX;
          // Geser dari kanan ke kiri: surah berikutnya. Sebaliknya: sebelumnya.
          if (delta <= -48) {
            event.preventDefault();
            goSurah("next");
          } else if (delta >= 48) {
            event.preventDefault();
            goSurah("prev");
          }
        }}
        onTouchCancel={() => {
          touchStartXRef.current = null;
          setDragX(0);
        }}
      >
        <button
          type="button"
          className="surah-pill-arrow"
          disabled={chapterNumber >= 114}
          onClick={() => goSurah("next")}
          aria-label="Surah berikutnya"
        >
          ‹
        </button>
        <span
          className="surah-pill-name"
          key={chapterNumber}
          style={
            dragX !== 0
              ? { transform: `translateX(${dragX}px)`, animation: "none" }
              : undefined
          }
        >
          {chapter ? chapter.name_simple : `Surah ${chapterNumber}`}
          {chapter ? (
            <span lang="ar" dir="rtl" className="surah-pill-arabic">
              {chapter.name_arabic}
            </span>
          ) : null}
        </span>
        <button
          type="button"
          className="surah-pill-arrow"
          disabled={chapterNumber <= 1}
          onClick={() => goSurah("prev")}
          aria-label="Surah sebelumnya"
        >
          ›
        </button>
        <button
          type="button"
          className="surah-pill-arrow surah-picker-button"
          onClick={() => setPickerOpen(true)}
          aria-label="Pilih surah lain"
          aria-haspopup="dialog"
        >
          ☰
        </button>
      </div>

      {pickerOpen ? (
        <div
          className={`surah-picker-backdrop${pickerClosing ? " surah-picker-closing" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label="Pilih surah"
          onClick={closePicker}
        >
          <div
            className={`surah-picker glass${pickerClosing ? " surah-picker-closing" : ""}`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="surah-picker-head">
              <strong>Pilih surah</strong>
              <button
                type="button"
                className="secondary-button"
                onClick={closePicker}
              >
                Tutup
              </button>
            </div>
            <div className="surah-picker-list">
              {chapters.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`surah-picker-item${item.chapter_number === chapterNumber ? " surah-picker-active" : ""}`}
                  onClick={() => {
                    closePicker();
                    if (item.chapter_number !== chapterNumber) {
                      setSwipeDirection(
                        item.chapter_number > chapterNumber ? "next" : "prev",
                      );
                      onNavigate(item.chapter_number);
                    }
                  }}
                >
                  <span className="list-number">{item.chapter_number}</span>
                  <span className="list-main">
                    <span className="list-title">{item.name_simple}</span>
                    <span className="list-sub">
                      {item.translated_name ? `${item.translated_name}, ` : ""}
                      {item.verses_count} ayat
                    </span>
                  </span>
                  <span className="list-arabic" lang="ar" dir="rtl">
                    {item.name_arabic}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <div
        className={`reader-toolbar${toolbarCompact ? " reader-toolbar-compact" : ""}`}
        role="group"
        aria-label="Kontrol halaman baca"
      >
        <div className="toolbar-main glass" aria-hidden={toolbarCompact}>
          <button
            type="button"
            className="toolbar-back"
            tabIndex={toolbarCompact ? -1 : 0}
            onClick={onBack}
          >
            ‹ Kembali
          </button>
          <span className="toolbar-jump">
            <input
              className="toolbar-jump-input"
              value={jump}
              tabIndex={toolbarCompact ? -1 : 0}
              onChange={(event) => setJump(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") jumpToVerse();
              }}
              placeholder="Ayat"
              inputMode="numeric"
              aria-label="Cari ayat"
            />
            <button
              type="button"
              className="toolbar-jump-button"
              tabIndex={toolbarCompact ? -1 : 0}
              onClick={jumpToVerse}
            >
              Cari
            </button>
          </span>
        </div>
        <div className="toolbar-float glass">
          <button
            type="button"
            className={`toolbar-icon-button${hideActions ? " toolbar-icon-active" : ""}`}
            aria-pressed={hideActions}
            aria-label={hideActions ? "Tampilkan tombol ayat" : "Sembunyikan tombol ayat"}
            onClick={() => setHideActions((value) => !value)}
          >
            <EyeIcon off={hideActions} />
          </button>
          <button
            type="button"
            className="toolbar-murotal"
            aria-label={
              playingVerse === floatingVerse && isPlaying
                ? `Jeda murotal ayat ${floatingVerse}`
                : `Putar murotal ayat ${floatingVerse}`
            }
            onClick={() =>
              playingVerse === floatingVerse ? toggleAudio() : playVerse(floatingVerse)
            }
          >
            <span className="toolbar-murotal-icon" aria-hidden="true">
              {playingVerse === floatingVerse && isPlaying ? "❚❚" : "▶"}
            </span>
            <span className="toolbar-murotal-verse">{floatingVerse}</span>
          </button>
        </div>
      </div>

      {chapter ? (
        <p className="reader-meta">
          {surahIntro(chapter.chapter_number) ??
            `${chapter.verses_count} ayat.`}
        </p>
      ) : null}

      {notice ? (
        <p className="reader-notice" role="status">
          {notice}
        </p>
      ) : null}
      {explainRule ? (
        <div
          className={`tajweed-explain glass${explainClosing ? " tajweed-explain-closing" : ""}`}
          role="status"
        >
          <button
            type="button"
            className="tajweed-explain-close"
            aria-label="Tutup penjelasan tajwid"
            onClick={closeExplain}
          >
            ×
          </button>
          <p className="card-text">
            <strong>{TAJWEED_RULE_INFO[explainRule]?.name ?? explainRule}</strong>
            {". "}
            {TAJWEED_RULE_INFO[explainRule]?.explanation ??
              "Tanda ini datang dari data tajwid cpfair/quran-tajweed."}
          </p>
        </div>
      ) : null}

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
          {bismillah ? (
            <article className="verse-card bismillah-card" aria-label="Bismillah">
              <p
                className="verse-arabic bismillah-arabic"
                lang="ar"
                dir="rtl"
                style={{ fontSize: arabicFontSize }}
              >
                {renderArabic(bismillah)}
              </p>
              {showTranslation && bismillah.translation ? (
                <p
                  className="verse-translation bismillah-translation"
                  style={{ fontSize: translationFontSize }}
                >
                  {bismillah.translation}
                </p>
              ) : null}
            </article>
          ) : null}
          {visibleVerses.map((verse) => (
            <article
              key={verse.verse_key}
              id={`verse-${verse.chapter_id}-${verse.verse_number}`}
              data-verse-number={verse.verse_number}
              className={`verse-card${playingVerse === verse.verse_number ? " verse-playing" : ""}${selectVerseKey === verse.verse_key ? " verse-selectable" : ""}`}
              onPointerDown={(event) => {
                // Tahan ayat memunculkan bar Tandai terakhir dibaca dan
                // Pilih teks di semua keadaan, tombol disembunyikan
                // atau tidak. Menahan tombol di dalam kartu bukan
                // menahan ayat, jadi lewati.
                if ((event.target as HTMLElement).closest("button, a, input")) return;
                if (longPressTimerRef.current !== null) {
                  window.clearTimeout(longPressTimerRef.current);
                }
                longPressTimerRef.current = window.setTimeout(() => {
                  setLongPressVerse(verse);
                }, 550);
              }}
              onPointerUp={() => {
                if (longPressTimerRef.current !== null) {
                  window.clearTimeout(longPressTimerRef.current);
                  longPressTimerRef.current = null;
                }
              }}
              onPointerLeave={() => {
                if (longPressTimerRef.current !== null) {
                  window.clearTimeout(longPressTimerRef.current);
                  longPressTimerRef.current = null;
                }
              }}
              onContextMenu={(event) => {
                if (selectVerseKey !== verse.verse_key) {
                  event.preventDefault();
                }
              }}
            >
              <div className="verse-head">
                <span className="verse-info">
                  {verse.juz_number ? `Juz ${verse.juz_number}` : ""}
                  {verse.juz_number && verse.page_number ? ", " : ""}
                  {verse.page_number ? `halaman ${verse.page_number}` : ""}
                </span>
                <span className="verse-key">{verse.verse_key}</span>
              </div>
              <p
                className="verse-arabic"
                lang="ar"
                dir="rtl"
                style={{ fontSize: arabicFontSize }}
              >
                {renderArabic(verse)}
              </p>
              {!showTranslation ? null : verse.translation ? (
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
              {!hideActions ? (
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
              ) : null}
            </article>
          ))}
          {visibleCount < verses.length ? (
            <div ref={sentinelRef} className="verse-sentinel" aria-hidden="true" />
          ) : null}
        </div>
      )}

      {longPressVerse ? (
        <div
          className={`longpress-backdrop${longPressClosing ? " longpress-closing" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label="Pilihan ayat"
          onClick={closeLongPress}
        >
          <div
            className={`longpress-bar glass${longPressClosing ? " longpress-closing" : ""}`}
            role="menu"
            onClick={(event) => event.stopPropagation()}
          >
            <span className="longpress-label">
              {chapter?.name_simple ?? `Surah ${chapterNumber}`} ayat{" "}
              {longPressVerse.verse_number}
            </span>
            <button
              type="button"
              className="longpress-button"
              onClick={() => void markRead(longPressVerse)}
            >
              Tandai terakhir dibaca
            </button>
            <button
              type="button"
              className="longpress-button"
              onClick={() => {
                const verse = longPressVerse;
                setSelectVerseKey(verse.verse_key);
                setLongPressVerse(null);
                window.setTimeout(() => {
                  const card = document.getElementById(
                    `verse-${verse.chapter_id}-${verse.verse_number}`,
                  );
                  const arabic = card?.querySelector(".verse-arabic");
                  if (arabic) {
                    const range = document.createRange();
                    range.selectNodeContents(arabic);
                    const selection = window.getSelection();
                    selection?.removeAllRanges();
                    selection?.addRange(range);
                  }
                }, 60);
              }}
            >
              Pilih teks
            </button>
          </div>
        </div>
      ) : null}

      {toast ? (
        <div className="toast glass" role="status">
          {toast}
        </div>
      ) : null}

      {playingVerse !== null ? (
        <div
          className={`mini-player glass${playerClosing ? " mini-player-closing" : ""}`}
          role="region"
          aria-label="Pemutar murotal"
        >
          <div className="mini-player-info">
            <strong>
              {chapter ? chapter.name_simple : `Surah ${chapterNumber}`} ayat{" "}
              {playingVerse}
            </strong>
            <span>
              {reciterName(reciterId)}
              {backgroundMode ? ", latar belakang nyala" : ""}
            </span>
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
          {murotalNative.isAvailable() ? (
            <button
              type="button"
              className={`mini-player-button${backgroundMode ? " mini-player-main" : ""}`}
              aria-pressed={backgroundMode}
              onClick={toggleBackground}
            >
              Latar belakang: {backgroundMode ? "nyala" : "mati"}
            </button>
          ) : null}
          <button
            type="button"
            className="mini-player-button"
            onClick={() => stopAudio(true)}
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

