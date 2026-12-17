import { useEffect, useRef, useState } from "react";
import {
  highlightSegments,
  loadSearchIndex,
  searchVerses,
  SEARCH_PAGE_SIZE,
  type SearchEntry,
  type SearchResult,
} from "../lib/search";

function Marked({
  text,
  query,
  className,
  lang,
  dir,
}: {
  text: string;
  query: string;
  className?: string;
  lang?: string;
  dir?: "rtl" | "ltr";
}) {
  return (
    <span className={className} lang={lang} dir={dir}>
      {highlightSegments(text, query).map((segment, index) =>
        segment.marked ? (
          <mark key={index} className="search-mark">
            {segment.text}
          </mark>
        ) : (
          <span key={index}>{segment.text}</span>
        ),
      )}
    </span>
  );
}

// Pencarian ayat offline: kata Arab, latin, atau arti Indonesia.
// Hasil dibatasi per halaman dan ditambah bertahap, ketuk hasil
// langsung lompat ke ayatnya di halaman baca.
export default function VerseSearch({
  language,
  onOpen,
  onClose,
}: {
  language: "id" | "en";
  onOpen: (chapter: number, verse: number) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<SearchEntry[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searched, setSearched] = useState("");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    loadSearchIndex(language)
      .then((loaded) => {
        if (active) setIndex(loaded);
      })
      .catch((err: unknown) => {
        if (active) {
          setLoadError(
            err instanceof Error ? err.message : "Data pencarian gagal dimuat.",
          );
        }
      });
    return () => {
      active = false;
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [language]);

  const runSearch = (value: string, loaded: SearchEntry[]) => {
    const found = searchVerses(loaded, value, 0, SEARCH_PAGE_SIZE);
    setTotal(found.total);
    setResults(found.results);
    setSearched(value.trim());
  };

  const handleChange = (value: string) => {
    setQuery(value);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    if (!index) return;
    // Tunggu ketikan berhenti sebentar supaya tidak mencari tiap huruf.
    timerRef.current = window.setTimeout(() => runSearch(value, index), 250);
  };

  const loadMore = () => {
    if (!index) return;
    const found = searchVerses(
      index,
      searched,
      results.length,
      SEARCH_PAGE_SIZE,
    );
    setResults((prev) => [...prev, ...found.results]);
    setTotal(found.total);
  };

  const tooShort = searched.length > 0 && searched.length < 2;

  return (
    <div className="verse-search">
      <label className="search-box">
        <span className="search-label">
          Cari ayat dari kata Arab, latin, atau artinya
        </span>
        <input
          className="text-input"
          value={query}
          onChange={(event) => handleChange(event.target.value)}
          placeholder="Contoh: pengasih, rahman, الرحمن"
          inputMode="search"
          autoFocus
          aria-label="Cari ayat"
        />
      </label>
      <button type="button" className="secondary-button" onClick={onClose}>
        Tutup pencarian
      </button>

      {loadError ? (
        <p className="card-text" role="status">
          {loadError}
        </p>
      ) : !index ? (
        <p className="card-text">Menyiapkan pencarian...</p>
      ) : searched === "" ? (
        <p className="card-text">
          Ketik kata yang dicari, misalnya "sabar", "rahman", atau huruf
          Arabnya. Pencarian jalan offline dari data di aplikasi.
        </p>
      ) : tooShort ? (
        <p className="card-text">Ketik minimal 2 huruf.</p>
      ) : total === 0 ? (
        <p className="card-text">
          Tidak ada ayat yang cocok dengan "{searched}". Coba kata lain,
          misalnya potongan katanya saja.
        </p>
      ) : (
        <>
          <p className="card-text" role="status">
            {total.toLocaleString("id-ID")} ayat cocok dengan "{searched}"
            {results.length < total
              ? `, menampilkan ${results.length} pertama`
              : ""}
            .
          </p>
          <div className="list-card search-results">
            {results.map(({ entry }) => (
              <button
                key={`${entry.chapter}:${entry.verse}`}
                type="button"
                className="search-result"
                onClick={() => onOpen(entry.chapter, entry.verse)}
              >
                <span className="search-result-head">
                  {entry.chapterName}, ayat {entry.verse}
                  <span className="search-result-key">
                    {entry.chapter}:{entry.verse}
                  </span>
                </span>
                <Marked
                  text={entry.arabic}
                  query={searched}
                  className="search-result-arabic"
                  lang="ar"
                  dir="rtl"
                />
                <Marked
                  text={entry.translation}
                  query={searched}
                  className="search-result-arti"
                />
              </button>
            ))}
          </div>
          {results.length < total ? (
            <button
              type="button"
              className="primary-button"
              onClick={loadMore}
            >
              Muat {Math.min(SEARCH_PAGE_SIZE, total - results.length)} lagi
            </button>
          ) : null}
        </>
      )}
    </div>
  );
}
