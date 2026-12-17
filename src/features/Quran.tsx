import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  getBookmarkList,
  getBookmarks,
  getChapters,
  getCounts,
  getHistory,
  getJuzBounds,
  getLastRead,
  getVerses,
  removeBookmark,
  setLastRead,
  toggleBookmark,
  type BookmarkEntry,
  type HistoryEntry,
  type JuzBound,
  type LastRead,
  BUNDLE_TRANSLATION_ID,
  ENGLISH_TRANSLATION_ID,
} from "../lib/db";
import {
  applyColorSpans,
  findAdditionalTajweedSpans,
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
import { SURAH_MEANING_EN, TAJWEED_EN, type Language } from "../lib/i18n";
import VerseSearch from "./VerseSearch";
import {
  loadSearchIndex,
  searchVerses,
  type SearchResult,
} from "../lib/search";
import {
  buildPages,
  loadPageStarts,
  pageOfVerse,
  type MushafPage,
} from "../lib/pages";
import KhatamCompact from "./KhatamCompact";
import {
  parseVerseKey,
  type Chapter,
  type SyncCounts,
  type Verse,
} from "../lib/quran";

export type ReaderMode = "surah" | "juz" | "halaman";

export interface ReaderTarget {
  chapter: number;
  verse: number;
  mode?: ReaderMode;
  page?: number;
}

interface QuranProps {
  // Menu Al-Qur'an tetap terpasang saat menu lain dibuka supaya
  // pindah menu tidak memuat ulang data dan tidak nyendat.
  // active menandai menu ini yang sedang kelihatan.
  active: boolean;
  reciterId: string;
  tajweedEnabled: boolean;
  arabicFontSize: number;
  translationFontSize: number;
  showTranslation: boolean;
  language: Language;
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
  | {
      kind: "reader";
      chapter: number;
      verse: number;
      mode: ReaderMode;
      page?: number;
      swipe?: "next" | "prev";
    };

const PAGE_SIZE = 40;

function Quran({
  active,
  reciterId,
  tajweedEnabled,
  arabicFontSize,
  translationFontSize,
  showTranslation,
  language,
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
      ? {
          kind: "reader",
          chapter: initialReader.chapter,
          verse: initialReader.verse,
          mode: initialReader.mode ?? "surah",
          page: initialReader.page,
        }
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

  const effectiveTranslationId =
    language === "en" ? ENGLISH_TRANSLATION_ID : BUNDLE_TRANSLATION_ID;

  const refresh = useCallback(async () => {
    const [nextCounts, nextChapters, nextJuz, nextHistory, nextLastRead] =
      await Promise.all([
        getCounts(),
        getChapters(),
        getJuzBounds(),
        getHistory(),
        getLastRead(),
      ]);
    setBookmarkList(await getBookmarkList(effectiveTranslationId));
    setCounts(nextCounts);
    setChapters(nextChapters);
    setJuzBounds(nextJuz);
    setTranslationId(effectiveTranslationId);
    setHistory(nextHistory);
    setLastReadState(nextLastRead);
  }, [effectiveTranslationId]);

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
      setView({
        kind: "reader",
        chapter: openTarget.chapter,
        verse: openTarget.verse,
        mode: openTarget.mode ?? "surah",
        page: openTarget.page,
      });
      if (openTarget.mode) setListMode(openTarget.mode);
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
      loadSearchIndex(language)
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
  }, [search, language]);

  const lastPositionRef = useRef<string>("");
  useEffect(() => {
    const position = {
      listMode,
      reader:
        view.kind === "reader"
          ? {
              chapter: view.chapter,
              verse: view.verse,
              mode: view.mode,
              page: view.page,
            }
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
    (chapter: number, verse: number, page?: number) => {
      const current = viewRef.current;
      if (current.kind !== "reader") return;
      onPositionChange({
        listMode: listModeRef.current,
        reader: { chapter, verse, mode: current.mode, page },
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
    onReaderOpenChange(readerIsOpen && active);
    return () => onReaderOpenChange(false);
  }, [readerIsOpen, active, onReaderOpenChange]);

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
          <p className="card-text">
            Bookmark dan tanda terakhir baca tidak dihapus.
          </p>
          <button
            type="button"
            className="primary-button"
            onClick={() => {
              setLoading(true);
              setError(null);
              refresh()
                .catch((err: unknown) => {
                  setError(
                    err instanceof Error
                      ? err.message
                      : "Database lokal gagal dibuka. Tutup aplikasi lalu buka lagi.",
                  );
                })
                .finally(() => setLoading(false));
            }}
          >
            Coba lagi
          </button>
        </div>
      </section>
    );
  }

  if (view.kind === "reader") {
    const chapter = chapters.find((item) => item.chapter_number === view.chapter);
    return (
      <Reader
        active={active}
        key={`${language}-${view.mode}-${view.chapter}-${view.verse}-${view.page ?? ""}`}
        chapterNumber={view.chapter}
        chapter={chapter ?? null}
        initialVerse={view.verse}
        mode={view.mode}
        initialPage={view.page}
        translationId={translationId}
        chapters={chapters}
        reciterId={reciterId}
        tajweedEnabled={tajweedEnabled}
        arabicFontSize={arabicFontSize}
        translationFontSize={translationFontSize}
        showTranslation={showTranslation}
        language={language}
        onBack={() => setView({ kind: "list" })}
        swipeDirection={view.swipe ?? null}
        onNavigate={(chapterNumber, swipe) =>
          setView({
            kind: "reader",
            chapter: chapterNumber,
            verse: 1,
            mode: view.mode === "halaman" ? "surah" : view.mode,
            swipe,
          })
        }
        bismillahUnnumbered={view.mode === "juz" && view.chapter === 1}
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
        <div className="quran-title-wrap">
          <h1 className="page-title">Al-Qur'an</h1>
          {hasData && lastRead ? (
            <button
              type="button"
              className="quran-continue"
              onClick={() =>
                setView({
                  kind: "reader",
                  chapter: lastRead.chapter_id,
                  verse: lastRead.verse_number,
                  mode: "surah",
                })
              }
            >
              <span className="quran-continue-line">Terakhir baca</span>
              <span className="quran-continue-sub">
                Surah{" "}
                {chapters.find((c) => c.chapter_number === lastRead.chapter_id)
                  ?.name_simple ?? lastRead.chapter_id}{" "}
                ayat {lastRead.verse_number}
              </span>
            </button>
          ) : null}
        </div>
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
                  mode: "surah",
                })
              }
            >
              Buka {jumpTarget.chapter}:{jumpTarget.verse}
            </button>
          ) : null}

          {verseSearchOpen ? (
            <VerseSearch
            language={language}
              onClose={() => setVerseSearchOpen(false)}
              onOpen={(chapter, verse) => {
                setVerseSearchOpen(false);
                setView({ kind: "reader", chapter, verse, mode: "surah" });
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
                          mode: "surah",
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
                        mode: "surah",
                      })
                    }
                  >
                    <span className="list-number">{chapter.chapter_number}</span>
                    <span className="list-main">
                      <span className="list-title">{chapter.name_simple}</span>
                      <span className="list-sub">
                        {(language === "en" ? SURAH_MEANING_EN[chapter.chapter_number - 1] : chapter.translated_name) ? `${language === "en" ? SURAH_MEANING_EN[chapter.chapter_number - 1] : chapter.translated_name}, ` : ""}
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
                          mode: "halaman",
                          page: page.page,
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
                          mode: "juz",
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
                      mode: "surah",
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
                        mode: "surah",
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

// Garis scroll khaki di kiri halaman baca, seperti foto acuan
// Yaff: kelihatan posisi baca di mana. Batangnya mengikuti
// guliran .content, panjangnya sebanding bagian yang terlihat.
// Bisa ditekan dan ditarik buat geser cepat, bukan cuma penanda.
function ReaderScrollBar({ deps }: { deps: unknown }) {
  const [thumb, setThumb] = useState<{ top: number; height: number } | null>(
    null,
  );
  const [dragging, setDragging] = useState(false);
  const thumbRef = useRef<{ top: number; height: number } | null>(null);
  thumbRef.current = thumb;
  const dragRef = useRef<{ grabOffset: number } | null>(null);
  useEffect(() => {
    const content = document.querySelector<HTMLElement>(".content");
    if (!content) return;
    let raf: number | null = null;
    const update = () => {
      raf = null;
      const max = content.scrollHeight - content.clientHeight;
      if (max <= 0) {
        setThumb(null);
        return;
      }
      const height = Math.max(
        8,
        (content.clientHeight / content.scrollHeight) * 100,
      );
      const top = (content.scrollTop / max) * (100 - height);
      setThumb({ top, height });
    };
    const onScroll = () => {
      if (raf === null) raf = window.requestAnimationFrame(update);
    };
    update();
    content.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const timer = window.setTimeout(update, 350);
    return () => {
      content.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.clearTimeout(timer);
      if (raf !== null) window.cancelAnimationFrame(raf);
    };
  }, [deps]);
  if (!thumb) return null;

  const scrollToPointer = (track: HTMLElement, clientY: number) => {
    const content = document.querySelector<HTMLElement>(".content");
    const current = thumbRef.current;
    if (!content || !current) return;
    const rect = track.getBoundingClientRect();
    const thumbHeight = Math.max(28, (current.height / 100) * rect.height);
    const grab = dragRef.current?.grabOffset ?? thumbHeight / 2;
    const topPx = Math.min(
      rect.height - thumbHeight,
      Math.max(0, clientY - rect.top - grab),
    );
    const ratio =
      rect.height - thumbHeight <= 0
        ? 0
        : topPx / (rect.height - thumbHeight);
    content.scrollTop = ratio * (content.scrollHeight - content.clientHeight);
  };

  return (
    <div
      className={`reader-scrollbar${dragging ? " reader-scrollbar-dragging" : ""}`}
      role="slider"
      aria-label="Garis scroll, tarik untuk geser cepat"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(
        thumb.height >= 100
          ? 0
          : (thumb.top / Math.max(1, 100 - thumb.height)) * 100,
      )}
      onPointerDown={(event) => {
        const track = event.currentTarget;
        const rect = track.getBoundingClientRect();
        const thumbHeight = Math.max(28, (thumb.height / 100) * rect.height);
        const thumbTop = (thumb.top / 100) * rect.height;
        const y = event.clientY - rect.top;
        // Tekan di batang: tarik dari titik itu. Tekan di luar
        // batang: lompat ke situ, batang berpusat di jari.
        dragRef.current = {
          grabOffset:
            y >= thumbTop && y <= thumbTop + thumbHeight
              ? y - thumbTop
              : thumbHeight / 2,
        };
        setDragging(true);
        track.setPointerCapture(event.pointerId);
        scrollToPointer(track, event.clientY);
      }}
      onPointerMove={(event) => {
        if (dragRef.current) scrollToPointer(event.currentTarget, event.clientY);
      }}
      onPointerUp={() => {
        dragRef.current = null;
        setDragging(false);
      }}
      onPointerCancel={() => {
        dragRef.current = null;
        setDragging(false);
      }}
      onTouchStart={(event) => event.stopPropagation()}
      onTouchMove={(event) => event.stopPropagation()}
    >
      <span
        className="reader-scrollbar-thumb"
        style={{ top: `${thumb.top}%`, height: `${thumb.height}%` }}
      />
    </div>
  );
}

function Reader({
  active,
  chapterNumber,
  chapter,
  chapters,
  initialVerse,
  mode,
  initialPage,
  translationId,
  reciterId,
  tajweedEnabled,
  arabicFontSize,
  translationFontSize,
  showTranslation,
  language,
  onBack,
  onNavigate,
  swipeDirection: initialSwipeDirection,
  onLastReadChange,
  onMarkReadDone,
  bismillahUnnumbered,
  onVisibleVerse,
}: {
  chapterNumber: number;
  chapter: Chapter | null;
  chapters: Chapter[];
  initialVerse: number;
  mode: ReaderMode;
  initialPage?: number;
  translationId: number | null;
  reciterId: string;
  tajweedEnabled: boolean;
  arabicFontSize: number;
  translationFontSize: number;
  showTranslation: boolean;
  language: Language;
  onBack: () => void;
  onNavigate: (chapter: number, swipe?: "next" | "prev") => void;
  swipeDirection: "next" | "prev" | null;
  onLastReadChange: () => void;
  onMarkReadDone: () => void;
  bismillahUnnumbered: boolean;
  onVisibleVerse: (chapter: number, verse: number, page?: number) => void;
  active: boolean;
}) {
  const isPageMode = mode === "halaman";
  const [verses, setVerses] = useState<Verse[]>([]);
  const [mushafPages, setMushafPages] = useState<MushafPage[]>([]);
  const [currentPage, setCurrentPage] = useState<number | null>(
    initialPage ?? null,
  );
  const [loadedThroughPage, setLoadedThroughPage] = useState<number | null>(
    null,
  );
  const [appendingPages, setAppendingPages] = useState(false);
  const chapterVersesCacheRef = useRef(new Map<number, Verse[]>());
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
  const [playingChapter, setPlayingChapter] = useState<number | null>(null);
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
  const [currentChapter, setCurrentChapter] = useState(chapterNumber);
  const currentVerseRef = useRef(initialVerse);
  const currentChapterRef = useRef(chapterNumber);
  const [swipeDirection, setSwipeDirection] = useState<
    "next" | "prev" | null
  >(initialSwipeDirection);
  const [dragX, setDragX] = useState(0);
  const touchStartXRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const preloadRef = useRef<{
    chapter: number;
    verse: number;
    audio: HTMLAudioElement;
  } | null>(null);
  const playingVerseRef = useRef<number | null>(null);
  const playingChapterRef = useRef<number | null>(null);
  const backgroundRef = useRef(false);
  backgroundRef.current = backgroundMode;
  const activeRef = useRef(active);
  activeRef.current = active;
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
    if (
      !isPageMode &&
      (chapterNumber === 9 || (chapterNumber === 1 && !bismillahUnnumbered))
    ) {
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
  }, [chapterNumber, translationId, bismillahUnnumbered, isPageMode]);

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
        ([start, end, ruleIndex]) => ({
          start,
          end,
          rule: tajweed?.rules[ruleIndex] ?? "",
        }),
      );
      return [
        ...findWaqfSpans(verse.text_uthmani),
        ...findIzharSpans(verse.text_uthmani, existing),
        ...findSuperscriptAlefSpans(verse.text_uthmani, existing),
        ...findExtraMarkSpans(verse.text_uthmani, existing),
        ...findAdditionalTajweedSpans(verse.text_uthmani, existing),
      ];
    },
    [tajweed],
  );

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const scrolledRef = useRef(false);
  const pageStripRef = useRef<HTMLDivElement | null>(null);

  const getChapterVerses = useCallback(
    async (chapterId: number): Promise<Verse[]> => {
      const cached = chapterVersesCacheRef.current.get(chapterId);
      if (cached) return cached;
      const loaded = await getVerses(chapterId, translationId);
      chapterVersesCacheRef.current.set(chapterId, loaded);
      return loaded;
    },
    [translationId],
  );

  // Ayat satu rentang halaman mushaf, bisa lintas surah. Nomor
  // halaman ditempel ke salinan ayat dari batas Tanzil, teks ayat
  // dan terjemahannya tidak diubah.
  const loadPageRange = useCallback(
    async (pages: MushafPage[], from: number, to: number): Promise<Verse[]> => {
      const result: Verse[] = [];
      for (let pageNumber = from; pageNumber <= to; pageNumber += 1) {
        const page = pages[pageNumber - 1];
        if (!page) continue;
        for (
          let chapterId = page.startChapter;
          chapterId <= page.endChapter;
          chapterId += 1
        ) {
          const chapterVerses = await getChapterVerses(chapterId);
          const fromVerse =
            chapterId === page.startChapter ? page.startVerse : 1;
          const toVerse =
            chapterId === page.endChapter
              ? page.endVerse
              : chapterVerses.length;
          for (const verse of chapterVerses) {
            if (verse.verse_number >= fromVerse && verse.verse_number <= toVerse) {
              result.push({ ...verse, page_number: pageNumber });
            }
          }
        }
      }
      return result;
    },
    [getChapterVerses],
  );

  const openPage = useCallback(
    async (pageNumber: number) => {
      if (!isPageMode || mushafPages.length === 0) return;
      const page = mushafPages[pageNumber - 1];
      if (!page) return;
      setLoading(true);
      try {
        const through = Math.min(604, pageNumber + 1);
        const [nextVerses, nextBookmarks] = await Promise.all([
          loadPageRange(mushafPages, pageNumber, through),
          getBookmarks(),
        ]);
        setVerses(nextVerses);
        setBookmarks(nextBookmarks);
        setLoadedThroughPage(through);
        setCurrentPage(pageNumber);
        setCurrentChapter(page.startChapter);
        setCurrentVerse(page.startVerse);
        currentChapterRef.current = page.startChapter;
        currentVerseRef.current = page.startVerse;
        onVisibleVerse(page.startChapter, page.startVerse, pageNumber);
        document.querySelector(".content")?.scrollTo({ top: 0 });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Halaman gagal dimuat dari data lokal.",
        );
      } finally {
        setLoading(false);
      }
    },
    [isPageMode, mushafPages, loadPageRange, onVisibleVerse],
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    // Pulihkan posisi jauh secara bertahap, jangan render ratusan kartu
    // ayat dalam satu frame, itu yang membuat aplikasi tidak merespons.
    setVisibleCount(PAGE_SIZE);
    setCurrentVerse(initialVerse);
    setCurrentChapter(chapterNumber);
    currentVerseRef.current = initialVerse;
    currentChapterRef.current = chapterNumber;
    scrolledRef.current = false;
    if (!isPageMode && initialVerse <= 1) {
      document.querySelector(".content")?.scrollTo({ top: 0 });
    }
    void (async () => {
      try {
        if (isPageMode) {
          const starts = await loadPageStarts();
          const counts = chapters.map((chapter) => chapter.verses_count);
          const pages = buildPages(starts, counts);
          if (!active) return;
          setMushafPages(pages);
          const startPage =
            initialPage ??
            pageOfVerse(starts, counts, chapterNumber, initialVerse) ??
            1;
          const through = Math.min(604, startPage + 1);
          const [nextVerses, nextBookmarks] = await Promise.all([
            loadPageRange(pages, startPage, through),
            getBookmarks(),
          ]);
          if (!active) return;
          setVerses(nextVerses);
          setBookmarks(nextBookmarks);
          setLoadedThroughPage(through);
          setCurrentPage(startPage);
          if (initialPage) {
            const page = pages[startPage - 1];
            if (page) {
              setCurrentChapter(page.startChapter);
              setCurrentVerse(page.startVerse);
              currentChapterRef.current = page.startChapter;
              currentVerseRef.current = page.startVerse;
            }
            document.querySelector(".content")?.scrollTo({ top: 0 });
            scrolledRef.current = true;
          }
        } else {
          const [nextVerses, nextBookmarks] = await Promise.all([
            getChapterVerses(chapterNumber),
            getBookmarks(),
          ]);
          if (!active) return;
          setVerses(nextVerses);
          setBookmarks(nextBookmarks);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Ayat gagal dimuat dari data lokal.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [
    chapterNumber,
    chapters,
    initialVerse,
    initialPage,
    isPageMode,
    getChapterVerses,
    loadPageRange,
  ]);

  useEffect(() => {
    if (isPageMode || loading || verses.length === 0) return;
    const target = Math.min(
      verses.length,
      Math.max(PAGE_SIZE, initialVerse + 10),
    );
    if (visibleCount >= target) return;
    const timer = window.setTimeout(() => {
      setVisibleCount((count) => Math.min(count + PAGE_SIZE, target));
    }, 16);
    return () => window.clearTimeout(timer);
  }, [isPageMode, loading, verses.length, visibleCount, initialVerse]);

  useEffect(() => {
    if (loading || scrolledRef.current) return;
    if (!isPageMode && (initialVerse <= 1 || visibleCount < initialVerse)) return;
    const element = document.getElementById(
      `verse-${chapterNumber}-${initialVerse}`,
    );
    if (element) {
      element.scrollIntoView({ block: "start" });
      scrolledRef.current = true;
    }
  }, [loading, verses, visibleCount, chapterNumber, initialVerse, isPageMode]);

  // Mode Halaman menyusul halaman berikutnya saat digeser ke bawah,
  // seperti foto acuan Halaman 1 lanjut Halaman 2 di bawahnya.
  const appendNextPages = useCallback(async () => {
    if (
      !isPageMode ||
      appendingPages ||
      loadedThroughPage === null ||
      loadedThroughPage >= 604 ||
      mushafPages.length === 0
    ) {
      return;
    }
    setAppendingPages(true);
    try {
      const from = loadedThroughPage + 1;
      const through = Math.min(604, from + 1);
      const more = await loadPageRange(mushafPages, from, through);
      setVerses((prev) => [...prev, ...more]);
      setLoadedThroughPage(through);
    } catch {
      setNotice("Halaman berikutnya gagal dimuat dari data lokal.");
    } finally {
      setAppendingPages(false);
    }
  }, [isPageMode, appendingPages, loadedThroughPage, mushafPages, loadPageRange]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        if (isPageMode) {
          void appendNextPages();
        } else {
          setVisibleCount((count) => Math.min(count + PAGE_SIZE, verses.length));
        }
      },
      { rootMargin: "700px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [isPageMode, appendNextPages, verses.length, visibleCount]);

  useEffect(() => {
    const cards = document.querySelectorAll<HTMLElement>("[data-verse-number]");
    if (cards.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            const verseNumber = Number(el.dataset.verseNumber);
            const chapterId = Number(el.dataset.chapterNumber);
            const pageNumber = el.dataset.pageNumber
              ? Number(el.dataset.pageNumber)
              : undefined;
            if (
              verseNumber > 0 &&
              chapterId > 0 &&
              (verseNumber !== currentVerseRef.current ||
                chapterId !== currentChapterRef.current)
            ) {
              currentVerseRef.current = verseNumber;
              currentChapterRef.current = chapterId;
              setCurrentVerse(verseNumber);
              setCurrentChapter(chapterId);
              if (pageNumber) setCurrentPage(pageNumber);
              onVisibleVerse(chapterId, verseNumber, pageNumber);
            }
          }
        }
      },
      { rootMargin: "-30% 0px -55% 0px" },
    );
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [visibleCount, verses.length, chapterNumber, onVisibleVerse]);

  // Strip Hal 1 Hal 2 mengikuti halaman yang sedang dibaca.
  useEffect(() => {
    if (!isPageMode || currentPage === null) return;
    const strip = pageStripRef.current;
    const item = strip?.querySelector<HTMLElement>(
      `[data-hal="${currentPage}"]`,
    );
    if (strip && item) {
      strip.scrollTo({
        left: item.offsetLeft - strip.clientWidth / 2 + item.clientWidth / 2,
        behavior: "smooth",
      });
    }
  }, [isPageMode, currentPage]);

  const visibleVerses = useMemo(
    () =>
      (isPageMode ? verses : verses.slice(0, visibleCount)).filter(
        (verse) =>
          !(bismillahUnnumbered && verse.chapter_id === 1 && verse.verse_number === 1),
      ),
    [isPageMode, verses, visibleCount, bismillahUnnumbered],
  );

  const clearPlayer = useCallback(() => {
    if (closingTimerRef.current !== null) {
      window.clearTimeout(closingTimerRef.current);
      closingTimerRef.current = null;
    }
    setPlayerClosing(false);
    playingVerseRef.current = null;
    playingChapterRef.current = null;
    setPlayingVerse(null);
    setPlayingChapter(null);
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

  // Pindah menu (Pengaturan, Salat, Beranda, daftar surah) melepas
  // komponen ini. Mode latar belakang yang aktif TIDAK boleh ikut
  // berhenti: pemutaran ada di foreground service native, bukan di
  // komponen ini. Berhenti hanya bila tombol Latar belakang
  // dimatikan, Berhenti ditekan, atau surah selesai. Balik ke
  // halaman baca, keadaan native diterima lagi lewat listener state
  // (snapshot langsung dikirim plugin) dan kontrolnya nyambung lagi.
  // Tanpa mode latar belakang, audio web dijeda saat komponen lepas.
  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      preloadRef.current?.audio.pause();
    };
  }, []);

  // Menu Al-Qur'an sekarang tetap terpasang saat menu lain dibuka
  // (keep-alive anti nyendat). Aturannya sama seperti dulu:
  // tanpa mode latar belakang, pindah menu menjeda audio web.
  // Mode latar belakang native tetap bunyi.
  useEffect(() => {
    if (!active && !backgroundRef.current) {
      audioRef.current?.pause();
      preloadRef.current?.audio.pause();
      setIsPlaying(false);
    }
  }, [active]);

  const stopAudioRef = useRef(stopAudio);
  stopAudioRef.current = stopAudio;
  useEffect(() => {
    // Ganti surah yang dibuka tidak menghentikan murotal latar
    // belakang yang sedang bunyi dari surah lain.
    if (!backgroundRef.current) {
      stopAudioRef.current();
    }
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
        if (!active) return;
        if (!state.active) {
          // Berhenti dari notifikasi atau surah selesai. Bila
          // berhenti dari tombol di sini, backgroundRef sudah mati
          // duluan dan keadaan pemutar sudah diatur tombol itu,
          // jadi jangan ditimpa.
          if (backgroundRef.current) {
            backgroundRef.current = false;
            setBackgroundMode(false);
            clearPlayer();
          }
          return;
        }
        // Service native jalan berarti mode latar belakang nyala,
        // termasuk snapshot saat balik dari menu lain: pemutar dan
        // tombolnya harus menunjukkan itu lagi, bukan mati.
        backgroundRef.current = true;
        setBackgroundMode(true);
        playingVerseRef.current = state.verse;
        playingChapterRef.current = state.chapter;
        setPlayingVerse(state.verse);
        setPlayingChapter(state.chapter);
        setCurrentVerse(state.verse);
        setCurrentChapter(state.chapter);
        currentVerseRef.current = state.verse;
        currentChapterRef.current = state.chapter;
        setIsPlaying(state.playing);
        if (!isPageMode) {
          setVisibleCount((count) => Math.max(count, state.verse + 10));
        }
        // Ayat yang bunyi digeser ke atas jadi ayat paling atas,
        // bukan tengah, arti panjang pun kelihatan dari atas.
        if (activeRef.current) {
          document
            .getElementById(`verse-${state.chapter}-${state.verse}`)
            ?.scrollIntoView({ block: "start", behavior: "smooth" });
        }
      })
      .then((fn) => {
        remove = fn;
      })
      .catch(() => undefined);
    return () => {
      active = false;
      remove?.();
    };
  }, [isPageMode, clearPlayer]);

  const chapterNameOf = useCallback(
    (chapterId: number) =>
      chapters.find((item) => item.chapter_number === chapterId)?.name_simple ??
      `Surah ${chapterId}`,
    [chapters],
  );

  const fullChapterVerses = getChapterVerses;

  const startBackground = useCallback(
    async (chapterId: number, verseNumber: number) => {
      const chapterVerses = await fullChapterVerses(chapterId);
      await murotalNative.start({
        chapter: chapterId,
        chapterName: chapterNameOf(chapterId),
        reciterName: reciterName(reciterId),
        startVerse: verseNumber,
        urls: chapterVerses.map((verse) =>
          verseAudioUrl(chapterId, verse.verse_number, reciterId),
        ),
      });
      playingVerseRef.current = verseNumber;
      playingChapterRef.current = chapterId;
      setPlayingVerse(verseNumber);
      setPlayingChapter(chapterId);
      setCurrentVerse(verseNumber);
      setCurrentChapter(chapterId);
      currentVerseRef.current = verseNumber;
      currentChapterRef.current = chapterId;
      setIsPlaying(true);
    },
    [chapterNameOf, fullChapterVerses, reciterId],
  );

  const preloadNext = useCallback(
    (chapterId: number, verseNumber: number) => {
      const list = versesRef.current;
      const index = list.findIndex(
        (verse) =>
          verse.chapter_id === chapterId && verse.verse_number === verseNumber,
      );
      const next = index >= 0 ? list[index + 1] : undefined;
      if (!next) {
        preloadRef.current = null;
        return;
      }
      if (
        preloadRef.current?.chapter === next.chapter_id &&
        preloadRef.current.verse === next.verse_number
      ) {
        return;
      }
      const audio = new Audio();
      audio.preload = "auto";
      audio.src = verseAudioUrl(next.chapter_id, next.verse_number, reciterId);
      audio.load();
      preloadRef.current = {
        chapter: next.chapter_id,
        verse: next.verse_number,
        audio,
      };
    },
    [reciterId],
  );

  const playVerse = useCallback(
    (chapterId: number, verseNumber: number) => {
      if (backgroundRef.current) {
        void startBackground(chapterId, verseNumber).catch(() =>
          setNotice(
            "Mode latar belakang gagal dimulai. Murotal streaming dari EQuran.id, jadi perlu internet.",
          ),
        );
        return;
      }
      let audio: HTMLAudioElement;
      if (
        preloadRef.current?.chapter === chapterId &&
        preloadRef.current.verse === verseNumber
      ) {
        audio = preloadRef.current.audio;
        preloadRef.current = null;
      } else {
        audio = audioRef.current ?? new Audio();
        audio.src = verseAudioUrl(chapterId, verseNumber, reciterId);
      }
      audioRef.current = audio;
      playingVerseRef.current = verseNumber;
      playingChapterRef.current = chapterId;
      setPlayerClosing(false);
      setPlayingVerse(verseNumber);
      setPlayingChapter(chapterId);
      setCurrentVerse(verseNumber);
      setCurrentChapter(chapterId);
      currentVerseRef.current = verseNumber;
      currentChapterRef.current = chapterId;
      if (!isPageMode) {
        setVisibleCount((count) => Math.max(count, verseNumber + 10));
      }
      window.setTimeout(() => {
        document
          .getElementById(`verse-${chapterId}-${verseNumber}`)
          ?.scrollIntoView({ block: "start", behavior: "smooth" });
      }, 60);
      audio.onended = () => {
        const list = versesRef.current;
        const index = list.findIndex(
          (verse) =>
            verse.chapter_id === chapterId &&
            verse.verse_number === verseNumber,
        );
        const next = index >= 0 ? list[index + 1] : undefined;
        if (next) {
          playVerse(next.chapter_id, next.verse_number);
        } else {
          stopAudio(true);
          setNotice(
            isPageMode ? "Murotal halaman selesai." : "Murotal surah selesai.",
          );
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
          preloadNext(chapterId, verseNumber);
        })
        .catch(() => {
          stopAudio();
          setNotice(
            "Audio gagal diputar. Murotal streaming dari EQuran.id, jadi perlu internet.",
          );
        });
    },
    [reciterId, isPageMode, startBackground, stopAudio, preloadNext],
  );

  const toggleAudio = () => {
    if (playingVerse === null || playingChapter === null) return;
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
      playVerse(playingChapter, playingVerse);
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
          preloadNext(playingChapter, playingVerse);
        })
        .catch(() =>
          setNotice(
            "Audio gagal diputar. Murotal streaming dari EQuran.id, jadi perlu internet.",
          ),
        );
    }
  };

  // Sebelumnya/Berikutnya: bila ayat yang bunyi ada di daftar yang
  // dibuka, lompat lewat daftar itu (bisa lintas surah di mode
  // Halaman). Bila surah yang bunyi beda dengan yang dibuka, misalnya
  // habis pindah menu lalu membuka surah lain, perintahnya langsung
  // ke service native supaya kontrolnya tetap nyambung.
  const stepAudio = (direction: "prev" | "next") => {
    const index =
      playingVerse !== null && playingChapter !== null
        ? verses.findIndex(
            (verse) =>
              verse.chapter_id === playingChapter &&
              verse.verse_number === playingVerse,
          )
        : -1;
    const target = direction === "prev" ? verses[index - 1] : verses[index + 1];
    if (index >= 0 && target) {
      playVerse(target.chapter_id, target.verse_number);
      return;
    }
    if (backgroundMode) {
      const action =
        direction === "prev" ? murotalNative.previous() : murotalNative.next();
      void action.catch(() =>
        setNotice(
          "Audio gagal diputar. Murotal streaming dari EQuran.id, jadi perlu internet.",
        ),
      );
    }
  };

  const toggleBackground = () => {
    if (!murotalNative.isAvailable()) return;
    if (!backgroundMode) {
      const startChapter = playingChapter ?? currentChapter;
      const startVerse = playingVerse ?? currentVerse;
      audioRef.current?.pause();
      setBackgroundMode(true);
      backgroundRef.current = true;
      void startBackground(startChapter, startVerse)
        .then(() => {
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
      if (playingVerse !== null && playingChapter !== null) {
        const audio = audioRef.current ?? new Audio();
        audio.src = verseAudioUrl(playingChapter, playingVerse, reciterId);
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
    const title = `${chapterNameOf(verse.chapter_id)} ayat ${verse.verse_number}`;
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
    onNavigate(target, direction);
  };

  const jumpToVerse = () => {
    const target = Number(jump);
    if (isPageMode) {
      if (!Number.isInteger(target) || target < 1 || target > 604) {
        setNotice("Nomor halaman harus antara 1 dan 604.");
        return;
      }
      void openPage(target);
      return;
    }
    if (!Number.isInteger(target) || target < 1 || target > verses.length) {
      setNotice(`Nomor ayat harus antara 1 dan ${verses.length}.`);
      return;
    }
    setCurrentVerse(target);
    setCurrentChapter(chapterNumber);
    currentVerseRef.current = target;
    currentChapterRef.current = chapterNumber;
    setVisibleCount((count) => Math.max(count, target + 10));
    window.setTimeout(() => {
      document
        .getElementById(`verse-${chapterNumber}-${target}`)
        ?.scrollIntoView({ block: "start" });
    }, 50);
  };

  const floatingVerse = playingVerse ?? currentVerse;
  const floatingChapter = playingChapter ?? currentChapter;
  const floatingPlaying =
    playingVerse === floatingVerse && playingChapter === floatingChapter;
  const playingIndex =
    playingVerse !== null && playingChapter !== null
      ? verses.findIndex(
          (verse) =>
            verse.chapter_id === playingChapter &&
            verse.verse_number === playingVerse,
        )
      : -1;
  const playingVersesCount =
    playingChapter !== null
      ? chapters.find((item) => item.chapter_number === playingChapter)
          ?.verses_count
      : undefined;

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
    <section className={`page reader${isPlaying ? " reader-playing" : ""}`} aria-label="Halaman baca">
      <ReaderScrollBar deps={verses.length} />
      {isPageMode ? (
        <div
          className="page-strip glass"
          ref={pageStripRef}
          role="navigation"
          aria-label="Pilih halaman mushaf"
        >
          {Array.from({ length: 604 }, (_, index) => index + 1).map(
            (pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                data-hal={pageNumber}
                className={`page-strip-item${
                  currentPage === pageNumber ? " page-strip-active" : ""
                }`}
                aria-current={currentPage === pageNumber ? "page" : undefined}
                onClick={() => void openPage(pageNumber)}
              >
                Hal {pageNumber}
              </button>
            ),
          )}
        </div>
      ) : (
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

      )}
      {!isPageMode && pickerOpen ? (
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
                      const direction =
                        item.chapter_number > chapterNumber ? "next" : "prev";
                      setSwipeDirection(direction);
                      onNavigate(item.chapter_number, direction);
                    }
                  }}
                >
                  <span className="list-number">{item.chapter_number}</span>
                  <span className="list-main">
                    <span className="list-title">{item.name_simple}</span>
                    <span className="list-sub">
                      {(language === "en" ? SURAH_MEANING_EN[item.chapter_number - 1] : item.translated_name) ? `${language === "en" ? SURAH_MEANING_EN[item.chapter_number - 1] : item.translated_name}, ` : ""}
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
              placeholder={isPageMode ? "Hal" : "Ayat"}
              inputMode="numeric"
              aria-label={isPageMode ? "Cari halaman" : "Cari ayat"}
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
              floatingPlaying && isPlaying
                ? `Jeda murotal ayat ${floatingVerse}`
                : `Putar murotal ayat ${floatingVerse}`
            }
            onClick={() =>
              floatingPlaying ? toggleAudio() : playVerse(floatingChapter, floatingVerse)
            }
          >
            <span className="toolbar-murotal-icon" aria-hidden="true">
              {floatingPlaying && isPlaying ? "❚❚" : "▶"}
            </span>
            <span className="toolbar-murotal-verse">{floatingVerse}</span>
          </button>
        </div>
      </div>

      {!isPageMode && chapter ? (
        <p className="reader-meta">
          {language === "en"
            ? `${chapter.name_simple} means ${SURAH_MEANING_EN[chapter.chapter_number - 1]}. ${chapter.verses_count} verses.`
            : (surahIntro(chapter.chapter_number) ??
              `${chapter.verses_count} ayat.`)}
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
            <strong>{(language === "en" ? TAJWEED_EN[explainRule] : TAJWEED_RULE_INFO[explainRule])?.name ?? explainRule}</strong>
            {". "}
            {(language === "en"
              ? TAJWEED_EN[explainRule]
              : TAJWEED_RULE_INFO[explainRule]
            )?.explanation ??
              (language === "en"
                ? "This mark comes from cpfair/quran-tajweed data."
                : "Tanda ini datang dari data tajwid cpfair/quran-tajweed.")}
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
          {!isPageMode && bismillah ? (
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
          {visibleVerses.map((verse, index) => {
            const prev = visibleVerses[index - 1];
            const pageStart =
              isPageMode &&
              verse.page_number !== null &&
              verse.page_number !== prev?.page_number;
            const surahStart = isPageMode && verse.verse_number === 1;
            const verseChapter = chapters.find(
              (item) => item.chapter_number === verse.chapter_id,
            );
            const isPlayingVerse =
              playingChapter === verse.chapter_id &&
              playingVerse === verse.verse_number;
            return (
            <Fragment key={verse.verse_key}>
            {pageStart ? (
              <div className="page-marker" aria-label={`Halaman ${verse.page_number}`}>
                <span className="page-marker-line" aria-hidden="true" />
                <span>✳ Halaman {verse.page_number} ✳</span>
                <span className="page-marker-line" aria-hidden="true" />
              </div>
            ) : null}
            {surahStart && verseChapter ? (
              <div className="page-surah-head">
                <p className="page-surah-name">
                  {verseChapter.name_simple.toUpperCase()}
                </p>
                <p className="page-surah-sub">
                  {(language === "en"
                    ? SURAH_MEANING_EN[verseChapter.chapter_number - 1]
                    : verseChapter.translated_name)
                    ? `${language === "en" ? SURAH_MEANING_EN[verseChapter.chapter_number - 1] : verseChapter.translated_name} ✳ `
                    : ""}
                  {verseChapter.verses_count} Ayat
                </p>
              </div>
            ) : null}
            {surahStart &&
            verse.chapter_id !== 1 &&
            verse.chapter_id !== 9 &&
            bismillah ? (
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
            <article
              id={`verse-${verse.chapter_id}-${verse.verse_number}`}
              data-verse-number={verse.verse_number}
              data-chapter-number={verse.chapter_id}
              data-page-number={verse.page_number ?? undefined}
              className={`verse-card${isPlayingVerse ? " verse-playing" : ""}${selectVerseKey === verse.verse_key ? " verse-selectable" : ""}`}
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
                    isPlayingVerse
                      ? toggleAudio()
                      : playVerse(verse.chapter_id, verse.verse_number)
                  }
                >
                  {isPlayingVerse && isPlaying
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
            </Fragment>
            );
          })}
          {(isPageMode
            ? loadedThroughPage !== null && loadedThroughPage < 604
            : visibleCount < verses.length) ? (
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
              {chapterNameOf(longPressVerse.chapter_id)} ayat{" "}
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
              {playingChapter !== null
                ? chapterNameOf(playingChapter)
                : `Surah ${chapterNumber}`}{" "}
              ayat {playingVerse}
            </strong>
            <span>
              {reciterName(reciterId)}
              {backgroundMode ? ", latar belakang nyala" : ""}
            </span>
          </div>
          <button
            type="button"
            className="mini-player-button"
            disabled={
              playingIndex >= 0
                ? playingIndex <= 0
                : !backgroundMode || playingVerse <= 1
            }
            onClick={() => stepAudio("prev")}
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
            disabled={
              playingIndex >= 0
                ? playingIndex >= verses.length - 1
                : !backgroundMode ||
                  (playingVersesCount !== undefined &&
                    playingVerse >= playingVersesCount)
            }
            onClick={() => stepAudio("next")}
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
        {isPageMode ? (
          <>
            <button
              type="button"
              className="secondary-button"
              disabled={(currentPage ?? 1) <= 1}
              onClick={() => void openPage((currentPage ?? 1) - 1)}
            >
              Halaman sebelumnya
            </button>
            <button
              type="button"
              className="secondary-button"
              disabled={(currentPage ?? 1) >= 604}
              onClick={() => void openPage((currentPage ?? 1) + 1)}
            >
              Halaman berikutnya
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="secondary-button"
              disabled={chapterNumber <= 1}
              onClick={() => onNavigate(chapterNumber - 1, "prev")}
            >
              Surah sebelumnya
            </button>
            <button
              type="button"
              className="secondary-button"
              disabled={chapterNumber >= 114}
              onClick={() => onNavigate(chapterNumber + 1, "next")}
            >
              Surah berikutnya
            </button>
          </>
        )}
      </div>
    </section>
  );
}

